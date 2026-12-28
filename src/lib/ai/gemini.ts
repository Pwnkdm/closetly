import "server-only";
import {
  ApiError,
  BlockedReason,
  FinishReason,
  GoogleGenAI,
  type GenerateContentResponse,
} from "@google/genai";
import { isGeminiConfigured } from "@/lib/env";
import { AppError } from "@/lib/utils/api-error";

export const GEMINI_REQUEST_TIMEOUT_MS = 30_000;

let cachedClient: GoogleGenAI | null = null;

export function getGeminiClient(): GoogleGenAI {
  if (!isGeminiConfigured()) {
    throw new AppError(
      "AI styling is not configured yet. Add GEMINI_API_KEY to enable image analysis and recommendations.",
      503,
      "GEMINI_UNCONFIGURED"
    );
  }

  if (!cachedClient) {
    cachedClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY!,
      httpOptions: {
        timeout: GEMINI_REQUEST_TIMEOUT_MS,
      },
    });
  }

  return cachedClient;
}

const SAFETY_FINISH_REASONS = new Set<string>([
  FinishReason.SAFETY,
  FinishReason.RECITATION,
  FinishReason.BLOCKLIST,
  FinishReason.PROHIBITED_CONTENT,
  FinishReason.SPII,
  FinishReason.IMAGE_SAFETY,
  FinishReason.IMAGE_PROHIBITED_CONTENT,
  FinishReason.IMAGE_RECITATION,
]);

/**
 * Safely extracts and parses JSON from a Gemini GenerateContentResponse,
 * explicitly checking safety blocks, truncation, empty outputs, and malformed JSON.
 */
export function extractGeminiJson(
  response: GenerateContentResponse,
  context: string
): unknown {
  const blockReason = response.promptFeedback?.blockReason;
  if (blockReason && blockReason !== BlockedReason.BLOCKED_REASON_UNSPECIFIED) {
    console.warn(`[Gemini:${context}] Prompt blocked`, { blockReason });
    throw new AppError(
      "Your request could not be processed due to content safety filters. Please try rephrasing or using another photo.",
      422,
      "AI_SAFETY_BLOCKED"
    );
  }

  const candidate = response.candidates?.[0];
  const finishReason = candidate?.finishReason;

  if (finishReason && SAFETY_FINISH_REASONS.has(finishReason)) {
    console.warn(`[Gemini:${context}] Output blocked`, { finishReason });
    throw new AppError(
      "The AI response was blocked by safety filters. Please try a different image or prompt.",
      422,
      "AI_SAFETY_BLOCKED"
    );
  }

  if (finishReason === FinishReason.MAX_TOKENS) {
    console.warn(`[Gemini:${context}] Response truncated at max tokens`);
    throw new AppError(
      "The AI response was incomplete. Please try again with a shorter request.",
      502,
      "AI_TRUNCATED"
    );
  }

  const rawText = response.text?.trim();
  if (!rawText) {
    console.warn(`[Gemini:${context}] Empty response`, { finishReason });
    throw new AppError(
      "The AI service returned an empty response. Please try again.",
      502,
      "AI_EMPTY"
    );
  }

  try {
    return JSON.parse(rawText);
  } catch {
    console.warn(`[Gemini:${context}] Malformed JSON output`, {
      length: rawText.length,
    });
    throw new AppError(
      "The AI returned an unreadable response. Please try again.",
      502,
      "AI_PARSE_ERROR"
    );
  }
}

/**
 * Maps provider/network errors to safe, user-facing AppError instances
 * without leaking raw provider payloads or API credentials.
 */
export function mapGeminiError(error: unknown, context: string): AppError {
  if (error instanceof AppError) {
    return error;
  }

  if (error instanceof ApiError) {
    console.error(`[Gemini:${context}] API error`, { status: error.status });

    if (error.status === 401 || error.status === 403) {
      return new AppError(
        "AI service authentication failed. Verify GEMINI_API_KEY configuration on the server.",
        502,
        "AI_AUTH_ERROR"
      );
    }

    if (error.status === 404) {
      return new AppError(
        "The configured Gemini model is unavailable. Check GEMINI_VISION_MODEL, GEMINI_OUTFIT_MODEL, and GEMINI_STYLIST_MODEL.",
        502,
        "AI_MODEL_UNAVAILABLE"
      );
    }

    if (error.status === 429) {
      return new AppError(
        "AI service rate limit or quota reached. Please wait a moment and try again.",
        429,
        "AI_RATE_LIMITED"
      );
    }

    if (error.status >= 500) {
      return new AppError(
        "The AI service is temporarily unavailable. Please try again shortly.",
        503,
        "AI_PROVIDER_UNAVAILABLE"
      );
    }

    return new AppError(
      "The AI request could not be completed. Please try again.",
      502,
      "AI_REQUEST_FAILED"
    );
  }

  if (
    error instanceof Error &&
    (error.name === "AbortError" ||
      error.name === "TimeoutError" ||
      /timeout|aborted/i.test(error.message))
  ) {
    console.error(`[Gemini:${context}] Request timed out`);
    return new AppError(
      "The AI request timed out. Please try again.",
      504,
      "AI_TIMEOUT"
    );
  }

  console.error(`[Gemini:${context}] Unexpected error`, {
    name: error instanceof Error ? error.name : typeof error,
  });
  return new AppError(
    "Something went wrong while contacting the AI service. Please try again.",
    502,
    "AI_UNEXPECTED_ERROR"
  );
}
