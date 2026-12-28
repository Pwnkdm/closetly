import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthForm } from "@/features/auth/components/auth-form";
import { isGoogleOauthEnabled, isSupabaseConfigured } from "@/lib/env";

export const metadata: Metadata = {
  title: "Create account",
};

export default function SignupPage() {
  const skipEmailVerification =
    process.env.NODE_ENV !== "production" &&
    process.env.SKIP_EMAIL_VERIFICATION === "true";

  return (
    <Suspense>
      <AuthForm
        mode="signup"
        supabaseConfigured={isSupabaseConfigured()}
        googleOauthEnabled={isGoogleOauthEnabled()}
        skipEmailVerification={skipEmailVerification}
      />
    </Suspense>
  );
}
