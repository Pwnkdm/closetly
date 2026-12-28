import type { ServiceAvailability } from "@/types";

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  );
}

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

export function isGeminiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY);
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
    geminiConfigured: isGeminiConfigured(),
    resendConfigured: isResendConfigured(),
    googleOauthEnabled: isGoogleOauthEnabled(),
  };
}

export function getAiDailyLimits() {
  return {
    vision: Number(process.env.AI_DAILY_VISION_LIMIT) || 30,
    outfit: Number(process.env.AI_DAILY_OUTFIT_LIMIT) || 25,
    chat: Number(process.env.AI_DAILY_CHAT_LIMIT) || 60,
  };
}
