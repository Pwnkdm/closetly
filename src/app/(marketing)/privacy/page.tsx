import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Closetly collects, isolates, stores, exports, and deletes your personal wardrobe data and photographs.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <PageHeader
        eyebrow="Legal"
        title="Privacy Policy"
        description="Effective December 2026. Your wardrobe data belongs strictly to you."
      />

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-muted-text sm:text-[15px]">
        <section className="space-y-2">
          <h2 className="font-editorial text-xl text-charcoal">
            1. Data isolation & storage
          </h2>
          <p>
            Account profiles, wardrobe records, outfit history, planner entries,
            and AI stylist conversations are stored in PostgreSQL protected by
            Row Level Security. Uploaded garment images live in private storage
            buckets accessed via short-lived signed URLs.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-editorial text-xl text-charcoal">
            2. AI processing
          </h2>
          <p>
            When you trigger garment analysis, outfit generation, or stylist
            conversations, only the relevant image or structured wardrobe
            metadata is sent server-side to the configured Google Gemini model
            to fulfill your request. API keys and private image URLs are never
            exposed to client browsers.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-editorial text-xl text-charcoal">
            3. Location & weather
          </h2>
          <p>
            If you provide a city or country in your profile, Closetly queries
            Open-Meteo solely to retrieve local weather conditions for daily
            outfit recommendations. Providing a location is optional.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-editorial text-xl text-charcoal">
            4. Export & deletion rights
          </h2>
          <p>
            You can export a JSON copy of your personal profile, wardrobe
            metadata, saved outfits, plans, and conversations directly from your
            Settings page, or permanently delete your account and associated
            private images.
          </p>
        </section>
      </div>
    </div>
  );
}
