import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/supabase/auth";
import { ensureUserProfile } from "@/features/profile/service";
import { getDb } from "@/lib/db";
import { outfitFeedback } from "@/lib/db/schema";
import {
  getOutfitById,
  markOutfitAsWorn,
} from "@/features/outfit-engine/service";
import { outfitFeedbackSchema } from "@/lib/validations";
import { handleApiError } from "@/lib/utils/api-error";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ outfitId: string }> }
) {
  try {
    const user = await requireApiUser();
    const { outfitId } = await params;
    const body = outfitFeedbackSchema.parse(await request.json());

    if (body.rating === "worn") {
      const account = await ensureUserProfile(user);
      const updated = await markOutfitAsWorn(
        user.id,
        outfitId,
        account?.profile.timezone ?? "UTC",
        body.comment
      );
      return NextResponse.json({ outfit: updated });
    }

    await getOutfitById(user.id, outfitId);
    const db = getDb();
    await db.insert(outfitFeedback).values({
      userId: user.id,
      outfitId,
      rating: body.rating,
      comment: body.comment ?? null,
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
