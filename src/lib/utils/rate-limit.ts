import "server-only";
import { and, eq, sql } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { aiUsageLogs } from "@/lib/db/schema";
import { getAiDailyLimits } from "@/lib/env";
import { AppError } from "@/lib/utils/api-error";

// Lightweight per-process burst rate limiter (complements DB daily quota)
const burstBuckets = new Map<string, { count: number; resetAt: number }>();

export function enforceRateLimit(
  key: string,
  limit = 15,
  windowMs = 60_000
): void {
  const now = Date.now();
  const entry = burstBuckets.get(key);
  if (!entry || entry.resetAt <= now) {
    burstBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return;
  }
  if (entry.count >= limit) {
    throw new AppError(
      "Too many requests. Please wait a moment and try again.",
      429,
      "RATE_LIMITED"
    );
  }
  entry.count += 1;
}

export async function consumeAiQuota(
  userId: string,
  feature: "vision" | "outfit" | "chat"
): Promise<void> {
  const limits = getAiDailyLimits();
  const dailyLimit = limits[feature];
  const usageDate = new Date().toISOString().slice(0, 10);

  const db = getDb();
  const [existing] = await db
    .select({ requestCount: aiUsageLogs.requestCount })
    .from(aiUsageLogs)
    .where(
      and(
        eq(aiUsageLogs.userId, userId),
        eq(aiUsageLogs.feature, feature),
        eq(aiUsageLogs.usageDate, usageDate)
      )
    )
    .limit(1);

  if (existing && existing.requestCount >= dailyLimit) {
    throw new AppError(
      `Daily AI ${feature} limit (${dailyLimit}) reached. Try again tomorrow.`,
      429,
      "AI_QUOTA_EXCEEDED"
    );
  }

  await db
    .insert(aiUsageLogs)
    .values({
      userId,
      feature,
      usageDate,
      requestCount: 1,
    })
    .onConflictDoUpdate({
      target: [aiUsageLogs.userId, aiUsageLogs.feature, aiUsageLogs.usageDate],
      set: {
        requestCount: sql`${aiUsageLogs.requestCount} + 1`,
        updatedAt: new Date(),
      },
    });
}
