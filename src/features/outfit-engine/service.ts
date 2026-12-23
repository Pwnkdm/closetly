import "server-only";
import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { getDb } from "@/lib/db";
import {
  dailyRecommendations,
  outfitFeedback,
  outfitHistory,
  outfitItems,
  outfits,
  wardrobeItems,
} from "@/lib/db/schema";
import { getOpenAiClient } from "@/lib/openai/client";
import {
  AI_OUTFIT_JSON_SCHEMA,
  OUTFIT_ENGINE_SYSTEM_PROMPT,
} from "@/lib/openai/prompts";
import { getAiModels } from "@/lib/env";
import { aiOutfitSuggestionSchema } from "@/lib/validations";
import { createSignedImageUrls } from "@/lib/supabase/storage";
import { AppError } from "@/lib/utils/api-error";
import { isValidUuid, getTodayInTimezone } from "@/lib/utils";
import {
  selectRelevantWardrobeContext,
  verifyAiSelectedItems,
} from "./domain";
import { inferSeasonFromTemperature } from "@/lib/weather/open-meteo";
import type { Occasion, OutfitRole, Season, ItemStatus, WardrobeCategory } from "@/config/constants";
import type {
  OutfitItemDetail,
  OutfitRecord,
  UserPreferencesRecord,
  WardrobeItemRecord,
  WeatherSummary,
} from "@/types";

