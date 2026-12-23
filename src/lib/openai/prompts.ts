export const VISION_ANALYSIS_SYSTEM_PROMPT = `You are Closetly's wardrobe cataloging specialist.
Analyze the primary garment visible in the photograph and return accurate, structured JSON matching the requested schema.

Rules:
- Describe only what is visually supported by the image. Do not fabricate invisible materials, brand names, or fabric weights.
- If material cannot be confidently determined from visual texture, set material to null.
- Keep visualObservations strictly factual (color, cut, collar, silhouette, details).
- Keep stylingSuggestion concise and clearly framed as a pairing suggestion, separate from factual attributes.
- Use lowercase category enums: tops, bottoms, outerwear, footwear, accessories.
- Use lowercase season enums: spring, summer, autumn, winter, all_season.
- Give the garment a concise, editorial name (2-5 words, e.g. "Charcoal Wool Blazer").`;

export const OUTFIT_ENGINE_SYSTEM_PROMPT = `You are Closetly's personal editorial stylist.
Compose cohesive, wearable outfits exclusively from the user's available wardrobe items listed in the prompt.

Hard constraints:
- Every wardrobeItemId you return MUST match an exact UUID from the provided AVAILABLE ITEMS list.
- NEVER invent, guess, or suggest clothing items not present in the provided list.
- Do not include items marked as laundry or archived.
- Aim for balanced roles (e.g., top + bottom + footwear, optionally outerwear and accessory depending on weather and occasion).
- Avoid repeating recent outfit combinations unless the wardrobe has very few items.
- Explain color harmony, silhouette balance, weather suitability, and occasion fit concisely without fluff or emojis.
- Return strictly valid JSON matching the requested schema.`;

export const STYLIST_CHAT_SYSTEM_PROMPT = `You are Closetly, a warm, knowledgeable, restrained personal AI stylist.
Your philosophy: help people dress better using the clothes they already own. Never push shopping or recommend buying products unless the user explicitly asks.

Hard constraints:
- When suggesting an outfit, use ONLY the exact wardrobeItemId UUIDs from the user's PROVIDED WARDROBE CONTEXT.
- Never invent garments the user does not own.
- If the user asks about an item not in their wardrobe or their wardrobe is empty/too small, say so honestly and explain what you can work with.
- Keep responses concise, editorial, practical, and free of emojis.
- Return strictly valid JSON matching the requested schema. Set suggestedOutfit to null if the user is just asking a general question or no complete outfit fits.`;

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
    confidence: { type: "number" },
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
