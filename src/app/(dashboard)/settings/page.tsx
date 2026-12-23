import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { ServiceNotice } from "@/components/shared/service-notice";
import { ProfileSettingsClient } from "@/features/profile/components/profile-settings-client";
import { ensureUserProfile } from "@/features/profile/service";
import { requireUserOrRedirect } from "@/lib/supabase/auth";
import { isDatabaseConfigured } from "@/lib/env";

export const metadata: Metadata = {
  title: "Account Settings",
};

export default async function SettingsPage() {
  if (!isDatabaseConfigured()) {
    return (
      <ServiceNotice
        title="Database URL not configured"
        description="Connect DATABASE_URL to manage account settings, data export, and account deletion."
      />
    );
  }

  const user = await requireUserOrRedirect("/login");
  const account = await ensureUserProfile(user);

  if (!account) {
    return (
      <ServiceNotice
        title="Settings unavailable"
        description="Could not load your account settings. Confirm the database schema migration has been applied."
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Account"
        title="Settings & Privacy"
        description="Manage units, notifications, data exports, and account removal."
      />
      <ProfileSettingsClient
        profile={account.profile}
        preferences={account.preferences}
        section="settings"
      />
    </div>
  );
}
