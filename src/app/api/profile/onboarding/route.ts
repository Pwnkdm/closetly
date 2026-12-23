import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { requireApiUser } from "@/lib/supabase/auth";
import { ensureUserProfile } from "@/features/profile/service";
import { getDb } from "@/lib/db";
import { profiles, userPreferences } from "@/lib/db/schema";
import { geocodeLocation } from "@/lib/weather/open-meteo";
import { sendWelcomeEmail } from "@/lib/email/resend";
import { onboardingSchema } from "@/lib/validations";
import { handleApiError } from "@/lib/utils/api-error";

export async function POST(request: Request) {
  try {
    const user = await requireApiUser();
    await ensureUserProfile(user);
    const body = onboardingSchema.parse(await request.json());
    const db = getDb();

    let latitude: number | null = null;
    let longitude: number | null = null;
    if (body.locationCity) {
      const geo = await geocodeLocation(body.locationCity, body.locationCountry);
      if (geo) {
        latitude = geo.latitude;
        longitude = geo.longitude;
      }
    }

    await db
      .update(profiles)
      .set({
        fullName: body.fullName,
        locationCity: body.locationCity ?? null,
        locationCountry: body.locationCountry ?? null,
        latitude,
        longitude,
        timezone: body.timezone,
        onboardingCompleted: true,
        updatedAt: new Date(),
      })
      .where(eq(profiles.id, user.id));

    await db
      .update(userPreferences)
      .set({
        preferredStyles: body.preferredStyles,
        favoriteColors: body.favoriteColors,
        preferredOccasions: body.preferredOccasions,
        fitPreference: body.fitPreference ?? null,
        updatedAt: new Date(),
      })
      .where(eq(userPreferences.userId, user.id));

    if (user.email) {
      void sendWelcomeEmail({ to: user.email, name: body.fullName });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
