import "server-only";
import type { z } from "zod";
import { AppError } from "@/lib/utils/api-error";
import { extractGeminiJson, getGeminiClient, mapGeminiError } from "./gemini";
import { getGeminiModels } from "./models";
import { STYLIST_CHAT_SYSTEM_PROMPT } from "./prompts";
import { AI_STYLIST_CHAT_JSON_SCHEMA, aiStylistReplySchema } from "./schemas";

export type AiStylistReply = z.infer<typeof aiStylistReplySchema>;

export interface StylistHistoryTurn {
  role: "user" | "assistant";
  content: string;
}

export interface StylistContextPayload {
  weather: string | null;
  preferences: {
    styles: string[];
    colors: string[];
    fit: string | null;
  } | null;
  providedWardrobeContext: Array<{
    wardrobeItemId: string;
    name: string;
    category: string;
    subcategory: string;
    primaryColor: string;
    style: string | null;
    seasons: string[];
    status: string;
  }>;
}

export async function generateStylistReplyWithGemini(params: {
  history: StylistHistoryTurn[];
  context: StylistContextPayload;
}): Promise<AiStylistReply> {
  const client = getGeminiClient();
  const { stylist } = getGeminiModels();

  const contents = params.history.map((turn) => ({
    role: turn.role === "assistant" ? ("model" as const) : ("user" as const),
    parts: [{ text: turn.content }],
  }));

  try {
    const response = await client.models.generateContent({
      model: stylist,
      contents,
      config: {
        systemInstruction: `${STYLIST_CHAT_SYSTEM_PROMPT}\n\nUSER CONTEXT:\n${JSON.stringify(params.context)}`,
        responseMimeType: "application/json",
        responseJsonSchema: AI_STYLIST_CHAT_JSON_SCHEMA,
      },
    });

    const parsedJson = extractGeminiJson(response, "stylist");
    const validated = aiStylistReplySchema.safeParse(parsedJson);
    if (!validated.success) {
      console.warn("[Gemini:stylist] Schema mismatch", {
        issues: validated.error.issues.map((i) => i.path.join(".")),
      });
      throw new AppError(
        "AI stylist returned an invalid response. Please try again.",
        502,
        "AI_SCHEMA_ERROR"
      );
    }

    return validated.data;
  } catch (error) {
    throw mapGeminiError(error, "stylist");
  }
}
