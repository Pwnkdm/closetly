import type { Metadata } from "next";
import Link from "next/link";
import {
  Camera,
  Calendar,
  CloudSun,
  Layers,
  Lock,
  MessageSquare,
  Search,
  Sparkles,
  BarChart3,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/page-header";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Features",
  description:
    "Explore Closetly's mobile-first digital wardrobe, AI garment analysis, verified outfit recommendation engine, conversational stylist, and weekly planner.",
  alternates: { canonical: "/features" },
};

const FEATURES = [
  {
    icon: Camera,
    title: "Mobile-first garment capture",
    description:
      "Upload from your phone camera or drag and drop multiple pieces on desktop with client-side validation and private storage.",
  },
  {
    icon: Sparkles,
    title: "Structured AI vision analysis",
    description:
      "Automatically detects category, color palette, pattern, style, season suitability, and visible texture while letting you edit every field.",
  },
  {
    icon: Search,
    title: "Effortless wardrobe filtering",
    description:
      "Search by name or brand and filter by category, color, style, or availability status—available, in laundry, or archived.",
  },
  {
    icon: Layers,
    title: "Verified outfit engine",
    description:
      "Generates daily, office, casual, formal, evening, travel, and seasonal outfits exclusively from clothes actually in your wardrobe.",
  },
  {
    icon: MessageSquare,
    title: "Conversational AI stylist",
    description:
      "Keep persistent styling threads grounded in relevant wardrobe context, complete with structured outfit cards you can save or refine.",
  },
  {
    icon: CloudSun,
    title: "Open-Meteo weather integration",
    description:
      "Adapts daily recommendations to your local temperature and conditions automatically when you set your preferred city.",
  },
  {
    icon: Calendar,
    title: "Weekly outfit planner",
    description:
      "Schedule outfits across your calendar in your own timezone, log worn combinations, and minimize unintended repetition.",
  },
  {
    icon: BarChart3,
    title: "Wardrobe insights",
    description:
      "See category balance, color distribution, most-worn staples, and underutilized pieces so you get more value from what you own.",
  },
  {
    icon: Lock,
    title: "Strict multi-user isolation",
    description:
      "PostgreSQL Row Level Security, private buckets, short-lived signed image URLs, and full data export or account deletion.",
  },
];

export default function FeaturesPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <PageHeader
        eyebrow="Platform Features"
        title="Thoughtful tools for a calmer morning"
        description="Every capability in Closetly is designed around one principle: helping you wear the clothes you already own with more confidence."
      />

      <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((feature) => {
          const Icon = feature.icon;
          return (
            <article
              key={feature.title}
              className="space-y-3 rounded-xl border border-border bg-white p-6"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-olive-soft text-olive-dark">
                <Icon className="h-5 w-5" strokeWidth={1.6} />
              </div>
              <h2 className="font-editorial text-xl font-normal text-charcoal">
                {feature.title}
              </h2>
              <p className="text-sm leading-relaxed text-muted-text">
                {feature.description}
              </p>
            </article>
          );
        })}
      </div>

      <div className="mt-16 flex flex-col items-start justify-between gap-4 rounded-xl border border-border bg-beige/55 p-8 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h2 className="font-editorial text-2xl text-charcoal">
            Ready to organize your wardrobe?
          </h2>
          <p className="text-sm text-muted-text">
            Start with just a few garments and unlock personalized recommendations.
          </p>
        </div>
        <Button asChild size="lg">
          <Link href={siteConfig.links.signup}>Build My Wardrobe</Link>
        </Button>
      </div>
    </div>
  );
}
