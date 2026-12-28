import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { StylistChatClient } from "@/features/ai-stylist/components/stylist-chat-client";
import {
  getConversationWithMessages,
  listConversations,
} from "@/features/ai-stylist/service";
import { requireUserOrRedirect } from "@/lib/supabase/auth";
import { isGeminiConfigured } from "@/lib/env";

export const metadata: Metadata = {
  title: "Styling Session",
};

export default async function StylistConversationPage({
  params,
}: {
  params: Promise<{ conversationId: string }>;
}) {
  const user = await requireUserOrRedirect("/login");
  const { conversationId } = await params;

  const [conversations, session] = await Promise.all([
    listConversations(user.id),
    getConversationWithMessages(user.id, conversationId).catch(() => null),
  ]);

  if (!session) {
    notFound();
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Styling Session"
        title={session.conversation.title}
      />
      <StylistChatClient
        initialConversations={conversations}
        activeConversationId={conversationId}
        initialMessages={session.messages}
        geminiConfigured={isGeminiConfigured()}
      />
    </div>
  );
}
