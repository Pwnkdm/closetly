import { createServerClient } from "@supabase/ssr";
import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured } from "@/lib/env";

const VALID_OTP_TYPES = new Set<EmailOtpType>([
  "signup",
  "invite",
  "magiclink",
  "recovery",
  "email_change",
  "email",
]);

function sanitizeNextPath(next: string | null): string {
  if (!next || !next.startsWith("/") || next.startsWith("//")) {
    return "/dashboard";
  }
  return next;
}

function redirectWithError(origin: string, reason: string) {
  return NextResponse.redirect(
    `${origin}/login?error=auth_callback&reason=${encodeURIComponent(reason)}`
  );
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const typeParam = searchParams.get("type") as EmailOtpType | null;
  const providerError = searchParams.get("error_description") || searchParams.get("error");
  const next = sanitizeNextPath(searchParams.get("next"));

  if (!isSupabaseConfigured()) {
    return redirectWithError(origin, "unconfigured");
  }

  if (providerError) {
    console.error("[Auth callback] Supabase returned error:", {
      error: searchParams.get("error"),
      errorCode: searchParams.get("error_code"),
    });
    return redirectWithError(origin, "provider_error");
  }

  // Create the redirect response up front so Supabase SSR writes session cookies directly onto it.
  const successResponse = NextResponse.redirect(`${origin}${next}`);

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            successResponse.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  // Flow 1: PKCE code exchange (emailRedirectTo / OAuth)
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      console.error("[Auth callback] PKCE code exchange failed:", {
        message: error.message,
        code: error.code,
      });
      const reason = /code verifier|pkce/i.test(error.message)
        ? "pkce_verifier_missing"
        : "exchange_failed";
      return redirectWithError(origin, reason);
    }
    return successResponse;
  }

  // Flow 2: Token hash OTP verification (default Supabase email templates)
  if (tokenHash && typeParam && VALID_OTP_TYPES.has(typeParam)) {
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: typeParam,
    });
    if (error) {
      console.error("[Auth callback] OTP verification failed:", {
        type: typeParam,
        message: error.message,
        code: error.code,
      });
      return redirectWithError(origin, "otp_failed");
    }
    return successResponse;
  }

  console.error("[Auth callback] Missing code or token_hash parameters", {
    hasCode: Boolean(code),
    hasTokenHash: Boolean(tokenHash),
    type: typeParam,
  });
  return redirectWithError(origin, "missing_params");
}
