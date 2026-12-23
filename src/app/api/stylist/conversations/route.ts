import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/supabase/auth";
import { listConversations } from "@/features/ai-stylist/service";
import { handleApiError } from "@/lib/utils/api-error";

export async function GET() {
  try {
    const user = await requireApiUser();
    const conversations = await listConversations(user.id);
    return NextResponse.json({ conversations });
  } catch (error) {
    return handleApiError(error);
  }
}
