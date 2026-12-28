import type { Metadata } from "next";
import { AppShell } from "@/components/layout/app-shell";
import { ServiceNotice } from "@/components/shared/service-notice";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { isSupabaseConfigured } from "@/lib/env";
import { requireUserOrRedirect } from "@/lib/supabase/auth";
import { ensureUserProfile } from "@/features/profile/service";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!isSupabaseConfigured()) {
    return (
      <div className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-6 px-4 py-12">
        <Logo href="/" />
        <ServiceNotice
          title="Environment configuration required"
          description="Connect Supabase (NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, DATABASE_URL) and Google Gemini (GEMINI_API_KEY) to use private wardrobe authentication, storage, and AI styling. See .env.example and README.md for setup steps."
        />
        <div className="flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/">Return to homepage</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/login">View sign-in page</Link>
          </Button>
        </div>
      </div>
    );
  }

  const user = await requireUserOrRedirect("/login");
  const account = await ensureUserProfile(user).catch(() => null);

  return (
    <AppShell
      userName={
        account?.profile.fullName ??
        (typeof user.user_metadata?.full_name === "string"
          ? user.user_metadata.full_name
          : null)
      }
      userEmail={user.email ?? ""}
    >
      {children}
    </AppShell>
  );
}
