import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { ServiceNotice } from "@/components/shared/service-notice";
import { WardrobeBrowser } from "@/features/wardrobe/components/wardrobe-browser";
import { listWardrobeItems } from "@/features/wardrobe/service";
import { requireUserOrRedirect } from "@/lib/supabase/auth";
import { isDatabaseConfigured, isOpenAiConfigured } from "@/lib/env";

export const metadata: Metadata = {
  title: "Digital Wardrobe",
};

export default async function WardrobePage() {
  if (!isDatabaseConfigured()) {
    return (
      <ServiceNotice
        title="Database URL not configured"
        description="Connect DATABASE_URL and run the initial schema migration to manage your digital wardrobe."
      />
    );
  }

  const user = await requireUserOrRedirect("/login");
  const items = await listWardrobeItems(user.id, { limit: 100 });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Collection"
        title="My Wardrobe"
        description="Organize every garment you own, filter by category or color, and keep laundry status up to date."
      />
      <WardrobeBrowser
        initialItems={items}
        openaiConfigured={isOpenAiConfigured()}
      />
    </div>
  );
}
