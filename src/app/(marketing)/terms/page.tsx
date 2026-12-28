import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms governing your use of the Closetly AI wardrobe platform.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <PageHeader
        eyebrow="Legal"
        title="Terms of Service"
        description="Effective December 2026."
      />

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-muted-text sm:text-[15px]">
        <section className="space-y-2">
          <h2 className="font-editorial text-xl text-charcoal">
            1. Acceptable use
          </h2>
          <p>
            You retain ownership of every garment photograph and wardrobe record
            you upload to Closetly. Do not upload unlawful content or attempt to
            access another user&apos;s account or storage resources.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-editorial text-xl text-charcoal">
            2. AI recommendations
          </h2>
          <p>
            Garment analysis and outfit suggestions are generated with AI
            assistance and may occasionally misidentify texture, color, or
            material. You can review and edit metadata manually at any time.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-editorial text-xl text-charcoal">
            3. Service availability
          </h2>
          <p>
            Closetly applies reasonable daily AI usage quotas to maintain
            platform stability and relies on configured external services
            (Supabase, Google Gemini, Open-Meteo, and Resend) where enabled.
          </p>
        </section>
      </div>
    </div>
  );
}
