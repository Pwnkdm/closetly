import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { ServiceNotice } from "@/components/shared/service-notice";
import { OutfitsManager } from "@/features/outfit-engine/components/outfits-manager";
import { listOutfits } from "@/features/outfit-engine/service";
import { listWardrobeItems } from "@/features/wardrobe/service";
import { requireUserOrRedirect } from "@/lib/supabase/auth";
import { isDatabaseConfigured, isOpenAiConfigured } from "@/lib/env";

export const metadata: Metadata = {
  title: "Outfits",
};

export default async function OutfitsPage() {
  if (!isDatabaseConfigured()) {
    return (
      <ServiceNotice
        title="Database URL not configured"
        description="Connect DATABASE_URL to view and generate outfits."
      />
    );
  }

  const user = await requireUserOrRedirect("/login");
  const [outfits, availableItems] = await Promise.all([
    listOutfits(user.id, { limit: 40 }),
    listWardrobeItems(user.id, { status: "available", limit: 100 }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Combinations"
        title="Outfits"
        description="Generate outfits for any occasion using exclusively the clothes available in your wardrobe."
      />
      <OutfitsManager
        initialOutfits={outfits}
        openaiConfigured={isOpenAiConfigured()}
        availableCount={availableItems.length}
      />
    </div>
  );
}
