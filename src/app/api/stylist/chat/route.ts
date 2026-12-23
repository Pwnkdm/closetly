import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/supabase/auth";
import { ensureUserProfile } from "@/features/profile/service";
import { listWardrobeItems } from "@/features/wardrobe/service";
import { sendStylistMessage } from "@/features/ai-stylist/service";
import { fetchCurrentWeather } from "@/lib/weather/open-meteo";
import { stylistChatSchema } from "@/lib/validations";
import { consumeAiQuota, enforceRateLimit } from "@/lib/utils/rate-limit";
import { handleApiError } from "@/lib/utils/api-error";

export async function POST(request: Request) {
  try {
    const user = await requireApiUser();
    enforceRateLimit(`chat:${user.id}`, 15, 60_000);
    await consumeAiQuota(user.id, "chat");

    const body = stylistChatSchema.parse(await request.json());
    const account = await ensureUserProfile(user);
    const wardrobe = await listWardrobeItems(user.id, { limit: 100 });

    const weather = account?.profile.locationCity
      ? await fetchCurrentWeather({
          latitude: account.profile.latitude,
          longitude: account.profile.longitude,
          city: account.profile.locationCity,
          country: account.profile.locationCountry,
          unit: account.preferences.weatherUnit,
        })
      : null;

    const result = await sendStylistMessage({
      userId: user.id,
      conversationId: body.conversationId,
      message: body.message,
      wardrobe,
      preferences: account?.preferences ?? null,
      weather,
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
