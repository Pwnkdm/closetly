import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Camera,
  CloudSun,
  Lock,
  MessageSquare,
  Sparkles,
  Layers,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { FaqAccordion, type FaqItem } from "@/components/shared/faq-accordion";
import { FadeReveal, HeroEntrance } from "@/components/shared/motion-primitives";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Closetly — Your Wardrobe. Your Style. Your AI.",
  description:
    "Meet your personal AI stylist. Organize your digital wardrobe, discover new combinations, and find the perfect outfit using the clothes you already own.",
  alternates: { canonical: "/" },
};

const SHOWCASE_GARMENTS = [
  {
    src: "/images/garment-blazer.jpg",
    name: "Charcoal Wool Blazer",
    meta: "Outerwear · Charcoal · Tailored",
    alt: "Tailored charcoal wool blazer photographed against a warm ivory studio backdrop",
  },
  {
    src: "/images/garment-shirt.jpg",
    name: "Crisp White Poplin Shirt",
    meta: "Tops · White · All season",
    alt: "Crisp white cotton poplin shirt hanging on a pale wooden hanger",
  },
  {
    src: "/images/garment-trousers.jpg",
    name: "Olive Linen Trousers",
    meta: "Bottoms · Olive · Relaxed",
    alt: "Tailored muted olive linen trousers photographed flat on ivory stone",
  },
  {
    src: "/images/garment-sneakers.jpg",
    name: "Cream Leather Sneakers",
    meta: "Footwear · Ivory · Minimalist",
    alt: "Minimalist cream leather low-top sneakers on a neutral ivory surface",
  },
] as const;

const FAQ_ITEMS: FaqItem[] = [
  {
    question: "Do I need to photograph my entire closet to start?",
    answer:
      "Not at all. Upload three or four pieces you reach for most often and Closetly begins organizing metadata and suggesting combinations immediately. You can add more garments at your own pace.",
  },
  {
    question: "How does Closetly prevent AI from inventing clothes I do not own?",
    answer:
      "Every outfit recommendation passes strict server-side verification. Closetly checks that every item returned by the AI exists in your personal database, belongs to your account, and is marked available rather than in laundry or archived.",
  },
  {
    question: "Are my wardrobe photos kept private?",
    answer:
      "Yes. Garment images are stored in private storage buckets secured by row-level policies tied to your account. Images are served through short-lived signed URLs accessible only while you are authenticated.",
  },
  {
    question: "Can I correct what the AI detects on an uploaded piece?",
    answer:
      "Always. AI analysis fills in category, color, pattern, style, seasons, and visible material where identifiable. You remain in control and can edit every detail directly on the item page.",
  },
  {
    question: "Does Closetly push shopping recommendations?",
    answer:
      "No. Closetly is intentionally built to help you dress better using the clothes already hanging in your wardrobe—not to turn your daily routine into an e-commerce feed.",
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Capture what you own",
    description:
      "Photograph shirts, knitwear, trousers, outerwear, shoes, or accessories from your phone camera or gallery.",
    icon: Camera,
  },
  {
    step: "02",
    title: "Structured AI cataloging",
    description:
      "Vision analysis identifies category, color, silhouette, season, and visible texture—ready to review or refine.",
    icon: Layers,
  },
  {
    step: "03",
    title: "Dress with intention daily",
    description:
      "Receive weather-aware daily outfits, plan your week ahead, and chat with a stylist that only uses your real closet.",
    icon: Sparkles,
  },
] as const;

const BENEFITS = [
  {
    icon: CloudSun,
    title: "Weather-aware pairing",
    description:
      "Daily recommendations account for live temperature and conditions via Open-Meteo when you set your city.",
  },
  {
    icon: Calendar,
    title: "Thoughtful weekly planning",
    description:
      "Assign outfits to upcoming dates, track what you wore, and avoid repeating the same pairing unintentionally.",
  },
  {
    icon: MessageSquare,
    title: "Conversational styling",
    description:
      "Ask how to style navy trousers, build an office capsule, or swap shoes—every answer stays grounded in your wardrobe.",
  },
  {
    icon: ShieldCheck,
    title: "Isolated multi-user privacy",
    description:
      "PostgreSQL Row Level Security and private storage paths guarantee complete separation between personal wardrobes.",
  },
] as const;

