import { NextResponse, type NextRequest } from "next/server";
import { requireApiUser } from "@/lib/supabase/auth";
import { listOutfits } from "@/features/outfit-engine/service";
import { handleApiError } from "@/lib/utils/api-error";

export async function GET(request: NextRequest) {
  try {
    const user = await requireApiUser();
    const savedOnly = request.nextUrl.searchParams.get("saved") === "true";
    const items = await listOutfits(user.id, { savedOnly });
    return NextResponse.json({ outfits: items });
  } catch (error) {
    return handleApiError(error);
  }
}
