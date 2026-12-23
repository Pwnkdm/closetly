import "server-only";
import { and, desc, eq, ilike, or } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { wardrobeItems } from "@/lib/db/schema";
import {
  assertPathOwnedByUser,
  createSignedImageUrls,
} from "@/lib/supabase/storage";
import { AppError } from "@/lib/utils/api-error";
import { isValidUuid } from "@/lib/utils";
import type {
  ItemStatus,
  Season,
  WardrobeCategory,
} from "@/config/constants";
import type { WardrobeItemRecord } from "@/types";

function mapRow(
  row: typeof wardrobeItems.$inferSelect,
  signedUrl?: string | null
): WardrobeItemRecord {
  return {
    id: row.id,
    userId: row.userId,
    name: row.name,
    category: row.category as WardrobeCategory,
    subcategory: row.subcategory,
    primaryColor: row.primaryColor,
    secondaryColors: row.secondaryColors ?? [],
    pattern: row.pattern,
    style: row.style,
    seasons: (row.seasons ?? ["all_season"]) as Season[],
    material: row.material,
    clothingType: row.clothingType,
    brand: row.brand,
    notes: row.notes,
    status: row.status as ItemStatus,
    imagePath: row.imagePath,
    imageUrl: signedUrl ?? null,
    aiAnalyzed: row.aiAnalyzed,
    aiConfidence: row.aiConfidence,
    aiNotes: row.aiNotes,
    wearCount: row.wearCount,
    lastWornAt: row.lastWornAt ? row.lastWornAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function listWardrobeItems(
  userId: string,
  filters: {
    search?: string;
    category?: string;
    color?: string;
    style?: string;
    status?: string;
    limit?: number;
    offset?: number;
  } = {}
): Promise<WardrobeItemRecord[]> {
  const db = getDb();
  const conditions = [eq(wardrobeItems.userId, userId)];

  if (filters.category && filters.category !== "all") {
    conditions.push(eq(wardrobeItems.category, filters.category as WardrobeCategory));
  }
  if (filters.status && filters.status !== "all") {
    conditions.push(eq(wardrobeItems.status, filters.status as ItemStatus));
  }
  if (filters.color && filters.color !== "all") {
    conditions.push(ilike(wardrobeItems.primaryColor, `%${filters.color}%`));
  }
  if (filters.style && filters.style !== "all") {
    conditions.push(ilike(wardrobeItems.style, `%${filters.style}%`));
  }
  if (filters.search?.trim()) {
    const pattern = `%${filters.search.trim()}%`;
    const searchCond = or(
      ilike(wardrobeItems.name, pattern),
      ilike(wardrobeItems.subcategory, pattern),
      ilike(wardrobeItems.primaryColor, pattern),
      ilike(wardrobeItems.brand, pattern),
      ilike(wardrobeItems.material, pattern)
    );
    if (searchCond) conditions.push(searchCond);
  }

  const rows = await db
    .select()
    .from(wardrobeItems)
    .where(and(...conditions))
    .orderBy(desc(wardrobeItems.createdAt))
    .limit(Math.min(filters.limit ?? 50, 100))
    .offset(filters.offset ?? 0);

  const urlMap = await createSignedImageUrls(
    rows.map((r) => r.imagePath),
    userId
  );

  return rows.map((row) => mapRow(row, urlMap.get(row.imagePath) ?? null));
}

export async function getWardrobeItemById(
  userId: string,
  itemId: string
): Promise<WardrobeItemRecord> {
  if (!isValidUuid(itemId)) {
    throw new AppError("Wardrobe item not found.", 404, "NOT_FOUND");
  }
  const db = getDb();
  const [row] = await db
    .select()
    .from(wardrobeItems)
    .where(and(eq(wardrobeItems.id, itemId), eq(wardrobeItems.userId, userId)))
    .limit(1);

  if (!row) {
    throw new AppError("Wardrobe item not found.", 404, "NOT_FOUND");
  }

  const urlMap = await createSignedImageUrls([row.imagePath], userId);
  return mapRow(row, urlMap.get(row.imagePath) ?? null);
}

export async function createWardrobeItem(
  userId: string,
  input: {
    name: string;
    category: WardrobeCategory;
    subcategory: string;
    primaryColor: string;
    secondaryColors: string[];
    pattern?: string | null;
    style?: string | null;
    seasons: Season[];
    material?: string | null;
    clothingType?: string | null;
    brand?: string | null;
    notes?: string | null;
    status: ItemStatus;
    imagePath: string;
  }
): Promise<WardrobeItemRecord> {
  if (!assertPathOwnedByUser(input.imagePath, userId)) {
    throw new AppError("Invalid storage path.", 403, "FORBIDDEN_STORAGE_PATH");
  }

  const db = getDb();
  const [row] = await db
    .insert(wardrobeItems)
    .values({
      userId,
      name: input.name,
      category: input.category,
      subcategory: input.subcategory,
      primaryColor: input.primaryColor,
      secondaryColors: input.secondaryColors,
      pattern: input.pattern ?? null,
      style: input.style ?? null,
      seasons: input.seasons,
      material: input.material ?? null,
      clothingType: input.clothingType ?? null,
      brand: input.brand ?? null,
      notes: input.notes ?? null,
      status: input.status,
      imagePath: input.imagePath,
    })
    .returning();

  if (!row) {
    throw new AppError("Could not save wardrobe item.", 500);
  }

  const urlMap = await createSignedImageUrls([row.imagePath], userId);
  return mapRow(row, urlMap.get(row.imagePath) ?? null);
}

export async function updateWardrobeItem(
  userId: string,
  itemId: string,
  updates: Partial<{
    name: string;
    category: WardrobeCategory;
    subcategory: string;
    primaryColor: string;
    secondaryColors: string[];
    pattern: string | null;
    style: string | null;
    seasons: Season[];
    material: string | null;
    clothingType: string | null;
    brand: string | null;
    notes: string | null;
    status: ItemStatus;
    imagePath: string;
    aiAnalyzed: boolean;
    aiConfidence: number | null;
    aiNotes: string | null;
  }>
): Promise<WardrobeItemRecord> {
  if (!isValidUuid(itemId)) {
    throw new AppError("Wardrobe item not found.", 404, "NOT_FOUND");
  }
  if (updates.imagePath && !assertPathOwnedByUser(updates.imagePath, userId)) {
    throw new AppError("Invalid storage path.", 403, "FORBIDDEN_STORAGE_PATH");
  }

  const db = getDb();
  const [row] = await db
    .update(wardrobeItems)
    .set({
      ...updates,
      updatedAt: new Date(),
    })
    .where(and(eq(wardrobeItems.id, itemId), eq(wardrobeItems.userId, userId)))
    .returning();

  if (!row) {
    throw new AppError("Wardrobe item not found.", 404, "NOT_FOUND");
  }

  const urlMap = await createSignedImageUrls([row.imagePath], userId);
  return mapRow(row, urlMap.get(row.imagePath) ?? null);
}

export async function deleteWardrobeItem(
  userId: string,
  itemId: string
): Promise<{ imagePath: string }> {
  if (!isValidUuid(itemId)) {
    throw new AppError("Wardrobe item not found.", 404, "NOT_FOUND");
  }
  const db = getDb();
  const [deleted] = await db
    .delete(wardrobeItems)
    .where(and(eq(wardrobeItems.id, itemId), eq(wardrobeItems.userId, userId)))
    .returning({ imagePath: wardrobeItems.imagePath });

  if (!deleted) {
    throw new AppError("Wardrobe item not found.", 404, "NOT_FOUND");
  }
  return deleted;
}
