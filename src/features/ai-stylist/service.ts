import "server-only";
import { and, asc, desc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { stylistConversations, stylistMessages } from "@/lib/db/schema";
import { getOpenAiClient } from "@/lib/openai/client";
import {
  AI_STYLIST_CHAT_JSON_SCHEMA,
  STYLIST_CHAT_SYSTEM_PROMPT,
} from "@/lib/openai/prompts";
import { getAiModels } from "@/lib/env";
import { aiStylistReplySchema } from "@/lib/validations";
import { AppError } from "@/lib/utils/api-error";
import { isValidUuid } from "@/lib/utils";
import { selectRelevantWardrobeContext } from "@/features/outfit-engine/domain";
import {
  getOutfitById,
  persistVerifiedOutfit,
} from "@/features/outfit-engine/service";
import type {
  OutfitRecord,
  StylistConversationRecord,
  StylistMessageRecord,
  UserPreferencesRecord,
  WardrobeItemRecord,
  WeatherSummary,
} from "@/types";

export async function listConversations(
  userId: string
): Promise<StylistConversationRecord[]> {
  const db = getDb();
  const rows = await db
    .select()
    .from(stylistConversations)
    .where(eq(stylistConversations.userId, userId))
    .orderBy(desc(stylistConversations.lastMessageAt))
    .limit(30);

  return rows.map((row) => ({
    id: row.id,
    userId: row.userId,
    title: row.title,
    lastMessageAt: row.lastMessageAt.toISOString(),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));
}

export async function getConversationWithMessages(
  userId: string,
  conversationId: string
): Promise<{
  conversation: StylistConversationRecord;
  messages: StylistMessageRecord[];
}> {
  if (!isValidUuid(conversationId)) {
    throw new AppError("Conversation not found.", 404, "NOT_FOUND");
  }
  const db = getDb();
  const [conversation] = await db
    .select()
    .from(stylistConversations)
    .where(
      and(
        eq(stylistConversations.id, conversationId),
        eq(stylistConversations.userId, userId)
      )
    )
    .limit(1);

  if (!conversation) {
    throw new AppError("Conversation not found.", 404, "NOT_FOUND");
  }

  const rows = await db
    .select()
    .from(stylistMessages)
    .where(
      and(
        eq(stylistMessages.conversationId, conversationId),
        eq(stylistMessages.userId, userId)
      )
    )
    .orderBy(asc(stylistMessages.createdAt))
    .limit(60);

  const outfitCache = new Map<string, OutfitRecord | null>();
  for (const row of rows) {
    if (row.suggestedOutfitId && !outfitCache.has(row.suggestedOutfitId)) {
      const outfit = await getOutfitById(userId, row.suggestedOutfitId).catch(
        () => null
      );
      outfitCache.set(row.suggestedOutfitId, outfit);
    }
  }

  return {
    conversation: {
      id: conversation.id,
      userId: conversation.userId,
      title: conversation.title,
      lastMessageAt: conversation.lastMessageAt.toISOString(),
      createdAt: conversation.createdAt.toISOString(),
      updatedAt: conversation.updatedAt.toISOString(),
    },
    messages: rows.map((row) => ({
      id: row.id,
      conversationId: row.conversationId,
      userId: row.userId,
      role: row.role,
      content: row.content,
      suggestedOutfitId: row.suggestedOutfitId,
      suggestedOutfit: row.suggestedOutfitId
        ? (outfitCache.get(row.suggestedOutfitId) ?? null)
        : null,
      createdAt: row.createdAt.toISOString(),
    })),
  };
}

export async function sendStylistMessage(params: {
  userId: string;
  conversationId?: string;
  message: string;
  wardrobe: WardrobeItemRecord[];
  preferences: UserPreferencesRecord | null;
  weather: WeatherSummary | null;
}): Promise<{
  conversationId: string;
  userMessage: StylistMessageRecord;
  assistantMessage: StylistMessageRecord;
}> {
  const db = getDb();
  let convId = params.conversationId;

  if (convId) {
    if (!isValidUuid(convId)) {
      throw new AppError("Conversation not found.", 404, "NOT_FOUND");
    }
    const [existing] = await db
      .select({ id: stylistConversations.id })
      .from(stylistConversations)
      .where(
        and(
          eq(stylistConversations.id, convId),
          eq(stylistConversations.userId, params.userId)
        )
      )
      .limit(1);
    if (!existing) {
      throw new AppError("Conversation not found.", 404, "NOT_FOUND");
    }
  } else {
    const title =
      params.message.length > 52
        ? `${params.message.slice(0, 49)}...`
        : params.message;
    const [created] = await db
      .insert(stylistConversations)
      .values({ userId: params.userId, title })
      .returning({ id: stylistConversations.id });
    if (!created) throw new AppError("Could not start conversation.", 500);
    convId = created.id;
  }

  const [savedUserMsg] = await db
    .insert(stylistMessages)
    .values({
      conversationId: convId,
      userId: params.userId,
      role: "user",
      content: params.message,
    })
    .returning();

  const historyRows = await db
    .select({
      role: stylistMessages.role,
      content: stylistMessages.content,
    })
    .from(stylistMessages)
    .where(
      and(
        eq(stylistMessages.conversationId, convId),
        eq(stylistMessages.userId, params.userId)
      )
    )
    .orderBy(asc(stylistMessages.createdAt))
    .limit(14);

  const relevantItems = selectRelevantWardrobeContext(params.wardrobe, {
    query: params.message,
    maxItems: 30,
  });

  const client = getOpenAiClient();
  const { stylist } = getAiModels();

  const contextBlock = JSON.stringify({
    weather: params.weather
      ? `${params.weather.temperature}°${params.weather.unit === "celsius" ? "C" : "F"}, ${params.weather.condition}`
      : null,
    preferences: params.preferences
      ? {
          styles: params.preferences.preferredStyles,
          colors: params.preferences.favoriteColors,
          fit: params.preferences.fitPreference,
        }
      : null,
    providedWardrobeContext: relevantItems.map((item) => ({
      wardrobeItemId: item.id,
      name: item.name,
      category: item.category,
      subcategory: item.subcategory,
      primaryColor: item.primaryColor,
      style: item.style,
      seasons: item.seasons,
      status: item.status,
    })),
  });

  const response = await client.responses.create({
    model: stylist,
    instructions: `${STYLIST_CHAT_SYSTEM_PROMPT}\n\nUSER CONTEXT:\n${contextBlock}`,
    input: historyRows.map((m) => ({
      role: m.role,
      content: m.content,
    })),
    text: {
      format: {
        type: "json_schema",
        name: "stylist_chat_reply",
        strict: true,
        schema: AI_STYLIST_CHAT_JSON_SCHEMA,
      },
    },
  });

  const rawText = response.output_text?.trim();
  if (!rawText) {
    throw new AppError("AI stylist did not respond.", 502);
  }

  const parsed = aiStylistReplySchema.safeParse(JSON.parse(rawText));
  if (!parsed.success) {
    throw new AppError("AI stylist returned an invalid response.", 502);
  }

  let persistedOutfit: OutfitRecord | null = null;
  if (parsed.data.suggestedOutfit) {
    try {
      persistedOutfit = await persistVerifiedOutfit({
        userId: params.userId,
        suggestion: parsed.data.suggestedOutfit,
        userWardrobe: params.wardrobe,
        source: "stylist",
      });
    } catch {
      // If AI proposed insufficient valid items, still preserve the helpful reply text.
      persistedOutfit = null;
    }
  }

  const [savedAssistantMsg] = await db
    .insert(stylistMessages)
    .values({
      conversationId: convId,
      userId: params.userId,
      role: "assistant",
      content: parsed.data.message,
      suggestedOutfitId: persistedOutfit?.id ?? null,
    })
    .returning();

  await db
    .update(stylistConversations)
    .set({ lastMessageAt: new Date(), updatedAt: new Date() })
    .where(
      and(
        eq(stylistConversations.id, convId),
        eq(stylistConversations.userId, params.userId)
      )
    );

  return {
    conversationId: convId,
    userMessage: {
      id: savedUserMsg!.id,
      conversationId: convId,
      userId: params.userId,
      role: "user",
      content: savedUserMsg!.content,
      suggestedOutfitId: null,
      createdAt: savedUserMsg!.createdAt.toISOString(),
    },
    assistantMessage: {
      id: savedAssistantMsg!.id,
      conversationId: convId,
      userId: params.userId,
      role: "assistant",
      content: savedAssistantMsg!.content,
      suggestedOutfitId: persistedOutfit?.id ?? null,
      suggestedOutfit: persistedOutfit,
      createdAt: savedAssistantMsg!.createdAt.toISOString(),
    },
  };
}
