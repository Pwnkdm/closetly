import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/supabase/auth";
import { ensureUserProfile } from "@/features/profile/service";
import { listWardrobeItems } from "@/features/wardrobe/service";
import { generateOutfitRecommendation } from "@/features/outfit-engine/service";
import { fetchCurrentWeather } from "@/lib/weather/open-meteo";
import { generateOutfitRequestSchema } from "@/lib/validations";
import { consumeAiQuota, enforceRateLimit } from "@/lib/utils/rate-limit";
import { handleApiError } from "@/lib/utils/api-error";

export async function POST(request: Request) {
  try {
    const user = await requireApiUser();
    enforceRateLimit(`outfit:${user.id}`, 8, 60_000);
    await consumeAiQuota(user.id, "outfit");

    const body = generateOutfitRequestSchema.parse(await request.json());
    const account = await ensureUserProfile(user);
    const wardrobe = await listWardrobeItems(user.id, {
      status: "available",
      limit: 100,
    });

    const weather = account?.profile.locationCity
      ? await fetchCurrentWeather({
          latitude: account.profile.latitude,
          longitude: account.profile.longitude,
          city: account.profile.locationCity,
          country: account.profile.locationCountry,
          unit: account.preferences.weatherUnit,
        })
      : null;

    const outfit = await generateOutfitRecommendation({
      userId: user.id,
      wardrobe,
      preferences: account?.preferences ?? null,
      weather,
      occasion: body.occasion,
      customRequest: body.customRequest,
      anchorItemIds: body.anchorItemIds,
      saveDaily: body.saveDaily,
      timezone: account?.profile.timezone ?? "UTC",
      excludeOutfitId: body.excludeOutfitId,
    });

    return NextResponse.json({ outfit, weather }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
