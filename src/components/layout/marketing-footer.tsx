import Link from "next/link";
import { Logo } from "@/components/shared/logo";
import { siteConfig } from "@/config/site";

export function MarketingFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-charcoal text-ivory">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="space-y-4 md:col-span-5">
            <Logo href="/" inverted />
            <p className="max-w-sm text-sm leading-relaxed text-ivory/70">
              {siteConfig.tagline} Dress with clarity and intention using the
              wardrobe you already own.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            <div className="space-y-3">
              <h2 className="text-xs font-medium uppercase tracking-[0.12em] text-ivory/50">
                Product
              </h2>
              <ul className="space-y-2.5 text-sm text-ivory/80">
                <li>
                  <Link href={siteConfig.links.features} className="hover:text-white transition-colors">
                    Features
                  </Link>
                </li>
                <li>
                  <Link href={siteConfig.links.howItWorks} className="hover:text-white transition-colors">
                    How it works
                  </Link>
                </li>
                <li>
                  <Link href={siteConfig.links.signup} className="hover:text-white transition-colors">
                    Create wardrobe
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h2 className="text-xs font-medium uppercase tracking-[0.12em] text-ivory/50">
                Company
              </h2>
              <ul className="space-y-2.5 text-sm text-ivory/80">
                <li>
                  <Link href={siteConfig.links.about} className="hover:text-white transition-colors">
                    About
                  </Link>
                </li>
                <li>
                  <Link href={siteConfig.links.login} className="hover:text-white transition-colors">
                    Sign in
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h2 className="text-xs font-medium uppercase tracking-[0.12em] text-ivory/50">
                Legal
              </h2>
              <ul className="space-y-2.5 text-sm text-ivory/80">
                <li>
                  <Link href={siteConfig.links.privacy} className="hover:text-white transition-colors">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href={siteConfig.links.terms} className="hover:text-white transition-colors">
                    Terms of Service
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-ivory/15 pt-6 text-xs text-ivory/55 sm:flex-row sm:items-center">
          <p>&copy; {year} {siteConfig.name}. All rights reserved.</p>
          <p>Private by design. Built for everyday wardrobes.</p>
        </div>
      </div>
    </footer>
  );
}
