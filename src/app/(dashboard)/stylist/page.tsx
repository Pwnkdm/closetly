import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { ServiceNotice } from "@/components/shared/service-notice";
import { StylistChatClient } from "@/features/ai-stylist/components/stylist-chat-client";
import { listConversations } from "@/features/ai-stylist/service";
import { requireUserOrRedirect } from "@/lib/supabase/auth";
import { isDatabaseConfigured, isGeminiConfigured } from "@/lib/env";

export const metadata: Metadata = {
  title: "Personal AI Stylist",
};

export default async function StylistPage() {
  if (!isDatabaseConfigured()) {
    return (
      <ServiceNotice
        title="Database URL not configured"
        description="Connect DATABASE_URL to start persistent styling conversations."
      />
    );
  }

  const user = await requireUserOrRedirect("/login");
  const conversations = await listConversations(user.id);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Conversation"
        title="AI Stylist"
        description="Explore new ways to wear the clothes already in your wardrobe."
      />
      <StylistChatClient
        initialConversations={conversations}
        initialMessages={[]}
        geminiConfigured={isGeminiConfigured()}
      />
    </div>
  );
}
