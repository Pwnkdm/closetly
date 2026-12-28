export {
  aiAnalysisSchema,
  aiOutfitSuggestionSchema,
  aiStylistReplySchema,
} from "@/lib/validations";

export const AI_ANALYSIS_JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: [
    "name",
    "category",
    "subcategory",
    "primaryColor",
    "secondaryColors",
    "pattern",
    "style",
    "seasons",
    "clothingType",
    "material",
    "confidence",
    "visualObservations",
    "stylingSuggestion",
  ],
  properties: {
    name: { type: "string" },
    category: {
      type: "string",
      enum: ["tops", "bottoms", "outerwear", "footwear", "accessories"],
    },
    subcategory: { type: "string" },
    primaryColor: { type: "string" },
    secondaryColors: { type: "array", items: { type: "string" } },
    pattern: { type: "string" },
    style: { type: "string" },
    seasons: {
      type: "array",
      items: {
        type: "string",
        enum: ["spring", "summer", "autumn", "winter", "all_season"],
      },
    },
    clothingType: { type: "string" },
    material: { type: ["string", "null"] },
    confidence: { type: "number", minimum: 0, maximum: 1 },
    visualObservations: { type: "string" },
    stylingSuggestion: { type: "string" },
  },
} as const;

export const AI_OUTFIT_JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: [
    "title",
    "occasion",
    "selectedItems",
    "explanation",
    "weatherSuitability",
    "alternativesNote",
  ],
  properties: {
    title: { type: "string" },
    occasion: {
      type: "string",
      enum: [
        "daily",
        "office",
        "casual",
        "formal",
        "party",
        "travel",
        "winter",
        "summer",
        "custom",
      ],
    },
    selectedItems: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["wardrobeItemId", "role"],
        properties: {
          wardrobeItemId: { type: "string" },
          role: {
            type: "string",
            enum: ["top", "bottom", "outerwear", "footwear", "accessory"],
          },
        },
      },
    },
    explanation: { type: "string" },
    weatherSuitability: { type: ["string", "null"] },
    alternativesNote: { type: ["string", "null"] },
  },
} as const;

export const AI_STYLIST_CHAT_JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["message", "suggestedOutfit"],
  properties: {
    message: { type: "string" },
    suggestedOutfit: {
      anyOf: [AI_OUTFIT_JSON_SCHEMA, { type: "null" }],
    },
  },
} as const;
