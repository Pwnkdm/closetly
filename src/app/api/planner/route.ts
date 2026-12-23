import { NextResponse, type NextRequest } from "next/server";
import { and, asc, eq, gte, lte } from "drizzle-orm";
import { requireApiUser } from "@/lib/supabase/auth";
import { getDb } from "@/lib/db";
import { outfitPlans, outfits } from "@/lib/db/schema";
import { getOutfitById, hydrateOutfits } from "@/features/outfit-engine/service";
import { outfitPlanCreateSchema } from "@/lib/validations";
import { AppError, handleApiError } from "@/lib/utils/api-error";

export async function GET(request: NextRequest) {
  try {
    const user = await requireApiUser();
    const from = request.nextUrl.searchParams.get("from");
    const to = request.nextUrl.searchParams.get("to");
    const db = getDb();

    const conditions = [eq(outfitPlans.userId, user.id)];
    if (from && /^\d{4}-\d{2}-\d{2}$/.test(from)) {
      conditions.push(gte(outfitPlans.plannedDate, from));
    }
    if (to && /^\d{4}-\d{2}-\d{2}$/.test(to)) {
      conditions.push(lte(outfitPlans.plannedDate, to));
    }

    const rows = await db
      .select({ plan: outfitPlans, outfit: outfits })
      .from(outfitPlans)
      .innerJoin(
        outfits,
        and(eq(outfitPlans.outfitId, outfits.id), eq(outfits.userId, user.id))
      )
      .where(and(...conditions))
      .orderBy(asc(outfitPlans.plannedDate));

    const hydrated = await hydrateOutfits(
      user.id,
      rows.map((r) => r.outfit)
    );
    const outfitMap = new Map(hydrated.map((o) => [o.id, o]));

    const plans = rows
      .map((r) => {
        const outfit = outfitMap.get(r.plan.outfitId);
        if (!outfit) return null;
        return {
          id: r.plan.id,
          userId: r.plan.userId,
          outfitId: r.plan.outfitId,
          plannedDate: r.plan.plannedDate,
          notes: r.plan.notes,
          worn: r.plan.worn,
          outfit,
          createdAt: r.plan.createdAt.toISOString(),
          updatedAt: r.plan.updatedAt.toISOString(),
        };
      })
      .filter((p): p is NonNullable<typeof p> => Boolean(p));

    return NextResponse.json({ plans });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireApiUser();
    const body = outfitPlanCreateSchema.parse(await request.json());

    // Verify ownership of outfit
    const outfit = await getOutfitById(user.id, body.outfitId);
    const db = getDb();

    const [created] = await db
      .insert(outfitPlans)
      .values({
        userId: user.id,
        outfitId: outfit.id,
        plannedDate: body.plannedDate,
        notes: body.notes ?? null,
      })
      .onConflictDoNothing()
      .returning();

    if (!created) {
      throw new AppError(
        "This outfit is already scheduled for that date.",
        409,
        "DUPLICATE_PLAN"
      );
    }

    return NextResponse.json(
      {
        plan: {
          ...created,
          outfit,
          createdAt: created.createdAt.toISOString(),
          updatedAt: created.updatedAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
