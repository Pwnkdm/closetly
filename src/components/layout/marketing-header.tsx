"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";
import { marketingNavLinks, siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

export function MarketingHeader() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const prefersReduced = useReducedMotion();

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-ivory/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo href={siteConfig.links.home} />

        <nav aria-label="Primary navigation" className="hidden items-center gap-8 md:flex">
          {marketingNavLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "text-sm transition-colors hover:text-charcoal",
                pathname === link.href
                  ? "font-medium text-charcoal"
                  : "text-muted-text"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Button variant="ghost" size="sm" asChild>
            <Link href={siteConfig.links.login}>Sign in</Link>
          </Button>
          <Button variant="primary" size="sm" asChild>
            <Link href={siteConfig.links.signup}>Get started</Link>
          </Button>
        </div>

        <button
          type="button"
          aria-expanded={open}
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          onClick={() => setOpen((prev) => !prev)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-md text-charcoal transition-colors hover:bg-beige md:hidden cursor-pointer"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.div
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="border-t border-border bg-ivory px-4 pb-5 pt-3 md:hidden"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {marketingNavLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex min-h-11 items-center rounded-md px-3 text-base transition-colors hover:bg-beige/70",
                    pathname === link.href
                      ? "font-medium text-charcoal bg-beige/50"
                      : "text-muted-text"
                  )}
                >
                  {link.label}
                </Link>
              ))}
              <div className="mt-3 flex flex-col gap-2 border-t border-border pt-3">
                <Button variant="outline" size="md" asChild className="w-full">
                  <Link href={siteConfig.links.login} onClick={() => setOpen(false)}>
                    Sign in
                  </Link>
                </Button>
                <Button variant="primary" size="md" asChild className="w-full">
                  <Link href={siteConfig.links.signup} onClick={() => setOpen(false)}>
                    Get started
                  </Link>
                </Button>
              </div>
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
