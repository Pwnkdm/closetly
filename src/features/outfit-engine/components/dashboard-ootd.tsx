"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CloudSun,
  Plus,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/shared/empty-state";
import { ServiceNotice } from "@/components/shared/service-notice";
import { OutfitCard } from "./outfit-card";
import { ClothingCard } from "@/features/wardrobe/components/clothing-card";
import { CATEGORY_LABELS, WARDROBE_CATEGORIES } from "@/config/constants";
import type { OutfitRecord, WardrobeItemRecord, WeatherSummary } from "@/types";

interface DashboardOotdProps {
  greeting: string;
  userName: string;
  displayDate: string;
  weather: WeatherSummary | null;
  initialDailyOutfit: OutfitRecord | null;
  recentOutfits: OutfitRecord[];
  recentItems: WardrobeItemRecord[];
  categoryCounts: Record<string, number>;
  availableCount: number;
  geminiConfigured: boolean;
}

export function DashboardOotd({
  greeting,
  userName,
  displayDate,
  weather,
  initialDailyOutfit,
  recentOutfits,
  recentItems,
  categoryCounts,
  availableCount,
  geminiConfigured,
}: DashboardOotdProps) {
  const router = useRouter();
  const [dailyOutfit, setDailyOutfit] = useState<OutfitRecord | null>(
    initialDailyOutfit
  );
  const [generating, setGenerating] = useState(false);
  const [busyOutfitId, setBusyOutfitId] = useState<string | null>(null);

  async function handleGenerateDaily() {
    setGenerating(true);
    try {
      const res = await fetch("/api/outfits/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          occasion: "daily",
          saveDaily: true,
          excludeOutfitId: dailyOutfit?.id,
        }),
      });
      const json = (await res.json()) as {
        outfit?: OutfitRecord;
        error?: string;
      };
      if (!res.ok || !json.outfit) {
        throw new Error(json.error || "Could not generate today's outfit.");
      }
      setDailyOutfit(json.outfit);
      toast.success("Today's outfit is ready.");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Generation failed.");
    } finally {
      setGenerating(false);
    }
  }

  async function handleToggleSave(outfit: OutfitRecord) {
    setBusyOutfitId(outfit.id);
    try {
      const res = await fetch(`/api/outfits/${outfit.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isSaved: !outfit.isSaved }),
      });
      const json = (await res.json()) as { outfit?: OutfitRecord; error?: string };
      if (!res.ok || !json.outfit) {
        throw new Error(json.error || "Could not update outfit.");
      }
      if (dailyOutfit?.id === outfit.id) {
        setDailyOutfit(json.outfit);
      }
      toast.success(json.outfit.isSaved ? "Outfit saved." : "Removed from saved.");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed.");
    } finally {
      setBusyOutfitId(null);
    }
  }

  async function handleMarkWorn(outfit: OutfitRecord) {
    setBusyOutfitId(outfit.id);
    try {
      const res = await fetch(`/api/outfits/${outfit.id}/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating: "worn" }),
      });
      const json = (await res.json()) as { outfit?: OutfitRecord; error?: string };
      if (!res.ok || !json.outfit) {
        throw new Error(json.error || "Could not log wear history.");
      }
      if (dailyOutfit?.id === outfit.id) {
        setDailyOutfit(json.outfit);
      }
      toast.success("Logged to your outfit history.");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not mark as worn.");
    } finally {
      setBusyOutfitId(null);
    }
  }

  return (
    <div className="space-y-8">
      {/* Greeting & Weather header */}
      <section className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-olive">
            {displayDate}
          </p>
          <h1 className="font-editorial text-3xl font-normal text-charcoal sm:text-4xl">
            {greeting}, {userName}
          </h1>
        </div>

        {weather ? (
          <div className="flex items-center gap-3 self-start rounded-lg border border-border bg-white px-4 py-2.5 sm:self-auto">
            <CloudSun className="h-5 w-5 text-olive" strokeWidth={1.6} />
            <div>
              <p className="text-sm font-medium text-charcoal">
                {weather.temperature}°{weather.unit === "celsius" ? "C" : "F"} ·{" "}
                {weather.condition}
              </p>
              <p className="text-[11px] text-muted-text">
                {weather.locationLabel} · Feels {weather.feelsLike}°
              </p>
            </div>
          </div>
        ) : (
          <Link
            href="/profile"
            className="text-xs font-medium text-olive underline underline-offset-4 hover:text-olive-dark"
          >
            Add city for weather-aware outfits
          </Link>
        )}
      </section>

      {/* Today's OOTD — adaptive states */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-editorial text-2xl font-normal text-charcoal">
            Today&apos;s OOTD
          </h2>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/stylist">
              <Sparkles className="h-3.5 w-3.5 text-olive" />
              Ask stylist
            </Link>
          </Button>
        </div>

        {!geminiConfigured ? (
          <ServiceNotice
            title="AI outfit engine awaiting API key"
            description="Add GEMINI_API_KEY in your server environment to enable personalized daily outfit recommendations. You can still upload, organize, and browse your wardrobe."
          />
        ) : null}

        {availableCount === 0 ? (
          <EmptyState
            icon={Plus}
            title="Start with a few favorite pieces"
            description="Upload shirts, trousers, outerwear, or shoes you already wear so Closetly can build real outfits tailored to your wardrobe."
            action={
              <Button asChild>
                <Link href="/wardrobe">
                  <Plus className="h-4 w-4" />
                  Upload first items
                </Link>
              </Button>
            }
          />
        ) : availableCount < 2 ? (
          <EmptyState
            icon={Sparkles}
            title="Almost ready for your first outfit"
            description="You have 1 available garment in your wardrobe. Add at least one more piece so Closetly can pair combinations."
            action={
              <Button asChild>
                <Link href="/wardrobe">Add another piece</Link>
              </Button>
            }
          />
        ) : dailyOutfit ? (
          <OutfitCard
            outfit={dailyOutfit}
            busy={generating || busyOutfitId === dailyOutfit.id}
            onToggleSave={handleToggleSave}
            onMarkWorn={handleMarkWorn}
            onRegenerate={() => void handleGenerateDaily()}
          />
        ) : (
          <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-border bg-white p-6 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <p className="font-editorial text-xl text-charcoal">
                Generate your outfit for today
              </p>
              <p className="text-sm text-muted-text">
                Using {availableCount} available pieces in your wardrobe
                {weather ? ` for ${weather.temperature}° ${weather.condition.toLowerCase()}` : ""}.
              </p>
            </div>
            <Button
              size="lg"
              disabled={generating || !geminiConfigured}
              onClick={() => void handleGenerateDaily()}
            >
              <Sparkles className="h-4 w-4" />
              {generating ? "Styling..." : "Generate Today's OOTD"}
            </Button>
          </div>
        )}
      </section>

      {/* Wardrobe Category Overview */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-editorial text-xl font-normal text-charcoal">
            Wardrobe overview
          </h2>
          <Link
            href="/wardrobe"
            className="inline-flex items-center gap-1 text-xs font-medium text-olive hover:underline"
          >
            Open wardrobe
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {WARDROBE_CATEGORIES.map((cat) => (
            <Link
              key={cat}
              href={`/wardrobe`}
              className="flex flex-col justify-between rounded-lg border border-border bg-white p-4 transition-colors hover:border-border-strong"
            >
              <span className="text-xs uppercase tracking-[0.08em] text-muted-text">
                {CATEGORY_LABELS[cat]}
              </span>
              <span className="mt-2 font-editorial text-3xl text-charcoal">
                {categoryCounts[cat] ?? 0}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Recently added items */}
      {recentItems.length > 0 ? (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-xl font-normal text-charcoal">
              Recently added
            </h2>
            <Link
              href="/wardrobe"
              className="text-xs font-medium text-olive hover:underline"
            >
              View all
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {recentItems.map((item) => (
              <ClothingCard
                key={item.id}
                item={item}
                href={`/wardrobe/${item.id}`}
                compact
              />
            ))}
          </div>
        </section>
      ) : null}

      {/* Recent outfits */}
      {recentOutfits.length > 0 ? (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-xl font-normal text-charcoal">
              Recent outfits
            </h2>
            <Link
              href="/outfits"
              className="text-xs font-medium text-olive hover:underline"
            >
              View all
            </Link>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {recentOutfits.slice(0, 2).map((outfit) => (
              <OutfitCard
                key={outfit.id}
                outfit={outfit}
                compact
                onToggleSave={handleToggleSave}
                busy={busyOutfitId === outfit.id}
              />
            ))}
          </div>
        </section>
      ) : null}

      {/* Quick AI Stylist prompt CTA */}
      <section className="flex flex-col items-start justify-between gap-4 rounded-xl border border-border bg-beige/55 p-6 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <Badge variant="olive">Personal AI Stylist</Badge>
          <h2 className="font-editorial text-2xl text-charcoal">
            Need help styling a specific piece?
          </h2>
          <p className="text-sm text-muted-text">
            Ask for occasion ideas, layering swaps, or travel capsules using your
            real wardrobe.
          </p>
        </div>
        <Button asChild size="md">
          <Link href="/stylist">
            Open Stylist
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </section>
    </div>
  );
}
