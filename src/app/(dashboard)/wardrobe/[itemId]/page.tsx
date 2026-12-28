import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireUserOrRedirect } from "@/lib/supabase/auth";
import { getWardrobeItemById } from "@/features/wardrobe/service";
import { isGeminiConfigured } from "@/lib/env";
import { ItemDetailEditor } from "@/features/wardrobe/components/item-detail-editor";

export const metadata: Metadata = {
  title: "Wardrobe Piece",
};

export default async function WardrobeItemDetailPage({
  params,
}: {
  params: Promise<{ itemId: string }>;
}) {
  const user = await requireUserOrRedirect("/login");
  const { itemId } = await params;

  const item = await getWardrobeItemById(user.id, itemId).catch(() => null);
  if (!item) {
    notFound();
  }

  return (
    <ItemDetailEditor
      initialItem={item}
      geminiConfigured={isGeminiConfigured()}
    />
  );
}
