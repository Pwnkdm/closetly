import "server-only";
import { eq } from "drizzle-orm";
import {
  classifyDatabaseError,
  getDb,
  getSafeDatabaseDiagnostics,
} from "@/lib/db";
import { profiles, userPreferences } from "@/lib/db/schema";
import { isDatabaseConfigured } from "@/lib/env";
import type { ProfileRecord, UserPreferencesRecord } from "@/types";

export async function ensureUserProfile(user: {
  id: string;
  email?: string | null;
  user_metadata?: Record<string, unknown>;
}): Promise<{ profile: ProfileRecord; preferences: UserPreferencesRecord } | null> {
  if (!isDatabaseConfigured()) return null;

  try {
    const db = getDb();
    const email = user.email ?? `${user.id}@users.closetly.local`;
    const metaName =
      typeof user.user_metadata?.full_name === "string"
        ? user.user_metadata.full_name
        : typeof user.user_metadata?.name === "string"
          ? user.user_metadata.name
          : null;

    await db
      .insert(profiles)
      .values({
        id: user.id,
        email,
        fullName: metaName,
      })
      .onConflictDoNothing({ target: profiles.id });

    await db
      .insert(userPreferences)
      .values({ userId: user.id })
      .onConflictDoNothing({ target: userPreferences.userId });

    const [profileRow] = await db
      .select()
      .from(profiles)
      .where(eq(profiles.id, user.id))
      .limit(1);

    const [prefRow] = await db
      .select()
      .from(userPreferences)
      .where(eq(userPreferences.userId, user.id))
      .limit(1);

    if (!profileRow || !prefRow) return null;

    return {
      profile: {
        ...profileRow,
        createdAt: profileRow.createdAt.toISOString(),
        updatedAt: profileRow.updatedAt.toISOString(),
      },
      preferences: {
        ...prefRow,
        createdAt: prefRow.createdAt.toISOString(),
        updatedAt: prefRow.updatedAt.toISOString(),
      },
    };
  } catch (error) {
    const classified = classifyDatabaseError(error);
    console.error("[Closetly Profile] ensureUserProfile failed", {
      code: classified.code,
      diagnostics: getSafeDatabaseDiagnostics(process.env.DATABASE_URL),
    });
    throw classified;
  }
}
