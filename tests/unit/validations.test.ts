import { describe, expect, it } from "vitest";
import {
  aiAnalysisSchema,
  aiOutfitSuggestionSchema,
  outfitPlanCreateSchema,
  wardrobeItemCreateSchema,
} from "@/lib/validations";

describe("runtime Zod validations", () => {
  it("validates structured AI garment analysis payloads", () => {
    const valid = aiAnalysisSchema.safeParse({
      name: "Charcoal Wool Blazer",
      category: "outerwear",
      subcategory: "Blazer",
      primaryColor: "Charcoal",
      secondaryColors: [],
      pattern: "Solid",
      style: "Tailored",
      seasons: ["autumn", "winter"],
      clothingType: "Single-breasted blazer",
      material: "Wool",
      confidence: 0.91,
      visualObservations: "Dark charcoal blazer with notch lapels.",
      stylingSuggestion: "Layer over a crisp white shirt.",
    });
    expect(valid.success).toBe(true);
  });

  it("rejects invalid category enums in wardrobe creation", () => {
    const result = wardrobeItemCreateSchema.safeParse({
      name: "Hat",
      category: "invalid_cat",
      subcategory: "Cap",
      primaryColor: "Black",
      imagePath: "user-1/hat.jpg",
    });
    expect(result.success).toBe(false);
  });

  it("requires valid UUIDs in AI outfit suggestions", () => {
    const result = aiOutfitSuggestionSchema.safeParse({
      title: "Evening Edit",
      occasion: "party",
      selectedItems: [
        { wardrobeItemId: "not-a-uuid", role: "top" },
        { wardrobeItemId: "still-not-a-uuid", role: "bottom" },
      ],
      explanation: "Clean monochrome pairing.",
      weatherSuitability: null,
      alternativesNote: null,
    });
    expect(result.success).toBe(false);
  });

  it("validates YYYY-MM-DD dates for planner scheduling", () => {
    expect(
      outfitPlanCreateSchema.safeParse({
        outfitId: "11111111-1111-4111-8111-111111111111",
        plannedDate: "2026-12-25",
      }).success
    ).toBe(true);

    expect(
      outfitPlanCreateSchema.safeParse({
        outfitId: "11111111-1111-4111-8111-111111111111",
        plannedDate: "12/25/2026",
      }).success
    ).toBe(false);
  });
});
