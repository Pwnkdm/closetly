import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { requireApiUser } from "@/lib/supabase/auth";
import { ensureUserProfile } from "@/features/profile/service";
import { getDb } from "@/lib/db";
import { outfitPlans } from "@/lib/db/schema";
import { markOutfitAsWorn } from "@/features/outfit-engine/service";
import { outfitPlanUpdateSchema } from "@/lib/validations";
import { isValidUuid } from "@/lib/utils";
import { AppError, handleApiError } from "@/lib/utils/api-error";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ planId: string }> }
) {
  try {
    const user = await requireApiUser();
    const { planId } = await params;
    if (!isValidUuid(planId)) {
      throw new AppError("Planned outfit not found.", 404);
    }

    const body = outfitPlanUpdateSchema.parse(await request.json());
    const db = getDb();

    const [updated] = await db
      .update(outfitPlans)
      .set({
        ...(body.plannedDate ? { plannedDate: body.plannedDate } : {}),
        ...(body.notes !== undefined ? { notes: body.notes } : {}),
        ...(body.worn !== undefined ? { worn: body.worn } : {}),
        updatedAt: new Date(),
      })
      .where(and(eq(outfitPlans.id, planId), eq(outfitPlans.userId, user.id)))
      .returning();

    if (!updated) {
      throw new AppError("Planned outfit not found.", 404);
    }

    if (body.worn === true) {
      const account = await ensureUserProfile(user);
      await markOutfitAsWorn(
        user.id,
        updated.outfitId,
        account?.profile.timezone ?? "UTC",
        updated.notes ?? undefined
      );
    }

    return NextResponse.json({ plan: updated });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ planId: string }> }
) {
  try {
    const user = await requireApiUser();
    const { planId } = await params;
    if (!isValidUuid(planId)) {
      throw new AppError("Planned outfit not found.", 404);
    }

    const db = getDb();
    const [deleted] = await db
      .delete(outfitPlans)
      .where(and(eq(outfitPlans.id, planId), eq(outfitPlans.userId, user.id)))
      .returning({ id: outfitPlans.id });

    if (!deleted) {
      throw new AppError("Planned outfit not found.", 404);
    }
    return NextResponse.json({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
