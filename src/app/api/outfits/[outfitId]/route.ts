import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { requireApiUser } from "@/lib/supabase/auth";
import { getDb } from "@/lib/db";
import { outfitItems, outfits, wardrobeItems } from "@/lib/db/schema";
import { getOutfitById } from "@/features/outfit-engine/service";
import { outfitUpdateSchema } from "@/lib/validations";
import { isValidUuid } from "@/lib/utils";
import { AppError, handleApiError } from "@/lib/utils/api-error";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ outfitId: string }> }
) {
  try {
    const user = await requireApiUser();
    const { outfitId } = await params;
    const outfit = await getOutfitById(user.id, outfitId);
    return NextResponse.json({ outfit });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ outfitId: string }> }
) {
  try {
    const user = await requireApiUser();
    const { outfitId } = await params;
    if (!isValidUuid(outfitId)) {
      throw new AppError("Outfit not found.", 404);
    }

    const body = outfitUpdateSchema.parse(await request.json());
    const db = getDb();

    // Ensure ownership
    await getOutfitById(user.id, outfitId);

    const updates: Partial<typeof outfits.$inferInsert> = {
      updatedAt: new Date(),
    };
    if (body.title !== undefined) updates.title = body.title;
    if (body.isSaved !== undefined) updates.isSaved = body.isSaved;
    if (body.explanation !== undefined) updates.explanation = body.explanation;

    await db
      .update(outfits)
      .set(updates)
      .where(and(eq(outfits.id, outfitId), eq(outfits.userId, user.id)));

    if (body.replaceItem) {
      const [newItem] = await db
        .select({ id: wardrobeItems.id })
        .from(wardrobeItems)
        .where(
          and(
            eq(wardrobeItems.id, body.replaceItem.newItemId),
            eq(wardrobeItems.userId, user.id)
          )
        )
        .limit(1);

      if (!newItem) {
        throw new AppError("Replacement wardrobe item not found.", 404);
      }

      await db
        .delete(outfitItems)
        .where(
          and(
            eq(outfitItems.outfitId, outfitId),
            eq(outfitItems.wardrobeItemId, body.replaceItem.oldItemId)
          )
        );

      await db
        .insert(outfitItems)
        .values({
          outfitId,
          wardrobeItemId: body.replaceItem.newItemId,
          role: body.replaceItem.role,
        })
        .onConflictDoNothing();
    }

    if (body.removeItemId) {
      await db
        .delete(outfitItems)
        .where(
          and(
            eq(outfitItems.outfitId, outfitId),
            eq(outfitItems.wardrobeItemId, body.removeItemId)
          )
        );
    }

    const updated = await getOutfitById(user.id, outfitId);
    return NextResponse.json({ outfit: updated });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ outfitId: string }> }
) {
  try {
    const user = await requireApiUser();
    const { outfitId } = await params;
    if (!isValidUuid(outfitId)) {
      throw new AppError("Outfit not found.", 404);
    }
    const db = getDb();
    const [deleted] = await db
      .delete(outfits)
      .where(and(eq(outfits.id, outfitId), eq(outfits.userId, user.id)))
      .returning({ id: outfits.id });

    if (!deleted) {
      throw new AppError("Outfit not found.", 404);
    }
    return NextResponse.json({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