export async function hydrateOutfits(
  userId: string,
  outfitRows: Array<typeof outfits.$inferSelect>
): Promise<OutfitRecord[]> {
  if (outfitRows.length === 0) return [];
  const db = getDb();
  const outfitIds = outfitRows.map((o) => o.id);

  const joined = await db
    .select({
      outfitItem: outfitItems,
      wardrobeItem: wardrobeItems,
    })
    .from(outfitItems)
    .innerJoin(
      wardrobeItems,
      and(
        eq(outfitItems.wardrobeItemId, wardrobeItems.id),
        eq(wardrobeItems.userId, userId)
      )
    )
    .where(inArray(outfitItems.outfitId, outfitIds));

  const imagePaths = joined.map((j) => j.wardrobeItem.imagePath);
  const urlMap = await createSignedImageUrls(imagePaths, userId);

  const itemsByOutfit = new Map<string, OutfitItemDetail[]>();
  for (const row of joined) {
    const list = itemsByOutfit.get(row.outfitItem.outfitId) ?? [];
    list.push({
      id: row.outfitItem.id,
      outfitId: row.outfitItem.outfitId,
      wardrobeItemId: row.outfitItem.wardrobeItemId,
      role: row.outfitItem.role as OutfitRole,
      item: {
        id: row.wardrobeItem.id,
        userId: row.wardrobeItem.userId,
        name: row.wardrobeItem.name,
        category: row.wardrobeItem.category as WardrobeCategory,
        subcategory: row.wardrobeItem.subcategory,
        primaryColor: row.wardrobeItem.primaryColor,
        secondaryColors: row.wardrobeItem.secondaryColors ?? [],
        pattern: row.wardrobeItem.pattern,
        style: row.wardrobeItem.style,
        seasons: (row.wardrobeItem.seasons ?? ["all_season"]) as Season[],
        material: row.wardrobeItem.material,
        clothingType: row.wardrobeItem.clothingType,
        brand: row.wardrobeItem.brand,
        notes: row.wardrobeItem.notes,
        status: row.wardrobeItem.status as ItemStatus,
        imagePath: row.wardrobeItem.imagePath,
        imageUrl: urlMap.get(row.wardrobeItem.imagePath) ?? null,
        aiAnalyzed: row.wardrobeItem.aiAnalyzed,
        aiConfidence: row.wardrobeItem.aiConfidence,
        aiNotes: row.wardrobeItem.aiNotes,
        wearCount: row.wardrobeItem.wearCount,
        lastWornAt: row.wardrobeItem.lastWornAt
          ? row.wardrobeItem.lastWornAt.toISOString()
          : null,
        createdAt: row.wardrobeItem.createdAt.toISOString(),
        updatedAt: row.wardrobeItem.updatedAt.toISOString(),
      },
    });
    itemsByOutfit.set(row.outfitItem.outfitId, list);
  }

  return outfitRows.map((row) => ({
    id: row.id,
    userId: row.userId,
    title: row.title,
    occasion: row.occasion as Occasion,
    explanation: row.explanation,
    weatherSuitability: row.weatherSuitability,
    alternativesNote: row.alternativesNote,
    isSaved: row.isSaved,
    wearCount: row.wearCount,
    lastWornAt: row.lastWornAt ? row.lastWornAt.toISOString() : null,
    source: row.source,
    items: itemsByOutfit.get(row.id) ?? [],
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));
}

export async function listOutfits(
  userId: string,
  options: { savedOnly?: boolean; limit?: number } = {}
): Promise<OutfitRecord[]> {
  const db = getDb();
  const conditions = [eq(outfits.userId, userId)];
  if (options.savedOnly) {
    conditions.push(eq(outfits.isSaved, true));
  }

  const rows = await db
    .select()
    .from(outfits)
    .where(and(...conditions))
    .orderBy(desc(outfits.createdAt))
    .limit(Math.min(options.limit ?? 30, 60));

  return hydrateOutfits(userId, rows);
}

export async function getOutfitById(
  userId: string,
  outfitId: string
): Promise<OutfitRecord> {
  if (!isValidUuid(outfitId)) {
    throw new AppError("Outfit not found.", 404, "NOT_FOUND");
  }
  const db = getDb();
  const [row] = await db
    .select()
    .from(outfits)
    .where(and(eq(outfits.id, outfitId), eq(outfits.userId, userId)))
    .limit(1);

  if (!row) {
    throw new AppError("Outfit not found.", 404, "NOT_FOUND");
  }
  const [hydrated] = await hydrateOutfits(userId, [row]);
  if (!hydrated) {
    throw new AppError("Outfit not found.", 404, "NOT_FOUND");
  }
  return hydrated;
}

export async function getTodayRecommendation(
  userId: string,
  timezone: string
): Promise<OutfitRecord | null> {
  const db = getDb();
  const today = getTodayInTimezone(timezone);

  const [daily] = await db
    .select({ outfitId: dailyRecommendations.outfitId })
    .from(dailyRecommendations)
    .where(
      and(
        eq(dailyRecommendations.userId, userId),
        eq(dailyRecommendations.recommendationDate, today)
      )
    )
    .limit(1);

  if (!daily) return null;
  try {
    return await getOutfitById(userId, daily.outfitId);
  } catch {
    return null;
  }
}

export async function persistVerifiedOutfit(params: {
  userId: string;
  suggestion: {
    title: string;
    occasion: Occasion;
    selectedItems: Array<{ wardrobeItemId: string; role: OutfitRole }>;
    explanation: string;
    weatherSuitability: string | null;
    alternativesNote: string | null;
  };
  userWardrobe: WardrobeItemRecord[];
  source: "daily" | "engine" | "stylist" | "manual";
  saveDailyDate?: string;
  weatherSnapshot?: WeatherSummary | null;
}): Promise<OutfitRecord> {
  const { valid } = verifyAiSelectedItems(
    params.suggestion.selectedItems,
    params.userWardrobe
  );

  if (valid.length < 2) {
    throw new AppError(
      "Could not assemble a verified outfit from your currently available wardrobe items. Add a few more items or mark pieces available.",
      422,
      "INSUFFICIENT_VERIFIED_ITEMS"
    );
  }

  const db = getDb();
  const [created] = await db
    .insert(outfits)
    .values({
      userId: params.userId,
      title: params.suggestion.title,
      occasion: params.suggestion.occasion,
      explanation: params.suggestion.explanation,
      weatherSuitability: params.suggestion.weatherSuitability,
      alternativesNote: params.suggestion.alternativesNote,
      source: params.source,
      isSaved: false,
    })
    .returning();

  if (!created) {
    throw new AppError("Failed to save generated outfit.", 500);
  }

  await db.insert(outfitItems).values(
    valid.map((entry) => ({
      outfitId: created.id,
      wardrobeItemId: entry.wardrobeItemId,
      role: entry.role,
    }))
  );

  if (params.saveDailyDate) {
    await db
      .insert(dailyRecommendations)
      .values({
        userId: params.userId,
        recommendationDate: params.saveDailyDate,
        outfitId: created.id,
        weatherSnapshot: params.weatherSnapshot ?? null,
      })
      .onConflictDoUpdate({
        target: [
          dailyRecommendations.userId,
          dailyRecommendations.recommendationDate,
        ],
        set: {
          outfitId: created.id,
          weatherSnapshot: params.weatherSnapshot ?? null,
        },
      });
  }

  return getOutfitById(params.userId, created.id);
}

export async function generateOutfitRecommendation(params: {
  userId: string;
  wardrobe: WardrobeItemRecord[];
  preferences: UserPreferencesRecord | null;
  weather: WeatherSummary | null;
  occasion: Occasion;
  customRequest?: string;
  anchorItemIds?: string[];
  saveDaily?: boolean;
  timezone: string;
  excludeOutfitId?: string;
}): Promise<OutfitRecord> {
  const available = params.wardrobe.filter((w) => w.status === "available");
  if (available.length < 2) {
    throw new AppError(
      "Upload at least 2 available clothing items before generating an outfit.",
      422,
      "INSUFFICIENT_WARDROBE"
    );
  }

  const targetSeason: Season = params.weather
    ? inferSeasonFromTemperature(params.weather.temperature, params.weather.unit)
    : "all_season";

  const contextItems = selectRelevantWardrobeContext(available, {
    query: `${params.occasion} ${params.customRequest ?? ""}`,
    targetSeason,
    anchorItemIds: params.anchorItemIds,
    maxItems: 36,
  });

  const client = getOpenAiClient();
  const { stylist } = getAiModels();

  const serializedWardrobe = contextItems.map((item) => ({
    wardrobeItemId: item.id,
    name: item.name,
    category: item.category,
    subcategory: item.subcategory,
    primaryColor: item.primaryColor,
    secondaryColors: item.secondaryColors,
    style: item.style,
    pattern: item.pattern,
    material: item.material,
    seasons: item.seasons,
    lastWornAt: item.lastWornAt,
  }));

  const promptPayload = {
    occasion: params.occasion,
    customRequest: params.customRequest || null,
    anchorItemIds: params.anchorItemIds || [],
    avoidRepeatingOutfitId: params.excludeOutfitId || null,
    weather: params.weather
      ? `${params.weather.temperature}°${params.weather.unit === "celsius" ? "C" : "F"}, ${params.weather.condition}, feels like ${params.weather.feelsLike}°`
      : "Unavailable",
    preferences: params.preferences
      ? {
          styles: params.preferences.preferredStyles,
          favoriteColors: params.preferences.favoriteColors,
          fit: params.preferences.fitPreference,
        }
      : null,
    availableItems: serializedWardrobe,
  };

  const response = await client.responses.create({
    model: stylist,
    instructions: OUTFIT_ENGINE_SYSTEM_PROMPT,
    input: JSON.stringify(promptPayload),
    text: {
      format: {
        type: "json_schema",
        name: "outfit_recommendation",
        strict: true,
        schema: AI_OUTFIT_JSON_SCHEMA,
      },
    },
  });

  const rawText = response.output_text?.trim();
  if (!rawText) {
    throw new AppError("AI stylist did not return an outfit.", 502);
  }

  const parsed = aiOutfitSuggestionSchema.safeParse(JSON.parse(rawText));
  if (!parsed.success) {
    throw new AppError("AI returned an invalid outfit structure.", 502);
  }

  const today = getTodayInTimezone(params.timezone);
  return persistVerifiedOutfit({
    userId: params.userId,
    suggestion: parsed.data,
    userWardrobe: available,
    source: params.saveDaily ? "daily" : "engine",
    saveDailyDate: params.saveDaily ? today : undefined,
    weatherSnapshot: params.weather,
  });
}

export async function markOutfitAsWorn(
  userId: string,
  outfitId: string,
  timezone: string,
  notes?: string
): Promise<OutfitRecord> {
  const outfit = await getOutfitById(userId, outfitId);
  const db = getDb();
  const today = getTodayInTimezone(timezone);
  const now = new Date();

  await db.insert(outfitHistory).values({
    userId,
    outfitId: outfit.id,
    wornDate: today,
    occasion: outfit.occasion,
    notes: notes ?? null,
  });

  await db
    .update(outfits)
    .set({
      wearCount: sql`${outfits.wearCount} + 1`,
      lastWornAt: now,
      updatedAt: now,
    })
    .where(and(eq(outfits.id, outfit.id), eq(outfits.userId, userId)));

  const itemIds = outfit.items.map((entry) => entry.wardrobeItemId);
  if (itemIds.length > 0) {
    await db
      .update(wardrobeItems)
      .set({
        wearCount: sql`${wardrobeItems.wearCount} + 1`,
        lastWornAt: now,
        updatedAt: now,
      })
      .where(
        and(
          eq(wardrobeItems.userId, userId),
          inArray(wardrobeItems.id, itemIds)
        )
      );
  }

  await db.insert(outfitFeedback).values({
    userId,
    outfitId: outfit.id,
    rating: "worn",
    comment: notes ?? null,
  });

  return getOutfitById(userId, outfit.id);
}
