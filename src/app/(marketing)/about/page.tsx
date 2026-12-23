import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/page-header";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "About",
  description:
    "Learn about Closetly's philosophy: helping people dress better, reduce decision fatigue, and get more wear from clothes they already own.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
      <PageHeader
        eyebrow="About Closetly"
        title="Less noise. More wear from what you love."
        description="Closetly was built around a quiet observation: getting dressed feels hardest when we can't clearly see the potential inside our own wardrobe."
      />

      <div className="mt-10 grid items-start gap-10 lg:grid-cols-12">
        <div className="space-y-5 text-sm leading-relaxed text-muted-text sm:text-[15px] lg:col-span-7">
          <p>
            Most styling products eventually become shopping feeds. Closetly
            takes the opposite path. Our core philosophy is simple: help people
            dress better using the clothes they already own.
          </p>
          <p>
            By pairing structured wardrobe organization with thoughtful AI
            vision, live weather context, and conversational styling, Closetly
            makes it effortless to rediscover forgotten garments, balance color
            and proportion, and plan ahead without stress.
          </p>
          <p>
            We treat personal data with the same restraint we bring to our
            interface. Every wardrobe is private, isolated at the database
            level, and removable on demand.
          </p>
          <div className="pt-3">
            <Button asChild size="md">
              <Link href={siteConfig.links.signup}>Build My Wardrobe</Link>
            </Button>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="relative aspect-[3/4] overflow-hidden rounded-xl border border-border bg-beige">
            <Image
              src="/images/editorial-dressing.jpg"
              alt="Minimalist private dressing room corner in warm ivory light"
              fill
              sizes="(max-width: 1024px) 92vw, 380px"
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
