import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthForm } from "@/features/auth/components/auth-form";
import { isGoogleOauthEnabled, isSupabaseConfigured } from "@/lib/env";

export const metadata: Metadata = {
  title: "Reset password",
};

export default function ForgotPasswordPage() {
  return (
    <Suspense>
      <AuthForm
        mode="forgot"
        supabaseConfigured={isSupabaseConfigured()}
        googleOauthEnabled={isGoogleOauthEnabled()}
      />
    </Suspense>
  );
}