export default function HomePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: siteConfig.name,
    applicationCategory: "LifestyleApplication",
    operatingSystem: "Web",
    description: siteConfig.description,
    url: siteConfig.url,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* 1. Hero */}
      <section className="editorial-grain border-b border-border">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-10 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:py-20">
          <div className="space-y-6 lg:col-span-6">
            <HeroEntrance>
              <p className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-olive">
                <span className="inline-block h-px w-6 bg-olive" aria-hidden="true" />
                Personal AI Wardrobe
              </p>
            </HeroEntrance>

            <HeroEntrance delay={0.06}>
              <h1 className="font-editorial text-[2.6rem] font-normal leading-[1.06] text-charcoal sm:text-6xl lg:text-[4.25rem]">
                Your wardrobe.
                <br />
                <span className="italic text-olive">Reimagined.</span>
              </h1>
            </HeroEntrance>

            <HeroEntrance delay={0.12}>
              <p className="max-w-lg text-base leading-relaxed text-muted-text sm:text-[17px]">
                Meet your personal AI stylist. Organize your wardrobe, discover
                new combinations and find the perfect outfit using the clothes
                you already own.
              </p>
            </HeroEntrance>

            <HeroEntrance delay={0.18}>
              <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
                <Button size="lg" variant="primary" asChild>
                  <Link href={siteConfig.links.signup}>
                    Build My Wardrobe
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link href={siteConfig.links.howItWorks}>
                    Explore How It Works
                  </Link>
                </Button>
              </div>
            </HeroEntrance>

            <HeroEntrance delay={0.24}>
              <p className="flex items-center gap-2 text-xs text-muted-text">
                <Lock className="h-3.5 w-3.5 text-olive" aria-hidden="true" />
                Private image storage. Zero shopping clutter. Built for mobile.
              </p>
            </HeroEntrance>
          </div>

          <div className="lg:col-span-6">
            <HeroEntrance delay={0.1}>
              <div className="relative mx-auto aspect-[3/4] max-w-md overflow-hidden rounded-xl border border-border bg-beige lg:max-w-none">
                <Image
                  src="/images/hero-wardrobe.jpg"
                  alt="Minimalist capsule wardrobe arranged on a brushed brass rail in sunlit warm ivory interior"
                  fill
                  priority
                  sizes="(max-width: 1024px) 92vw, 540px"
                  className="object-cover"
                />
              </div>
            </HeroEntrance>
          </div>
        </div>
      </section>

      {/* 2. Product Introduction */}
      <section className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 sm:py-24">
        <FadeReveal className="space-y-4">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-olive">
            The Closetly Philosophy
          </p>
          <h2 className="font-editorial text-3xl font-normal leading-tight text-charcoal sm:text-5xl">
            Most wardrobes are full of great clothes waiting to be paired.
          </h2>
          <p className="mx-auto max-w-2xl text-base leading-relaxed text-muted-text">
            Instead of telling you what to buy next, Closetly brings quiet order
            to the pieces already hanging in your closet—combining structured
            cataloging, weather context, and editorial judgment to make getting
            dressed effortless.
          </p>
        </FadeReveal>
      </section>

      {/* 3. How Closetly Works */}
      <section className="border-y border-border bg-white/70">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <FadeReveal className="mb-12 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-2">
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-olive">
                How it works
              </p>
              <h2 className="font-editorial text-3xl font-normal text-charcoal sm:text-4xl">
                Three calm steps to daily clarity
              </h2>
            </div>
            <Link
              href={siteConfig.links.howItWorks}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-olive hover:text-olive-dark"
            >
              Read the full guide
              <ArrowRight className="h-4 w-4" />
            </Link>
          </FadeReveal>

          <div className="grid gap-8 md:grid-cols-3 md:gap-10">
            {HOW_IT_WORKS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <FadeReveal key={item.step} delay={idx * 0.08} className="space-y-4">
                  <div className="flex items-center justify-between border-b border-border pb-3">
                    <span className="font-editorial text-2xl text-taupe">
                      {item.step}
                    </span>
                    <Icon className="h-5 w-5 text-olive" strokeWidth={1.6} />
                  </div>
                  <h3 className="font-editorial text-2xl font-normal text-charcoal">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-text">
                    {item.description}
                  </p>
                </FadeReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Digital Wardrobe Showcase */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <FadeReveal className="mb-10 space-y-2">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-olive">
            Digital Wardrobe
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <h2 className="font-editorial text-3xl font-normal text-charcoal sm:text-4xl">
              Every garment, cataloged with care
            </h2>
            <p className="max-w-md text-sm text-muted-text">
              Filter by category, color, season, or availability—including
              pieces currently in laundry or archived for next season.
            </p>
          </div>
        </FadeReveal>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
          {SHOWCASE_GARMENTS.map((garment, idx) => (
            <FadeReveal key={garment.name} delay={idx * 0.06} className="space-y-2.5">
              <div className="relative aspect-[3/4] overflow-hidden rounded-lg border border-border bg-white">
                <Image
                  src={garment.src}
                  alt={garment.alt}
                  fill
                  sizes="(max-width: 1024px) 46vw, 260px"
                  className="object-cover transition-transform duration-500 ease-out hover:scale-[1.03]"
                />
              </div>
              <div className="space-y-0.5">
                <h3 className="text-sm font-medium text-charcoal">
                  {garment.name}
                </h3>
                <p className="text-xs text-muted-text">{garment.meta}</p>
              </div>
            </FadeReveal>
          ))}
        </div>
      </section>

      {/* 5. AI Outfit Recommendation Showcase */}
      <section className="border-y border-border bg-beige/45">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-12 lg:gap-12">
          <FadeReveal className="lg:col-span-7">
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-ivory">
              <Image
                src="/images/outfit-flatlay.jpg"
                alt="Curated daily outfit flat-lay featuring a white oxford shirt, charcoal cardigan, olive wool trousers, cognac loafers, and leather watch"
                fill
                sizes="(max-width: 1024px) 94vw, 660px"
                className="object-cover"
              />
            </div>
          </FadeReveal>

          <FadeReveal delay={0.1} className="space-y-5 lg:col-span-5">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-olive">
              Daily OOTD Engine
            </p>
            <h2 className="font-editorial text-3xl font-normal leading-tight text-charcoal sm:text-4xl">
              Tailored combinations, grounded in real ownership
            </h2>
            <p className="text-sm leading-relaxed text-muted-text sm:text-[15px]">
              Generate looks for daily wear, the office, evening gatherings,
              travel, or shifting seasons. Every recommendation explains color
              balance, weather fit, and lets you swap any individual piece.
            </p>
            <ul className="space-y-2.5 border-t border-border pt-4 text-sm text-charcoal">
              <li>Verified against your available wardrobe records</li>
              <li>Respects laundry status and recent wear history</li>
              <li>Save favorites, regenerate, or assign to your calendar</li>
            </ul>
          </FadeReveal>
        </div>
      </section>

      {/* 6. Personal AI Stylist Showcase */}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-12 lg:gap-12">
        <FadeReveal className="space-y-5 lg:col-span-5">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-olive">
            Personal AI Stylist
          </p>
          <h2 className="font-editorial text-3xl font-normal leading-tight text-charcoal sm:text-4xl">
            Ask naturally. Get wearable answers.
          </h2>
          <p className="text-sm leading-relaxed text-muted-text sm:text-[15px]">
            Have a conversation grounded in your actual closet. Save sessions,
            revisit outfit suggestions, and iterate until every detail feels
            like you.
          </p>
          <div className="space-y-2 border-l-2 border-olive pl-4">
            <p className="text-sm italic text-charcoal">
              &ldquo;Style my olive linen trousers for a cool gallery opening.&rdquo;
            </p>
            <p className="text-sm italic text-charcoal">
              &ldquo;Swap the sneakers for something more formal.&rdquo;
            </p>
            <p className="text-sm italic text-charcoal">
              &ldquo;What should I pack for three rainy days?&rdquo;
            </p>
          </div>
          <Button variant="outline" size="md" asChild>
            <Link href={siteConfig.links.signup}>
              Try the AI stylist
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </FadeReveal>

        <FadeReveal delay={0.1} className="lg:col-span-7">
          <div className="overflow-hidden rounded-xl border border-border bg-white p-5 sm:p-7">
            <div className="space-y-4">
              <div className="ml-auto max-w-[85%] rounded-xl rounded-tr-sm bg-charcoal px-4 py-3 text-sm text-ivory">
                What can I wear with my olive trousers for an evening dinner?
              </div>
              <div className="max-w-[92%] space-y-3 rounded-xl rounded-tl-sm border border-border bg-ivory px-4 py-4 text-sm text-charcoal">
                <p className="leading-relaxed">
                  Pair your <strong>Olive Linen Trousers</strong> with the{" "}
                  <strong>Crisp White Poplin Shirt</strong> and layer the{" "}
                  <strong>Charcoal Wool Blazer</strong> for structure. The warm
                  charcoal grounds the olive tone cleanly for evening lighting.
                </p>
                <div className="grid grid-cols-3 gap-2 pt-1">
                  {SHOWCASE_GARMENTS.slice(0, 3).map((g) => (
                    <div
                      key={g.name}
                      className="relative aspect-[3/4] overflow-hidden rounded-md border border-border bg-white"
                    >
                      <Image
                        src={g.src}
                        alt={g.alt}
                        fill
                        sizes="140px"
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
                <p className="text-xs text-muted-text">
                  Illustrative styling preview using example studio garments.
                </p>
              </div>
            </div>
          </div>
        </FadeReveal>
      </section>

      {/* 7. Benefits and Features */}
      <section className="border-y border-border bg-white/75">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <FadeReveal className="mb-12 max-w-xl space-y-2">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-olive">
              Crafted for everyday use
            </p>
            <h2 className="font-editorial text-3xl font-normal text-charcoal sm:text-4xl">
              Everything you need, nothing distracting
            </h2>
          </FadeReveal>

          <div className="grid gap-8 sm:grid-cols-2 lg:gap-x-12 lg:gap-y-10">
            {BENEFITS.map((benefit, idx) => {
              const Icon = benefit.icon;
              return (
                <FadeReveal key={benefit.title} delay={idx * 0.05} className="flex gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border bg-ivory text-olive">
                    <Icon className="h-5 w-5" strokeWidth={1.6} />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="font-editorial text-xl font-normal text-charcoal">
                      {benefit.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-text">
                      {benefit.description}
                    </p>
                  </div>
                </FadeReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. Privacy and Personalization */}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-12 lg:gap-12">
        <FadeReveal className="lg:col-span-5">
          <div className="relative aspect-[3/4] overflow-hidden rounded-xl border border-border bg-beige">
            <Image
              src="/images/editorial-dressing.jpg"
              alt="Serene private dressing room with folded oatmeal knitwear, dark taupe leather tote, and boots"
              fill
              sizes="(max-width: 1024px) 92vw, 440px"
              className="object-cover"
            />
          </div>
        </FadeReveal>

        <FadeReveal delay={0.1} className="space-y-5 lg:col-span-7">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-olive">
            Privacy & Personalization
          </p>
          <h2 className="font-editorial text-3xl font-normal leading-tight text-charcoal sm:text-4xl">
            Your wardrobe stays exclusively yours
          </h2>
          <p className="max-w-xl text-sm leading-relaxed text-muted-text sm:text-[15px]">
            Personal style is intimate. Every account on Closetly is isolated at
            the database layer using PostgreSQL Row Level Security and private
            object storage policies. You can export your data or permanently
            delete your account and images at any time.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button variant="outline" size="sm" asChild>
              <Link href={siteConfig.links.privacy}>Read Privacy Policy</Link>
            </Button>
            <Button variant="ghost" size="sm" asChild>
              <Link href={siteConfig.links.about}>Our philosophy</Link>
            </Button>
          </div>
        </FadeReveal>
      </section>

      {/* 9. FAQ */}
      <section className="border-t border-border bg-white/70">
        <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-24">
          <FadeReveal className="mb-8 space-y-2">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-olive">
              Questions
            </p>
            <h2 className="font-editorial text-3xl font-normal text-charcoal sm:text-4xl">
              Frequently asked
            </h2>
          </FadeReveal>
          <FaqAccordion items={FAQ_ITEMS} />
        </div>
      </section>

      {/* 10. Final CTA */}
      <section className="border-t border-border bg-beige/60">
        <div className="mx-auto flex max-w-4xl flex-col items-center px-4 py-20 text-center sm:px-6 sm:py-24">
          <FadeReveal className="space-y-5">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-olive">
              Start Today
            </p>
            <h2 className="font-editorial text-4xl font-normal text-charcoal sm:text-5xl">
              Dress better with what you already own.
            </h2>
            <p className="mx-auto max-w-md text-sm leading-relaxed text-muted-text sm:text-base">
              Create your private digital wardrobe in minutes and discover new
              ways to wear your favorite pieces.
            </p>
            <div className="flex flex-col justify-center gap-3 pt-2 sm:flex-row">
              <Button size="lg" variant="primary" asChild>
                <Link href={siteConfig.links.signup}>
                  Build My Wardrobe
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href={siteConfig.links.login}>Sign in</Link>
              </Button>
            </div>
          </FadeReveal>
        </div>
      </section>
    </>
  );
}
