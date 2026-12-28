import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { ApiError, BlockedReason, FinishReason } from "@google/genai";
import type { GenerateContentResponse } from "@google/genai";

vi.mock("server-only", () => ({}));

import { extractGeminiJson, mapGeminiError } from "@/lib/ai/gemini";
import { getGeminiModels } from "@/lib/ai/models";

describe("Gemini service utilities", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env = { ...originalEnv };
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    process.env = originalEnv;
    vi.restoreAllMocks();
  });

  it("reads configurable Gemini model environment variables with defaults", () => {
    delete process.env.GEMINI_VISION_MODEL;
    delete process.env.GEMINI_OUTFIT_MODEL;
    delete process.env.GEMINI_STYLIST_MODEL;

    expect(getGeminiModels()).toEqual({
      vision: "gemini-3.5-flash-lite",
      outfit: "gemini-3.5-flash-lite",
      stylist: "gemini-3.5-flash-lite",
    });

    process.env.GEMINI_VISION_MODEL = "gemini-3.8-flash";
    process.env.GEMINI_OUTFIT_MODEL = "gemini-3.5-flash-lite";
    process.env.GEMINI_STYLIST_MODEL = "gemini-3.8-flash";

    expect(getGeminiModels()).toEqual({
      vision: "gemini-3.8-flash",
      outfit: "gemini-3.5-flash-lite",
      stylist: "gemini-3.8-flash",
    });
  });

  it("parses valid JSON responses cleanly", () => {
    const mockResponse = {
      text: '{"message":"Try the olive trousers.","suggestedOutfit":null}',
      candidates: [{ finishReason: FinishReason.STOP }],
    } as unknown as GenerateContentResponse;

    expect(extractGeminiJson(mockResponse, "test")).toEqual({
      message: "Try the olive trousers.",
      suggestedOutfit: null,
    });
  });

  it("throws AI_EMPTY on blank responses", () => {
    const mockResponse = {
      text: "   ",
      candidates: [{ finishReason: FinishReason.STOP }],
    } as unknown as GenerateContentResponse;

    expect(() => extractGeminiJson(mockResponse, "test")).toThrowError(
      /empty response/i
    );
  });

  it("throws AI_PARSE_ERROR on malformed JSON responses", () => {
    const mockResponse = {
      text: "{not valid json",
      candidates: [{ finishReason: FinishReason.STOP }],
    } as unknown as GenerateContentResponse;

    expect(() => extractGeminiJson(mockResponse, "test")).toThrowError(
      /unreadable response/i
    );
  });

  it("throws AI_SAFETY_BLOCKED when prompt or output is blocked", () => {
    const promptBlocked = {
      promptFeedback: { blockReason: BlockedReason.SAFETY },
    } as unknown as GenerateContentResponse;
    expect(() => extractGeminiJson(promptBlocked, "test")).toThrowError(
      /safety filters/i
    );

    const outputBlocked = {
      text: "",
      candidates: [{ finishReason: FinishReason.SAFETY }],
    } as unknown as GenerateContentResponse;
    expect(() => extractGeminiJson(outputBlocked, "test")).toThrowError(
      /safety filters/i
    );
  });

  it("throws AI_TRUNCATED when output stops at MAX_TOKENS", () => {
    const truncated = {
      text: '{"title":"Incomp',
      candidates: [{ finishReason: FinishReason.MAX_TOKENS }],
    } as unknown as GenerateContentResponse;

    expect(() => extractGeminiJson(truncated, "test")).toThrowError(
      /incomplete/i
    );
  });

  it("maps Gemini ApiError status codes to safe user-facing AppErrors", () => {
    const quota = mapGeminiError(
      new ApiError({ message: "Quota exceeded secret detail", status: 429 }),
      "test"
    );
    expect(quota.statusCode).toBe(429);
    expect(quota.code).toBe("AI_RATE_LIMITED");
    expect(quota.message).not.toContain("secret detail");

    const modelMissing = mapGeminiError(
      new ApiError({ message: "Model not found", status: 404 }),
      "test"
    );
    expect(modelMissing.statusCode).toBe(502);
    expect(modelMissing.code).toBe("AI_MODEL_UNAVAILABLE");

    const authFailed = mapGeminiError(
      new ApiError({ message: "API key invalid", status: 403 }),
      "test"
    );
    expect(authFailed.code).toBe("AI_AUTH_ERROR");

    const unavailable = mapGeminiError(
      new ApiError({ message: "Overloaded", status: 503 }),
      "test"
    );
    expect(unavailable.statusCode).toBe(503);
    expect(unavailable.code).toBe("AI_PROVIDER_UNAVAILABLE");
  });

  it("maps timeout errors cleanly", () => {
    const err = new Error("Request aborted due to timeout");
    err.name = "AbortError";
    const mapped = mapGeminiError(err, "test");
    expect(mapped.statusCode).toBe(504);
    expect(mapped.code).toBe("AI_TIMEOUT");
  });
});
