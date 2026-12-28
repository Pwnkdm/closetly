"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Loader2,
  MessageSquarePlus,
  Send,
  Sparkles,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ServiceNotice } from "@/components/shared/service-notice";
import { OutfitCard } from "@/features/outfit-engine/components/outfit-card";
import { cn, formatRelativeDate } from "@/lib/utils";
import type {
  OutfitRecord,
  StylistConversationRecord,
  StylistMessageRecord,
} from "@/types";

const SUGGESTED_PROMPTS = [
  "What should I wear today?",
  "Style my olive or black trousers for dinner",
  "Suggest an office outfit from my wardrobe",
  "Build a relaxed weekend combination",
];

interface StylistChatClientProps {
  initialConversations: StylistConversationRecord[];
  activeConversationId?: string;
  initialMessages: StylistMessageRecord[];
  geminiConfigured: boolean;
}

export function StylistChatClient({
  initialConversations,
  activeConversationId,
  initialMessages,
  geminiConfigured,
}: StylistChatClientProps) {
  const router = useRouter();
  const scrollEndRef = useRef<HTMLDivElement>(null);
  const [conversations, setConversations] = useState(initialConversations);
  const [messages, setMessages] = useState(initialMessages);
  const [conversationId, setConversationId] = useState<string | undefined>(
    activeConversationId
  );
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, sending]);

  async function handleSend(text?: string) {
    const prompt = (text ?? input).trim();
    if (!prompt || sending) return;

    setError(null);
    setSending(true);
    setInput("");

    const optimisticUser: StylistMessageRecord = {
      id: `temp-${crypto.randomUUID()}`,
      conversationId: conversationId ?? "new",
      userId: "me",
      role: "user",
      content: prompt,
      suggestedOutfitId: null,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimisticUser]);

    try {
      const res = await fetch("/api/stylist/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId,
          message: prompt,
        }),
      });
      const json = (await res.json()) as {
        conversationId?: string;
        userMessage?: StylistMessageRecord;
        assistantMessage?: StylistMessageRecord;
        error?: string;
      };
      if (!res.ok || !json.assistantMessage || !json.conversationId) {
        throw new Error(json.error || "Could not reach your AI stylist.");
      }

      setMessages((prev) => [
        ...prev.filter((m) => m.id !== optimisticUser.id),
        ...(json.userMessage ? [json.userMessage] : []),
        json.assistantMessage!,
      ]);

      if (!conversationId) {
        setConversationId(json.conversationId);
        setConversations((prev) => [
          {
            id: json.conversationId!,
            userId: json.assistantMessage!.userId,
            title:
              prompt.length > 52 ? `${prompt.slice(0, 49)}...` : prompt,
            lastMessageAt: new Date().toISOString(),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          ...prev,
        ]);
        router.replace(`/stylist/${json.conversationId}`);
      }
    } catch (err) {
      setMessages((prev) => prev.filter((m) => m.id !== optimisticUser.id));
      const msg =
        err instanceof Error ? err.message : "Could not send message.";
      setError(msg);
      toast.error(msg);
    } finally {
      setSending(false);
    }
  }

  async function handleToggleSaveOutfit(outfit: OutfitRecord) {
    try {
      const res = await fetch(`/api/outfits/${outfit.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isSaved: !outfit.isSaved }),
      });
      const json = (await res.json()) as { outfit?: OutfitRecord };
      if (res.ok && json.outfit) {
        setMessages((prev) =>
          prev.map((m) =>
            m.suggestedOutfitId === outfit.id
              ? { ...m, suggestedOutfit: json.outfit! }
              : m
          )
        );
        toast.success(json.outfit.isSaved ? "Outfit saved." : "Unsaved.");
      }
    } catch {
      toast.error("Could not update saved state.");
    }
  }

  async function handleDeleteConversation(id: string) {
    try {
      const res = await fetch(`/api/stylist/conversations/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error();
      setConversations((prev) => prev.filter((c) => c.id !== id));
      if (conversationId === id) {
        router.push("/stylist");
      }
      toast.success("Conversation removed.");
    } catch {
      toast.error("Could not delete conversation.");
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      {/* Conversation list (horizontal pills on mobile, sidebar on desktop) */}
      <aside className="space-y-3 lg:col-span-3">
        <Button variant="primary" size="sm" asChild className="w-full">
          <Link href="/stylist">
            <MessageSquarePlus className="h-4 w-4" />
            New conversation
          </Link>
        </Button>

        {conversations.length > 0 ? (
          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar lg:flex-col lg:overflow-visible">
            {conversations.map((conv) => {
              const active = conv.id === conversationId;
              return (
                <div
                  key={conv.id}
                  className={cn(
                    "group flex shrink-0 items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs transition-colors lg:w-full",
                    active
                      ? "border-charcoal bg-charcoal text-ivory"
                      : "border-border bg-white text-charcoal hover:bg-beige/60"
                  )}
                >
                  <Link
                    href={`/stylist/${conv.id}`}
                    className="min-w-0 flex-1 truncate"
                  >
                    <p className="truncate font-medium">{conv.title}</p>
                    <p
                      className={cn(
                        "hidden text-[10px] lg:block",
                        active ? "text-ivory/65" : "text-taupe"
                      )}
                    >
                      {formatRelativeDate(conv.lastMessageAt)}
                    </p>
                  </Link>
                  <button
                    type="button"
                    aria-label="Delete conversation"
                    onClick={() => void handleDeleteConversation(conv.id)}
                    className={cn(
                      "hidden h-6 w-6 items-center justify-center rounded-full opacity-60 transition-opacity hover:opacity-100 lg:flex cursor-pointer",
                      active ? "hover:bg-white/15" : "hover:bg-beige"
                    )}
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              );
            })}
          </div>
        ) : null}
      </aside>

      {/* Main chat pane */}
      <section className="flex min-h-[60dvh] flex-col overflow-hidden rounded-xl border border-border bg-white lg:col-span-9 lg:min-h-[68dvh]">
        {!geminiConfigured ? (
          <div className="p-4">
            <ServiceNotice
              title="Gemini API key required for stylist chat"
              description="Configure GEMINI_API_KEY in your server environment to chat with your personal AI stylist."
            />
          </div>
        ) : null}

        <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
          {messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-8 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-olive-soft text-olive-dark">
                <Sparkles className="h-5 w-5" strokeWidth={1.6} />
              </div>
              <h2 className="font-editorial text-2xl text-charcoal">
                Your personal AI stylist
              </h2>
              <p className="mt-1 max-w-md text-sm text-muted-text">
                Ask how to wear pieces you own, dress for a specific event, or
                build combinations around the weather.
              </p>

              <div className="mt-6 flex max-w-lg flex-wrap justify-center gap-2">
                {SUGGESTED_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={!geminiConfigured || sending}
                    onClick={() => void handleSend(prompt)}
                    className="min-h-10 rounded-full border border-border-strong bg-ivory px-4 text-xs text-charcoal transition-colors hover:bg-beige cursor-pointer disabled:opacity-50"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={cn(
                  "flex flex-col gap-2",
                  msg.role === "user" ? "items-end" : "items-start"
                )}
              >
                <div
                  className={cn(
                    "max-w-[90%] rounded-2xl px-4 py-3 text-sm leading-relaxed sm:max-w-[78%]",
                    msg.role === "user"
                      ? "rounded-tr-sm bg-charcoal text-ivory"
                      : "rounded-tl-sm border border-border bg-ivory text-charcoal"
                  )}
                >
                  {msg.content}
                </div>

                {msg.suggestedOutfit ? (
                  <div className="w-full max-w-lg">
                    <OutfitCard
                      outfit={msg.suggestedOutfit}
                      compact
                      onToggleSave={handleToggleSaveOutfit}
                    />
                  </div>
                ) : null}
              </div>
            ))
          )}

          {sending ? (
            <div className="flex items-center gap-2 text-xs text-muted-text">
              <Loader2 className="h-4 w-4 animate-spin text-olive" />
              Reviewing your wardrobe...
            </div>
          ) : null}

          {error ? (
            <div
              role="alert"
              className="rounded-lg border border-danger/25 bg-danger-soft px-3.5 py-2.5 text-xs text-danger"
            >
              {error}
            </div>
          ) : null}

          <div ref={scrollEndRef} />
        </div>

        {/* Input bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleSend();
          }}
          className="flex items-center gap-2 border-t border-border bg-ivory/70 p-3 sm:p-4"
        >
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask what to wear, swap shoes, or style a piece..."
            disabled={sending || !geminiConfigured}
            className="flex-1 bg-white"
            aria-label="Message your AI stylist"
          />
          <Button
            type="submit"
            size="icon"
            disabled={sending || !geminiConfigured || !input.trim()}
            aria-label="Send message"
          >
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </section>
    </div>
  );
}
