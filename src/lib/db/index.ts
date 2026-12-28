import "server-only";
import { createHash } from "node:crypto";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { AppError } from "@/lib/utils/api-error";
import * as schema from "./schema";

declare global {
  var __closetlyPgClient: ReturnType<typeof postgres> | undefined;
  var __closetlyPgClientFingerprint: string | undefined;
}

export interface SafeDbDiagnostics {
  hasDatabaseUrl: boolean;
  hostname: string | null;
  port: string | null;
  database: string | null;
  username: string | null;
  connectionType: "direct" | "pooler-session" | "pooler-transaction" | "pooler-other" | "custom";
  hasEncodedSequences: boolean;
}

export function getSafeDatabaseDiagnostics(
  connectionString?: string
): SafeDbDiagnostics {
  if (!connectionString) {
    return {
      hasDatabaseUrl: false,
      hostname: null,
      port: null,
      database: null,
      username: null,
      connectionType: "custom",
      hasEncodedSequences: false,
    };
  }

  try {
    const parsed = new URL(connectionString);
    const isPooler = parsed.hostname.includes("pooler.supabase.com");
    const connectionType = isPooler
      ? parsed.port === "6543"
        ? "pooler-transaction"
        : parsed.port === "5432"
          ? "pooler-session"
          : "pooler-other"
      : parsed.hostname.endsWith(".supabase.co")
        ? "direct"
        : "custom";

    return {
      hasDatabaseUrl: true,
      hostname: parsed.hostname,
      port: parsed.port || "5432",
      database: parsed.pathname.replace(/^\//, "") || "postgres",
      username: parsed.username || null,
      connectionType,
      hasEncodedSequences: /%[0-9A-Fa-f]{2}/.test(parsed.password),
    };
  } catch {
    return {
      hasDatabaseUrl: true,
      hostname: null,
      port: null,
      database: null,
      username: null,
      connectionType: "custom",
      hasEncodedSequences: /%[0-9A-Fa-f]{2}/.test(connectionString),
    };
  }
}

function shouldRequireSsl(connectionString: string): boolean {
  try {
    const { hostname } = new URL(connectionString);
    return hostname !== "localhost" && hostname !== "127.0.0.1";
  } catch {
    return true;
  }
}

function extractPgCode(error: unknown): string | undefined {
  if (!error || typeof error !== "object") return undefined;
  const direct = (error as { code?: unknown }).code;
  if (typeof direct === "string") return direct;
  const cause = (error as { cause?: unknown }).cause;
  if (cause && typeof cause === "object") {
    const causeCode = (cause as { code?: unknown }).code;
    if (typeof causeCode === "string") return causeCode;
  }
  return undefined;
}

export function classifyDatabaseError(error: unknown): AppError {
  if (error instanceof AppError) return error;

  const code = extractPgCode(error);
  const message =
    error instanceof Error ? error.message : String(error ?? "Unknown error");

  if (code === "28P01" || /password authentication failed/i.test(message)) {
    return new AppError(
      "Database authentication failed. Verify DATABASE_URL credentials and connection pooler settings in .env.local, then restart the server.",
      503,
      "DB_AUTH_FAILED"
    );
  }

  if (code === "42P01" || /relation ".*" does not exist/i.test(message)) {
    return new AppError(
      "Database tables are missing. Run supabase/migrations/0001_initial_schema.sql in your Supabase SQL Editor.",
      503,
      "DB_SCHEMA_MISSING"
    );
  }

  if (code === "ENOTFOUND" || code === "ECONNREFUSED" || code === "CONNECT_TIMEOUT") {
    return new AppError(
      "Could not reach the PostgreSQL database. Check your DATABASE_URL host, pooler port, and network connectivity.",
      503,
      "DB_UNREACHABLE"
    );
  }

  return new AppError(
    "A database error occurred while loading your data.",
    500,
    "DB_ERROR"
  );
}

export function getPgClient() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new AppError(
      "DATABASE_URL is not configured.",
      503,
      "DB_UNCONFIGURED"
    );
  }

  // Fingerprint prevents leaking secrets while detecting env changes across dev reloads.
  const fingerprint = createHash("sha256")
    .update(connectionString)
    .digest("hex")
    .slice(0, 16);

  if (
    global.__closetlyPgClient &&
    global.__closetlyPgClientFingerprint !== fingerprint
  ) {
    void global.__closetlyPgClient.end({ timeout: 1 }).catch(() => {});
    global.__closetlyPgClient = undefined;
    global.__closetlyPgClientFingerprint = undefined;
  }

  if (!global.__closetlyPgClient) {
    const diagnostics = getSafeDatabaseDiagnostics(connectionString);
    if (process.env.NODE_ENV !== "production") {
      console.info("[Closetly DB] Initializing PostgreSQL client", diagnostics);
    }

    const client = postgres(connectionString, {
      prepare: false,
      ssl: shouldRequireSsl(connectionString) ? "require" : false,
      max: process.env.NODE_ENV === "production" ? 5 : 2,
      idle_timeout: 20,
      connect_timeout: 15,
    });

    global.__closetlyPgClient = client;
    global.__closetlyPgClientFingerprint = fingerprint;
  }

  return global.__closetlyPgClient;
}

export function getDb() {
  return drizzle(getPgClient(), { schema });
}

export async function checkDatabaseConnectivity(): Promise<
  | { ok: true; hasProfilesTable: boolean }
  | { ok: false; code: string; message: string }
> {
  try {
    const sql = getPgClient();
    const rows = await sql<{ profiles_table: string | null }[]>`
      SELECT to_regclass('public.profiles')::text AS profiles_table
    `;
    return {
      ok: true,
      hasProfilesTable: Boolean(rows[0]?.profiles_table),
    };
  } catch (error) {
    const classified = classifyDatabaseError(error);
    console.error("[Closetly DB] Connectivity check failed", {
      code: classified.code,
      diagnostics: getSafeDatabaseDiagnostics(process.env.DATABASE_URL),
    });
    return {
      ok: false,
      code: classified.code ?? "DB_ERROR",
      message: classified.message,
    };
  }
}

export type Database = ReturnType<typeof getDb>;
