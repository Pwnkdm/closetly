import { NextResponse, type NextRequest } from "next/server";
import { requireApiUser } from "@/lib/supabase/auth";
import { ensureUserProfile } from "@/features/profile/service";
import {
  createWardrobeItem,
  listWardrobeItems,
} from "@/features/wardrobe/service";
import { wardrobeItemCreateSchema } from "@/lib/validations";
import { handleApiError } from "@/lib/utils/api-error";

export async function GET(request: NextRequest) {
  try {
    const user = await requireApiUser();
    const { searchParams } = request.nextUrl;

    const items = await listWardrobeItems(user.id, {
      search: searchParams.get("search") ?? undefined,
      category: searchParams.get("category") ?? undefined,
      color: searchParams.get("color") ?? undefined,
      style: searchParams.get("style") ?? undefined,
      status: searchParams.get("status") ?? undefined,
      limit: Number(searchParams.get("limit") ?? 48),
      offset: Number(searchParams.get("offset") ?? 0),
    });

    return NextResponse.json({ items });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireApiUser();
    await ensureUserProfile(user);
    const body = wardrobeItemCreateSchema.parse(await request.json());
    const item = await createWardrobeItem(user.id, body);
    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
