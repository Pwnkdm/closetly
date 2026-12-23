import type { Metadata } from "next";
import Link from "next/link";
import { BarChart3 } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ServiceNotice } from "@/components/shared/service-notice";
import { Button } from "@/components/ui/button";
import { requireUserOrRedirect } from "@/lib/supabase/auth";
import { listWardrobeItems } from "@/features/wardrobe/service";
import { listOutfits } from "@/features/outfit-engine/service";
import { isDatabaseConfigured } from "@/lib/env";
import { CATEGORY_LABELS, WARDROBE_CATEGORIES } from "@/config/constants";

export const metadata: Metadata = {
  title: "Wardrobe Insights",
};

export default async function InsightsPage() {
  if (!isDatabaseConfigured()) {
    return (
      <ServiceNotice
        title="Database URL not configured"
        description="Connect DATABASE_URL to view insights calculated from your actual wardrobe."
      />
    );
  }

  const user = await requireUserOrRedirect("/login");
  const [items, outfits] = await Promise.all([
    listWardrobeItems(user.id, { limit: 200 }),
    listOutfits(user.id, { limit: 100 }),
  ]);

  if (items.length === 0) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Analytics"
          title="Wardrobe Insights"
          description="Real utilization metrics calculated exclusively from your cataloged wardrobe."
        />
        <EmptyState
          icon={BarChart3}
          title="No wardrobe data yet"
          description="Upload garments and log worn outfits to see category balance, color palette distribution, and wear frequency."
          action={
            <Button asChild>
              <Link href="/wardrobe">Add your first pieces</Link>
            </Button>
          }
        />
      </div>
    );
  }

  const totalWears = items.reduce((sum, item) => sum + item.wearCount, 0);
  const availableCount = items.filter((i) => i.status === "available").length;
  const laundryCount = items.filter((i) => i.status === "laundry").length;
  const savedOutfits = outfits.filter((o) => o.isSaved).length;

  const colorCounts = new Map<string, number>();
  for (const item of items) {
    const key = item.primaryColor.trim() || "Unknown";
    colorCounts.set(key, (colorCounts.get(key) ?? 0) + 1);
  }
  const topColors = Array.from(colorCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  const mostWorn = [...items]
    .sort((a, b) => b.wearCount - a.wearCount)
    .slice(0, 5);

  const unworn = items.filter((i) => i.wearCount === 0).slice(0, 5);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Analytics"
        title="Wardrobe Insights"
        description="Real metrics from your personal wardrobe—no estimated or placeholder figures."
      />

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-border bg-white p-5">
          <p className="text-[11px] uppercase tracking-[0.1em] text-muted-text">
            Total pieces
          </p>
          <p className="mt-2 font-editorial text-4xl text-charcoal">
            {items.length}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-white p-5">
          <p className="text-[11px] uppercase tracking-[0.1em] text-muted-text">
            Available
          </p>
          <p className="mt-2 font-editorial text-4xl text-olive">
            {availableCount}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-white p-5">
          <p className="text-[11px] uppercase tracking-[0.1em] text-muted-text">
            In laundry
          </p>
          <p className="mt-2 font-editorial text-4xl text-charcoal">
            {laundryCount}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-white p-5">
          <p className="text-[11px] uppercase tracking-[0.1em] text-muted-text">
            Saved outfits
          </p>
          <p className="mt-2 font-editorial text-4xl text-charcoal">
            {savedOutfits}
          </p>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="space-y-4 rounded-xl border border-border bg-white p-6">
          <h2 className="font-editorial text-2xl text-charcoal">
            Category balance
          </h2>
          <div className="space-y-3">
            {WARDROBE_CATEGORIES.map((cat) => {
              const count = items.filter((i) => i.category === cat).length;
              const pct = Math.round((count / items.length) * 100);
              return (
                <div key={cat} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-charcoal">
                      {CATEGORY_LABELS[cat]}
                    </span>
                    <span className="text-muted-text">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-beige">
                    <div
                      className="h-full rounded-full bg-olive"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="space-y-4 rounded-xl border border-border bg-white p-6">
          <h2 className="font-editorial text-2xl text-charcoal">
            Color distribution
          </h2>
          <div className="space-y-3">
            {topColors.map(([color, count]) => {
              const pct = Math.round((count / items.length) * 100);
              return (
                <div key={color} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-charcoal">{color}</span>
                    <span className="text-muted-text">
                      {count} {count === 1 ? "piece" : "pieces"}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-beige">
                    <div
                      className="h-full rounded-full bg-charcoal"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="space-y-3 rounded-xl border border-border bg-white p-6">
          <h2 className="font-editorial text-2xl text-charcoal">
            Most worn staples
          </h2>
          <p className="text-xs text-muted-text">
            Total logged garment wears: {totalWears}
          </p>
          <ul className="divide-y divide-border pt-2">
            {mostWorn.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between py-2.5 text-sm"
              >
                <Link
                  href={`/wardrobe/${item.id}`}
                  className="text-charcoal hover:text-olive"
                >
                  {item.name}
                </Link>
                <span className="text-xs text-muted-text">
                  {item.wearCount}×
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-3 rounded-xl border border-border bg-white p-6">
          <h2 className="font-editorial text-2xl text-charcoal">
            Ready to rediscover
          </h2>
          <p className="text-xs text-muted-text">
            Pieces not yet logged as worn in Closetly.
          </p>
          {unworn.length === 0 ? (
            <p className="pt-2 text-sm text-olive">
              Every cataloged garment has been worn at least once.
            </p>
          ) : (
            <ul className="divide-y divide-border pt-2">
              {unworn.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between py-2.5 text-sm"
                >
                  <Link
                    href={`/wardrobe/${item.id}`}
                    className="text-charcoal hover:text-olive"
                  >
                    {item.name}
                  </Link>
                  <span className="text-xs text-taupe">{item.primaryColor}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
