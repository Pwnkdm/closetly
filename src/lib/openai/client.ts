import "server-only";
import OpenAI from "openai";
import { isOpenAiConfigured } from "@/lib/env";
import { AppError } from "@/lib/utils/api-error";

let cachedClient: OpenAI | null = null;

export function getOpenAiClient(): OpenAI {
  if (!isOpenAiConfigured()) {
    throw new AppError(
      "AI styling is not configured yet. Add OPENAI_API_KEY to enable image analysis and recommendations.",
      503,
      "OPENAI_UNCONFIGURED"
    );
  }
  if (!cachedClient) {
    cachedClient = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }
  return cachedClient;
}
