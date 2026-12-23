import type { Metadata } from "next";
import { OnboardingWizard } from "@/features/auth/components/onboarding-wizard";
import { requireUserOrRedirect } from "@/lib/supabase/auth";

export const metadata: Metadata = {
  title: "Welcome to Closetly",
  robots: { index: false, follow: false },
};

export default async function OnboardingPage() {
  const user = await requireUserOrRedirect("/login");
  const initialName =
    typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name
      : "";

  return <OnboardingWizard initialName={initialName} />;
}
