import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/page-header";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "How It Works",
  description:
    "See how Closetly transforms photos of your everyday clothes into a searchable digital wardrobe and weather-aware AI styling companion.",
  alternates: { canonical: "/how-it-works" },
};

const STEPS = [
  {
    number: "01",
    title: "Create your private wardrobe",
    body: "Sign up with your email and share optional style preferences—favorite colors, preferred occasions, fit, and city for weather-aware suggestions. Skip anything you prefer to add later.",
  },
  {
    number: "02",
    title: "Upload individual garments",
    body: "Photograph pieces against a clean background or pick existing gallery images on mobile. Each image is stored securely in your private folder—never shared with other accounts.",
  },
  {
    number: "03",
    title: "Review structured AI analysis",
    body: "Closetly's vision model inspects the garment and proposes category, subcategory, color palette, pattern, style, seasons, and visible material. Anything uncertain is left honest rather than fabricated, and you can edit every detail.",
  },
  {
    number: "04",
    title: "Receive verified daily outfits",
    body: "Based on available (non-laundry) items, recent outfit history, occasion, and weather, Closetly composes cohesive outfits. Every suggested ID is verified server-side against your real wardrobe database.",
  },
  {
    number: "05",
    title: "Refine in conversation & plan ahead",
    body: "Chat with your personal AI stylist to swap shoes, dress for an occasion, or build a capsule for travel. Save favorites, assign looks to your calendar, and mark outfits as worn to keep recommendations fresh.",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
      <PageHeader
        eyebrow="How It Works"
        title="From closet rail to effortless outfit"
        description="A simple, privacy-first workflow designed for real life and real wardrobes."
      />

      <ol className="mt-10 divide-y divide-border">
        {STEPS.map((step) => (
          <li
            key={step.number}
            className="grid gap-3 py-8 sm:grid-cols-12 sm:items-start sm:gap-6"
          >
            <span className="font-editorial text-3xl text-olive sm:col-span-2">
              {step.number}
            </span>
            <div className="space-y-2 sm:col-span-10">
              <h2 className="font-editorial text-2xl font-normal text-charcoal">
                {step.title}
              </h2>
              <p className="text-sm leading-relaxed text-muted-text sm:text-[15px]">
                {step.body}
              </p>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-10 flex flex-wrap gap-3">
        <Button asChild size="lg">
          <Link href={siteConfig.links.signup}>Get started</Link>
        </Button>
        <Button variant="outline" size="lg" asChild>
          <Link href={siteConfig.links.features}>View all features</Link>
        </Button>
      </div>
    </div>
  );
}
