import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Logo } from "@/components/shared/logo";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-dvh bg-ivory lg:grid-cols-12">
      <div className="flex flex-col px-5 py-6 sm:px-8 lg:col-span-6 lg:px-14 lg:py-10">
        <div className="flex items-center justify-between">
          <Logo href="/" />
          <Link
            href="/"
            className="text-xs font-medium text-muted-text transition-colors hover:text-charcoal"
          >
            Back to site
          </Link>
        </div>

        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
          {children}
        </div>

        <p className="text-center text-xs text-taupe lg:text-left">
          Private wardrobes. Row-level security. Zero shopping clutter.
        </p>
      </div>

      <div className="relative hidden overflow-hidden border-l border-border bg-beige lg:col-span-6 lg:block">
        <Image
          src="/images/hero-wardrobe.jpg"
          alt="Curated minimalist capsule wardrobe on a brass rail"
          fill
          priority
          sizes="50vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/55 via-charcoal/10 to-transparent" />
        <blockquote className="absolute bottom-10 left-10 right-10 space-y-2 text-ivory">
          <p className="font-editorial text-2xl italic leading-snug">
            &ldquo;The most sustainable, effortless wardrobe is the one already
            waiting in your closet.&rdquo;
          </p>
          <footer className="text-xs uppercase tracking-[0.14em] text-ivory/80">
            Closetly Editorial
          </footer>
        </blockquote>
      </div>
    </div>
  );
}
