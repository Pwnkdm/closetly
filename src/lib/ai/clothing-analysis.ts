import "server-only";
import { UPLOAD_CONSTRAINTS } from "@/config/constants";
import { AppError } from "@/lib/utils/api-error";
import type { AiAnalysisResult } from "@/types";
import { extractGeminiJson, getGeminiClient, mapGeminiError } from "./gemini";
import { getGeminiModels } from "./models";
import { VISION_ANALYSIS_SYSTEM_PROMPT } from "./prompts";
import { AI_ANALYSIS_JSON_SCHEMA, aiAnalysisSchema } from "./schemas";

export interface ImagePayload {
  bytes: Buffer;
  mimeType: string;
}

const SUPPORTED_MIME_SET = new Set<string>(UPLOAD_CONSTRAINTS.acceptedMimeTypes);

export async function analyzeClothingImage(
  image: ImagePayload
): Promise<AiAnalysisResult> {
  if (!image.bytes || image.bytes.byteLength === 0) {
    throw new AppError("Image data is empty.", 400, "INVALID_IMAGE");
  }
  if (image.bytes.byteLength > UPLOAD_CONSTRAINTS.maxFileSizeBytes) {
    throw new AppError("Image must be smaller than 8 MB.", 400, "FILE_TOO_LARGE");
  }

  const normalizedMime = image.mimeType.toLowerCase().split(";")[0]?.trim() ?? "";
  if (!SUPPORTED_MIME_SET.has(normalizedMime)) {
    throw new AppError(
      "Unsupported image format for analysis. Use JPEG, PNG, WebP, or AVIF.",
      400,
      "INVALID_FILE_TYPE"
    );
  }

  const client = getGeminiClient();
  const { vision } = getGeminiModels();

  try {
    const response = await client.models.generateContent({
      model: vision,
      contents: [
        {
          role: "user",
          parts: [
            {
              text: "Identify the primary clothing item in this photo and return structured attributes.",
            },
            {
              inlineData: {
                mimeType: normalizedMime,
                data: image.bytes.toString("base64"),
              },
            },
          ],
        },
      ],
      config: {
        systemInstruction: VISION_ANALYSIS_SYSTEM_PROMPT,
        responseMimeType: "application/json",
        responseJsonSchema: AI_ANALYSIS_JSON_SCHEMA,
      },
    });

    const parsedJson = extractGeminiJson(response, "clothing-analysis");
    const validated = aiAnalysisSchema.safeParse(parsedJson);
    if (!validated.success) {
      console.warn("[Gemini:clothing-analysis] Schema mismatch", {
        issues: validated.error.issues.map((i) => i.path.join(".")),
      });
      throw new AppError(
        "AI returned an unexpected garment format. Please try again or edit manually.",
        502,
        "AI_SCHEMA_ERROR"
      );
    }

    return validated.data;
  } catch (error) {
    throw mapGeminiError(error, "clothing-analysis");
  }
}
