import "server-only";

export const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";

export interface GeminiModelsConfig {
  vision: string;
  outfit: string;
  stylist: string;
}

export function getGeminiModels(): GeminiModelsConfig {
  return {
    vision: process.env.GEMINI_VISION_MODEL?.trim() || DEFAULT_GEMINI_MODEL,
    outfit: process.env.GEMINI_OUTFIT_MODEL?.trim() || DEFAULT_GEMINI_MODEL,
    stylist: process.env.GEMINI_STYLIST_MODEL?.trim() || DEFAULT_GEMINI_MODEL,
  };
}
