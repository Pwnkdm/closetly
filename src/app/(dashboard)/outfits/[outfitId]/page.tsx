import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireUserOrRedirect } from "@/lib/supabase/auth";
import { ensureUserProfile } from "@/features/profile/service";
import { getOutfitById } from "@/features/outfit-engine/service";
import { listWardrobeItems } from "@/features/wardrobe/service";
import { getTodayInTimezone } from "@/lib/utils";
import { OutfitDetailEditor } from "@/features/outfit-engine/components/outfit-detail-editor";

export const metadata: Metadata = {
  title: "Outfit Details",
};

export default async function OutfitDetailPage({
  params,
}: {
  params: Promise<{ outfitId: string }>;
}) {
  const user = await requireUserOrRedirect("/login");
  const { outfitId } = await params;

  const [outfit, availableWardrobe, account] = await Promise.all([
    getOutfitById(user.id, outfitId).catch(() => null),
    listWardrobeItems(user.id, { status: "available", limit: 100 }),
    ensureUserProfile(user),
  ]);

  if (!outfit) {
    notFound();
  }

  return (
    <OutfitDetailEditor
      initialOutfit={outfit}
      availableWardrobe={availableWardrobe}
      todayDate={getTodayInTimezone(account?.profile.timezone ?? "UTC")}
    />
  );
}
