import "server-only";
import { getOpenAiClient } from "@/lib/openai/client";
import {
  AI_ANALYSIS_JSON_SCHEMA,
  VISION_ANALYSIS_SYSTEM_PROMPT,
} from "@/lib/openai/prompts";
import { getAiModels } from "@/lib/env";
import { aiAnalysisSchema } from "@/lib/validations";
import { AppError } from "@/lib/utils/api-error";
import type { AiAnalysisResult } from "@/types";

export async function analyzeGarmentImage(
  imageUrl: string
): Promise<AiAnalysisResult> {
  const client = getOpenAiClient();
  const { vision } = getAiModels();

  const response = await client.responses.create({
    model: vision,
    instructions: VISION_ANALYSIS_SYSTEM_PROMPT,
    input: [
      {
        role: "user",
        content: [
          {
            type: "input_text",
            text: "Identify the primary clothing item in this photo and return structured attributes.",
          },
          {
            type: "input_image",
            image_url: imageUrl,
            detail: "auto",
          },
        ],
      },
    ],
    text: {
      format: {
        type: "json_schema",
        name: "wardrobe_item_analysis",
        strict: true,
        schema: AI_ANALYSIS_JSON_SCHEMA,
      },
    },
  });

  const rawText = response.output_text?.trim();
  if (!rawText) {
    throw new AppError("AI did not return a valid analysis.", 502, "AI_EMPTY");
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawText);
  } catch {
    throw new AppError("AI response could not be parsed.", 502, "AI_PARSE_ERROR");
  }

  const validated = aiAnalysisSchema.safeParse(parsedJson);
  if (!validated.success) {
    throw new AppError(
      "AI returned an unexpected garment format. Please try again or edit manually.",
      502,
      "AI_SCHEMA_ERROR"
    );
  }

  return validated.data;
}
