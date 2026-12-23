import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/supabase/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { assertPathOwnedByUser } from "@/lib/supabase/storage";
import {
  deleteWardrobeItem,
  getWardrobeItemById,
  updateWardrobeItem,
} from "@/features/wardrobe/service";
import { UPLOAD_CONSTRAINTS } from "@/config/constants";
import { wardrobeItemUpdateSchema } from "@/lib/validations";
import { handleApiError } from "@/lib/utils/api-error";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ itemId: string }> }
) {
  try {
    const user = await requireApiUser();
    const { itemId } = await params;
    const item = await getWardrobeItemById(user.id, itemId);
    return NextResponse.json({ item });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ itemId: string }> }
) {
  try {
    const user = await requireApiUser();
    const { itemId } = await params;
    const body = wardrobeItemUpdateSchema.parse(await request.json());
    const item = await updateWardrobeItem(user.id, itemId, body);
    return NextResponse.json({ item });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ itemId: string }> }
) {
  try {
    const user = await requireApiUser();
    const { itemId } = await params;
    const deleted = await deleteWardrobeItem(user.id, itemId);

    if (assertPathOwnedByUser(deleted.imagePath, user.id)) {
      const supabase = await createSupabaseServerClient();
      await supabase?.storage
        .from(UPLOAD_CONSTRAINTS.storageBucket)
        .remove([deleted.imagePath]);
    }

    return NextResponse.json({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
