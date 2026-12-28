import "server-only";
import type { z } from "zod";
import { AppError } from "@/lib/utils/api-error";
import { extractGeminiJson, getGeminiClient, mapGeminiError } from "./gemini";
import { getGeminiModels } from "./models";
import { OUTFIT_ENGINE_SYSTEM_PROMPT } from "./prompts";
import { AI_OUTFIT_JSON_SCHEMA, aiOutfitSuggestionSchema } from "./schemas";

export type AiOutfitSuggestion = z.infer<typeof aiOutfitSuggestionSchema>;

export interface OutfitGenerationPromptInput {
  occasion: string;
  customRequest: string | null;
  anchorItemIds: string[];
  avoidRepeatingOutfitId: string | null;
  weather: string;
  preferences: {
    styles: string[];
    favoriteColors: string[];
    fit: string | null;
  } | null;
  availableItems: Array<{
    wardrobeItemId: string;
    name: string;
    category: string;
    subcategory: string;
    primaryColor: string;
    secondaryColors: string[];
    style: string | null;
    pattern: string | null;
    material: string | null;
    seasons: string[];
    lastWornAt: string | null;
  }>;
}

export async function generateOutfitWithGemini(
  payload: OutfitGenerationPromptInput
): Promise<AiOutfitSuggestion> {
  const client = getGeminiClient();
  const { outfit } = getGeminiModels();

  try {
    const response = await client.models.generateContent({
      model: outfit,
      contents: [
        {
          role: "user",
          parts: [{ text: JSON.stringify(payload) }],
        },
      ],
      config: {
        systemInstruction: OUTFIT_ENGINE_SYSTEM_PROMPT,
        responseMimeType: "application/json",
        responseJsonSchema: AI_OUTFIT_JSON_SCHEMA,
      },
    });

    const parsedJson = extractGeminiJson(response, "outfit-generator");
    const validated = aiOutfitSuggestionSchema.safeParse(parsedJson);
    if (!validated.success) {
      console.warn("[Gemini:outfit-generator] Schema mismatch", {
        issues: validated.error.issues.map((i) => i.path.join(".")),
      });
      throw new AppError(
        "AI returned an invalid outfit structure. Please try again.",
        502,
        "AI_SCHEMA_ERROR"
      );
    }

    return validated.data;
  } catch (error) {
    throw mapGeminiError(error, "outfit-generator");
  }
}
