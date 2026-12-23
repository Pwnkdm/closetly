import type { ServiceAvailability } from "@/types";

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

export function isOpenAiConfigured(): boolean {
  return Boolean(process.env.OPENAI_API_KEY);
}

export function isResendConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY);
}

export function isGoogleOauthEnabled(): boolean {
  return (
    isSupabaseConfigured() &&
    process.env.NEXT_PUBLIC_GOOGLE_OAUTH_ENABLED === "true"
  );
}

export function getServiceAvailability(): ServiceAvailability {
  return {
    supabaseConfigured: isSupabaseConfigured(),
    databaseConfigured: isDatabaseConfigured(),
    openaiConfigured: isOpenAiConfigured(),
    resendConfigured: isResendConfigured(),
    googleOauthEnabled: isGoogleOauthEnabled(),
  };
}

export function getAiModels() {
  return {
    vision: process.env.OPENAI_VISION_MODEL || "gpt-4o-mini",
    stylist: process.env.OPENAI_STYLIST_MODEL || "gpt-4o-mini",
  };
}

export function getAiDailyLimits() {
  return {
    vision: Number(process.env.AI_DAILY_VISION_LIMIT) || 30,
    outfit: Number(process.env.AI_DAILY_OUTFIT_LIMIT) || 25,
    chat: Number(process.env.AI_DAILY_CHAT_LIMIT) || 60,
  };
}
