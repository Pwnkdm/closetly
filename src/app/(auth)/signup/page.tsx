import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthForm } from "@/features/auth/components/auth-form";
import { isGoogleOauthEnabled, isSupabaseConfigured } from "@/lib/env";

export const metadata: Metadata = {
  title: "Create account",
};

export default function SignupPage() {
  return (
    <Suspense>
      <AuthForm
        mode="signup"
        supabaseConfigured={isSupabaseConfigured()}
        googleOauthEnabled={isGoogleOauthEnabled()}
      />
    </Suspense>
  );
}
