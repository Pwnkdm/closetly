import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

declare global {
  var __closetlyPgClient: ReturnType<typeof postgres> | undefined;
}

export function getDb() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not configured.");
  }

  const client =
    global.__closetlyPgClient ??
    postgres(connectionString, {
      prepare: false,
      max: process.env.NODE_ENV === "production" ? 5 : 2,
      idle_timeout: 20,
      connect_timeout: 10,
    });

  if (process.env.NODE_ENV !== "production") {
    global.__closetlyPgClient = client;
  }

  return drizzle(client, { schema });
}

export type Database = ReturnType<typeof getDb>;
