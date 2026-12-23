import { describe, expect, it } from "vitest";
import {
  areColorsCompatible,
  canAccessOwnedResource,
  isItemAvailable,
  isItemSuitableForSeason,
  selectRelevantWardrobeContext,
  verifyAiSelectedItems,
} from "@/features/outfit-engine/domain";
import type { WardrobeItemRecord } from "@/types";

function makeItem(overrides: Partial<WardrobeItemRecord> = {}): WardrobeItemRecord {
  return {
    id: overrides.id ?? "11111111-1111-4111-8111-111111111111",
    userId: overrides.userId ?? "user-a",
    name: overrides.name ?? "White Oxford Shirt",
    category: overrides.category ?? "tops",
    subcategory: overrides.subcategory ?? "Shirt",
    primaryColor: overrides.primaryColor ?? "White",
    secondaryColors: [],
    pattern: "Solid",
    style: "Minimalist",
    seasons: overrides.seasons ?? ["all_season"],
    material: "Cotton",
    clothingType: "Button-down",
    brand: null,
    notes: null,
    status: overrides.status ?? "available",
    imagePath: "user-a/shirt.jpg",
    imageUrl: null,
    aiAnalyzed: true,
    aiConfidence: 0.92,
    aiNotes: null,
    wearCount: 0,
    lastWornAt: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

describe("outfit domain rules", () => {
  it("checks wardrobe availability correctly", () => {
    expect(isItemAvailable({ status: "available" })).toBe(true);
    expect(isItemAvailable({ status: "laundry" })).toBe(false);
    expect(isItemAvailable({ status: "archived" })).toBe(false);
  });

  it("evaluates color compatibility including neutrals and olive pairings", () => {
    expect(areColorsCompatible("Olive", "White")).toBe(true);
    expect(areColorsCompatible("Charcoal", "Camel")).toBe(true);
    expect(areColorsCompatible("Navy", "Olive")).toBe(true);
    expect(areColorsCompatible("Burgundy", "Charcoal")).toBe(true);
    expect(areColorsCompatible("Neon Green", "Hot Pink")).toBe(false);
  });

  it("filters seasonal suitability honestly", () => {
    expect(isItemSuitableForSeason(["all_season"], "winter")).toBe(true);
    expect(isItemSuitableForSeason(["summer"], "winter")).toBe(false);
    expect(isItemSuitableForSeason(["autumn", "winter"], "winter")).toBe(true);
  });

  it("rejects fabricated, duplicate, and laundry items returned by AI", () => {
    const shirt = makeItem({
      id: "11111111-1111-4111-8111-111111111111",
      category: "tops",
      status: "available",
    });
    const laundryJeans = makeItem({
      id: "22222222-2222-4222-8222-222222222222",
      name: "Black Jeans",
      category: "bottoms",
      status: "laundry",
    });
    const oliveTrousers = makeItem({
      id: "33333333-3333-4333-8333-333333333333",
      name: "Olive Trousers",
      category: "bottoms",
      status: "available",
    });

    const result = verifyAiSelectedItems(
      [
        { wardrobeItemId: shirt.id, role: "top" },
        { wardrobeItemId: shirt.id, role: "top" }, // duplicate
        { wardrobeItemId: laundryJeans.id, role: "bottom" }, // unavailable
        { wardrobeItemId: "99999999-9999-4999-8999-999999999999", role: "footwear" }, // fabricated
        { wardrobeItemId: oliveTrousers.id, role: "footwear" }, // mismatched AI role corrected
      ],
      [shirt, laundryJeans, oliveTrousers]
    );

    expect(result.valid).toHaveLength(2);
    expect(result.valid.map((v) => v.role)).toEqual(["top", "bottom"]);
    expect(result.rejectedIds).toEqual([
      laundryJeans.id,
      "99999999-9999-4999-8999-999999999999",
    ]);
  });

  it("prioritizes query matches and excludes unavailable items from context", () => {
    const items = [
      makeItem({
        id: "11111111-1111-4111-8111-111111111111",
        name: "Navy Linen Shirt",
        primaryColor: "Navy",
      }),
      makeItem({
        id: "22222222-2222-4222-8222-222222222222",
        name: "Black Wool Coat",
        category: "outerwear",
        primaryColor: "Black",
        status: "laundry",
      }),
      makeItem({
        id: "33333333-3333-4333-8333-333333333333",
        name: "Cream Sneakers",
        category: "footwear",
        primaryColor: "Cream",
      }),
    ];

    const selected = selectRelevantWardrobeContext(items, {
      query: "style my navy shirt",
      maxItems: 10,
    });

    expect(selected.map((i) => i.id)).toContain(
      "11111111-1111-4111-8111-111111111111"
    );
    expect(selected.map((i) => i.id)).not.toContain(
      "22222222-2222-4222-8222-222222222222"
    );
  });

  it("enforces strict ownership checks", () => {
    expect(canAccessOwnedResource("user-1", "user-1")).toBe(true);
    expect(canAccessOwnedResource("user-1", "user-2")).toBe(false);
    expect(canAccessOwnedResource("", "user-1")).toBe(false);
  });
});
