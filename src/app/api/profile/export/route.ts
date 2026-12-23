import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { requireApiUser } from "@/lib/supabase/auth";
import { getDb } from "@/lib/db";
import {
  outfitHistory,
  outfitPlans,
  outfits,
  profiles,
  stylistConversations,
  stylistMessages,
  userPreferences,
  wardrobeItems,
} from "@/lib/db/schema";
import { handleApiError } from "@/lib/utils/api-error";

export async function GET() {
  try {
    const user = await requireApiUser();
    const db = getDb();

    const [
      profileRows,
      prefRows,
      wardrobeRows,
      outfitRows,
      historyRows,
      planRows,
      conversationRows,
      messageRows,
    ] = await Promise.all([
      db.select().from(profiles).where(eq(profiles.id, user.id)),
      db.select().from(userPreferences).where(eq(userPreferences.userId, user.id)),
      db.select().from(wardrobeItems).where(eq(wardrobeItems.userId, user.id)),
      db.select().from(outfits).where(eq(outfits.userId, user.id)),
      db.select().from(outfitHistory).where(eq(outfitHistory.userId, user.id)),
      db.select().from(outfitPlans).where(eq(outfitPlans.userId, user.id)),
      db
        .select()
        .from(stylistConversations)
        .where(eq(stylistConversations.userId, user.id)),
      db.select().from(stylistMessages).where(eq(stylistMessages.userId, user.id)),
    ]);

    const payload = {
      exportedAt: new Date().toISOString(),
      profile: profileRows[0] ?? null,
      preferences: prefRows[0] ?? null,
      wardrobeItems: wardrobeRows,
      outfits: outfitRows,
      outfitHistory: historyRows,
      outfitPlans: planRows,
      stylistConversations: conversationRows,
      stylistMessages: messageRows,
    };

    return new NextResponse(JSON.stringify(payload, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="closetly-export-${new Date().toISOString().slice(0, 10)}.json"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
