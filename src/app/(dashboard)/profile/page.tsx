import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { ServiceNotice } from "@/components/shared/service-notice";
import { ProfileSettingsClient } from "@/features/profile/components/profile-settings-client";
import { ensureUserProfile } from "@/features/profile/service";
import { requireUserOrRedirect } from "@/lib/supabase/auth";
import { isDatabaseConfigured } from "@/lib/env";

export const metadata: Metadata = {
  title: "Profile & Preferences",
};

export default async function ProfilePage() {
  if (!isDatabaseConfigured()) {
    return (
      <ServiceNotice
        title="Database URL not configured"
        description="Connect DATABASE_URL to update your personal style profile."
      />
    );
  }

  const user = await requireUserOrRedirect("/login");
  const account = await ensureUserProfile(user);

  if (!account) {
    return (
      <ServiceNotice
        title="Profile unavailable"
        description="Could not load your profile record. Confirm the database schema migration has been applied."
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Personalization"
        title="Style Profile"
        description="Guide your daily recommendations and AI stylist with your preferred palette, occasions, and location."
      />
      <ProfileSettingsClient
        profile={account.profile}
        preferences={account.preferences}
        section="profile"
      />
    </div>
  );
}
