import type {
  ItemStatus,
  OutfitRole,
  Season,
  WardrobeCategory,
} from "@/config/constants";
import type { WardrobeItemRecord } from "@/types";

export const CATEGORY_TO_ROLE: Record<WardrobeCategory, OutfitRole> = {
  tops: "top",
  bottoms: "bottom",
  outerwear: "outerwear",
  footwear: "footwear",
  accessories: "accessory",
};

const NEUTRAL_COLORS = new Set([
  "white",
  "ivory",
  "cream",
  "beige",
  "camel",
  "taupe",
  "grey",
  "gray",
  "charcoal",
  "black",
  "navy",
  "brown",
  "tan",
  "khaki",
  "stone",
]);

const COMPLEMENTARY_PAIRS: Record<string, string[]> = {
  olive: ["white", "ivory", "beige", "camel", "charcoal", "navy", "black", "brown", "cream"],
  navy: ["white", "ivory", "beige", "grey", "camel", "olive", "brown", "blue"],
  burgundy: ["charcoal", "black", "navy", "ivory", "beige", "grey", "camel"],
  blue: ["white", "navy", "beige", "grey", "brown", "charcoal", "tan"],
  sage: ["ivory", "white", "beige", "charcoal", "taupe", "brown", "cream"],
};

export function isItemAvailable(item: { status: ItemStatus }): boolean {
  return item.status === "available";
}

export function normalizeColor(color: string): string {
  return color.trim().toLowerCase();
}

export function areColorsCompatible(colorA: string, colorB: string): boolean {
  const a = normalizeColor(colorA);
  const b = normalizeColor(colorB);
  if (!a || !b) return true;
  if (a === b) return true;
  if (NEUTRAL_COLORS.has(a) || NEUTRAL_COLORS.has(b)) return true;
  if (COMPLEMENTARY_PAIRS[a]?.includes(b)) return true;
  if (COMPLEMENTARY_PAIRS[b]?.includes(a)) return true;
  return false;
}

export function isItemSuitableForSeason(
  seasons: string[],
  targetSeason: Season
): boolean {
  if (targetSeason === "all_season") return true;
  if (seasons.length === 0 || seasons.includes("all_season")) return true;
  return seasons.includes(targetSeason);
}

/**
 * Strictly validates AI-suggested wardrobe item IDs against the authenticated
 * user's real, currently available wardrobe items. Never trusts AI IDs blindly.
 */
export function verifyAiSelectedItems(
  selectedItems: Array<{ wardrobeItemId: string; role: OutfitRole }>,
  userWardrobe: WardrobeItemRecord[]
): {
  valid: Array<{ wardrobeItemId: string; role: OutfitRole; item: WardrobeItemRecord }>;
  rejectedIds: string[];
} {
  const itemMap = new Map(userWardrobe.map((item) => [item.id, item]));
  const seen = new Set<string>();
  const valid: Array<{
    wardrobeItemId: string;
    role: OutfitRole;
    item: WardrobeItemRecord;
  }> = [];
  const rejectedIds: string[] = [];

  for (const selection of selectedItems) {
    if (seen.has(selection.wardrobeItemId)) continue;
    seen.add(selection.wardrobeItemId);

    const record = itemMap.get(selection.wardrobeItemId);
    if (!record || !isItemAvailable(record)) {
      rejectedIds.push(selection.wardrobeItemId);
      continue;
    }

    const expectedRole = CATEGORY_TO_ROLE[record.category];
    valid.push({
      wardrobeItemId: record.id,
      role: expectedRole,
      item: record,
    });
  }

  return { valid, rejectedIds };
}

/**
 * Selects the most relevant available wardrobe items for AI context so we
 * never send an oversized full wardrobe on every request.
 */
export function selectRelevantWardrobeContext(
  items: WardrobeItemRecord[],
  options: {
    query?: string;
    targetSeason?: Season;
    anchorItemIds?: string[];
    maxItems?: number;
  } = {}
): WardrobeItemRecord[] {
  const maxItems = options.maxItems ?? 36;
  const tokens = (options.query ?? "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 3);
  const anchorSet = new Set(options.anchorItemIds ?? []);

  const available = items.filter(isItemAvailable);

  const scored = available.map((item) => {
    let score = 0;
    if (anchorSet.has(item.id)) score += 100;

    const haystack = [
      item.name,
      item.category,
      item.subcategory,
      item.primaryColor,
      ...item.secondaryColors,
      item.style ?? "",
      item.material ?? "",
      item.pattern ?? "",
      item.brand ?? "",
    ]
      .join(" ")
      .toLowerCase();

    for (const token of tokens) {
      if (haystack.includes(token)) score += 12;
    }

    if (
      options.targetSeason &&
      isItemSuitableForSeason(item.seasons, options.targetSeason)
    ) {
      score += 6;
    }

    // Prefer less-recently worn items lightly for variety
    if (!item.lastWornAt) {
      score += 3;
    } else {
      const daysSince =
        (Date.now() - new Date(item.lastWornAt).getTime()) / 86_400_000;
      score += Math.min(4, Math.floor(daysSince / 3));
    }

    return { item, score };
  });

  scored.sort((a, b) => b.score - a.score);

  // Guarantee category balance when possible
  const selected: WardrobeItemRecord[] = [];
  const selectedIds = new Set<string>();
  const categories: WardrobeCategory[] = [
    "tops",
    "bottoms",
    "outerwear",
    "footwear",
    "accessories",
  ];

  for (const cat of categories) {
    const topMatches = scored
      .filter((s) => s.item.category === cat)
      .slice(0, cat === "accessories" ? 4 : 6);
    for (const entry of topMatches) {
      if (selected.length >= maxItems || selectedIds.has(entry.item.id)) continue;
      selected.push(entry.item);
      selectedIds.add(entry.item.id);
    }
  }

  for (const entry of scored) {
    if (selected.length >= maxItems) break;
    if (selectedIds.has(entry.item.id)) continue;
    selected.push(entry.item);
    selectedIds.add(entry.item.id);
  }

  return selected;
}

export function canAccessOwnedResource(
  ownerUserId: string,
  authenticatedUserId: string
): boolean {
  return Boolean(ownerUserId && authenticatedUserId && ownerUserId === authenticatedUserId);
}
