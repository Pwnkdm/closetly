import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/supabase/auth";
import { downloadOwnedImage } from "@/lib/supabase/storage";
import {
  getWardrobeItemById,
  updateWardrobeItem,
} from "@/features/wardrobe/service";
import { analyzeClothingImage } from "@/features/ai-vision/service";
import { consumeAiQuota, enforceRateLimit } from "@/lib/utils/rate-limit";
import { AppError, handleApiError } from "@/lib/utils/api-error";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ itemId: string }> }
) {
  try {
    const user = await requireApiUser();
    enforceRateLimit(`vision:${user.id}`, 10, 60_000);
    await consumeAiQuota(user.id, "vision");

    const { itemId } = await params;
    const item = await getWardrobeItemById(user.id, itemId);

    const image = await downloadOwnedImage(item.imagePath, user.id);
    if (!image) {
      throw new AppError(
        "Could not load the private garment image for analysis.",
        500,
        "IMAGE_LOAD_FAILED"
      );
    }

    const analysis = await analyzeClothingImage(image);

    const updated = await updateWardrobeItem(user.id, item.id, {
      name: analysis.name,
      category: analysis.category,
      subcategory: analysis.subcategory,
      primaryColor: analysis.primaryColor,
      secondaryColors: analysis.secondaryColors,
      pattern: analysis.pattern,
      style: analysis.style,
      seasons: analysis.seasons,
      clothingType: analysis.clothingType,
      material: analysis.material,
      aiAnalyzed: true,
      aiConfidence: analysis.confidence,
      aiNotes: `Observed: ${analysis.visualObservations} Styling note: ${analysis.stylingSuggestion}`,
    });

    return NextResponse.json({ item: updated, analysis });
  } catch (error) {
    return handleApiError(error);
  }
}
