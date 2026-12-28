import type { Metadata } from "next";
import { requireUserOrRedirect } from "@/lib/supabase/auth";
import { checkDatabaseConnectivity } from "@/lib/db";
import { ensureUserProfile } from "@/features/profile/service";
import { listWardrobeItems } from "@/features/wardrobe/service";
import {
  getTodayRecommendation,
  listOutfits,
} from "@/features/outfit-engine/service";
import { fetchCurrentWeather } from "@/lib/weather/open-meteo";
import { isDatabaseConfigured, isGeminiConfigured } from "@/lib/env";
import { formatDisplayDate, getGreeting, getTodayInTimezone } from "@/lib/utils";
import { WARDROBE_CATEGORIES } from "@/config/constants";
import { DashboardOotd } from "@/features/outfit-engine/components/dashboard-ootd";
import { ServiceNotice } from "@/components/shared/service-notice";

export const metadata: Metadata = {
  title: "Today's OOTD",
};

export default async function DashboardPage() {
  if (!isDatabaseConfigured()) {
    return (
      <ServiceNotice
        title="Database URL not configured"
        description="Set DATABASE_URL in your environment and run the Supabase SQL migration to load your personalized dashboard."
      />
    );
  }

  const connectivity = await checkDatabaseConnectivity();
  if (!connectivity.ok) {
    return (
      <ServiceNotice
        title={
          connectivity.code === "DB_AUTH_FAILED"
            ? "Database authentication failed"
            : "Database connection unavailable"
        }
        description={connectivity.message}
      />
    );
  }

  if (!connectivity.hasProfilesTable) {
    return (
      <ServiceNotice
        title="Database migration required"
        description="Connected to PostgreSQL successfully, but the public schema tables have not been created yet. Run supabase/migrations/0001_initial_schema.sql in your Supabase SQL Editor, then refresh this page."
      />
    );
  }

  const user = await requireUserOrRedirect("/login");
  const account = await ensureUserProfile(user);
  const timezone = account?.profile.timezone ?? "UTC";
  const todayIso = getTodayInTimezone(timezone);

  const [wardrobe, dailyOutfit, recentOutfits, weather] = await Promise.all([
    listWardrobeItems(user.id, { limit: 100 }),
    getTodayRecommendation(user.id, timezone),
    listOutfits(user.id, { limit: 4 }),
    account?.profile.locationCity
      ? fetchCurrentWeather({
          latitude: account.profile.latitude,
          longitude: account.profile.longitude,
          city: account.profile.locationCity,
          country: account.profile.locationCountry,
          unit: account.preferences.weatherUnit,
        })
      : Promise.resolve(null),
  ]);

  const categoryCounts: Record<string, number> = {};
  for (const cat of WARDROBE_CATEGORIES) {
    categoryCounts[cat] = wardrobe.filter((w) => w.category === cat).length;
  }

  const availableCount = wardrobe.filter((w) => w.status === "available").length;
  const userName =
    account?.profile.fullName?.split(" ")[0] ||
    user.email?.split("@")[0] ||
    "there";

  return (
    <DashboardOotd
      greeting={getGreeting()}
      userName={userName}
      displayDate={formatDisplayDate(todayIso, timezone)}
      weather={weather}
      initialDailyOutfit={dailyOutfit}
      recentOutfits={recentOutfits}
      recentItems={wardrobe.slice(0, 4)}
      categoryCounts={categoryCounts}
      availableCount={availableCount}
      geminiConfigured={isGeminiConfigured()}
    />
  );
}
