import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { requireApiUser } from "@/lib/supabase/auth";
import { ensureUserProfile } from "@/features/profile/service";
import { getDb } from "@/lib/db";
import { profiles, userPreferences } from "@/lib/db/schema";
import { geocodeLocation } from "@/lib/weather/open-meteo";
import { profileUpdateSchema } from "@/lib/validations";
import { handleApiError } from "@/lib/utils/api-error";

export async function GET() {
  try {
    const user = await requireApiUser();
    const data = await ensureUserProfile(user);
    return NextResponse.json(data);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await requireApiUser();
    await ensureUserProfile(user);
    const body = profileUpdateSchema.parse(await request.json());
    const db = getDb();

    let latitude: number | undefined;
    let longitude: number | undefined;
    if (body.locationCity !== undefined) {
      if (body.locationCity) {
        const geo = await geocodeLocation(
          body.locationCity,
          body.locationCountry
        );
        if (geo) {
          latitude = geo.latitude;
          longitude = geo.longitude;
        }
      }
    }

    const profileUpdates: Partial<typeof profiles.$inferInsert> = {
      updatedAt: new Date(),
    };
    if (body.fullName !== undefined) profileUpdates.fullName = body.fullName;
    if (body.locationCity !== undefined)
      profileUpdates.locationCity = body.locationCity;
    if (body.locationCountry !== undefined)
      profileUpdates.locationCountry = body.locationCountry;
    if (body.timezone !== undefined) profileUpdates.timezone = body.timezone;
    if (latitude !== undefined && longitude !== undefined) {
      profileUpdates.latitude = latitude;
      profileUpdates.longitude = longitude;
    }

    await db
      .update(profiles)
      .set(profileUpdates)
      .where(eq(profiles.id, user.id));

    const prefUpdates: Partial<typeof userPreferences.$inferInsert> = {
      updatedAt: new Date(),
    };
    if (body.preferredStyles !== undefined)
      prefUpdates.preferredStyles = body.preferredStyles;
    if (body.favoriteColors !== undefined)
      prefUpdates.favoriteColors = body.favoriteColors;
    if (body.preferredOccasions !== undefined)
      prefUpdates.preferredOccasions = body.preferredOccasions;
    if (body.fitPreference !== undefined)
      prefUpdates.fitPreference = body.fitPreference;
    if (body.weatherUnit !== undefined)
      prefUpdates.weatherUnit = body.weatherUnit;
    if (body.emailNotifications !== undefined)
      prefUpdates.emailNotifications = body.emailNotifications;
    if (body.dailyDigestEnabled !== undefined)
      prefUpdates.dailyDigestEnabled = body.dailyDigestEnabled;

    await db
      .update(userPreferences)
      .set(prefUpdates)
      .where(eq(userPreferences.userId, user.id));

    const updated = await ensureUserProfile(user);
    return NextResponse.json(updated);
  } catch (error) {
    return handleApiError(error);
  }
}
