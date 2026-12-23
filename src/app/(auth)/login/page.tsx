import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthForm } from "@/features/auth/components/auth-form";
import { isGoogleOauthEnabled, isSupabaseConfigured } from "@/lib/env";

export const metadata: Metadata = {
  title: "Sign in",
};

export default function LoginPage() {
  return (
    <Suspense>
      <AuthForm
        mode="login"
        supabaseConfigured={isSupabaseConfigured()}
        googleOauthEnabled={isGoogleOauthEnabled()}
      />
    </Suspense>
  );
}
