import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { requireApiUser } from "@/lib/supabase/auth";
import { getDb } from "@/lib/db";
import { stylistConversations } from "@/lib/db/schema";
import { getConversationWithMessages } from "@/features/ai-stylist/service";
import { isValidUuid } from "@/lib/utils";
import { AppError, handleApiError } from "@/lib/utils/api-error";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ conversationId: string }> }
) {
  try {
    const user = await requireApiUser();
    const { conversationId } = await params;
    const data = await getConversationWithMessages(user.id, conversationId);
    return NextResponse.json(data);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ conversationId: string }> }
) {
  try {
    const user = await requireApiUser();
    const { conversationId } = await params;
    if (!isValidUuid(conversationId)) {
      throw new AppError("Conversation not found.", 404);
    }
    const db = getDb();
    const [deleted] = await db
      .delete(stylistConversations)
      .where(
        and(
          eq(stylistConversations.id, conversationId),
          eq(stylistConversations.userId, user.id)
        )
      )
      .returning({ id: stylistConversations.id });

    if (!deleted) {
      throw new AppError("Conversation not found.", 404);
    }
    return NextResponse.json({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
