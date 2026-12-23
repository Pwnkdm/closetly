"use client";

import Image from "next/image";
import Link from "next/link";
import {
  Bookmark,
  CheckCircle2,
  CloudSun,
  RefreshCw,
  Shirt,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { OCCASION_LABELS } from "@/config/constants";
import { cn } from "@/lib/utils";
import type { OutfitRecord } from "@/types";

interface OutfitCardProps {
  outfit: OutfitRecord;
  onToggleSave?: (outfit: OutfitRecord) => void;
  onMarkWorn?: (outfit: OutfitRecord) => void;
  onRegenerate?: () => void;
  busy?: boolean;
  compact?: boolean;
  className?: string;
}

export function OutfitCard({
  outfit,
  onToggleSave,
  onMarkWorn,
  onRegenerate,
  busy = false,
  compact = false,
  className,
}: OutfitCardProps) {
  return (
    <article
      className={cn(
        "flex flex-col gap-4 rounded-xl border border-border bg-white p-4 sm:p-5",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="olive">
              {OCCASION_LABELS[outfit.occasion] ?? outfit.occasion}
            </Badge>
            {outfit.wearCount > 0 ? (
              <span className="text-[11px] text-taupe">
                Worn {outfit.wearCount}×
              </span>
            ) : null}
          </div>
          <Link
            href={`/outfits/${outfit.id}`}
            className="block font-editorial text-xl font-normal text-charcoal transition-colors hover:text-olive sm:text-2xl"
          >
            {outfit.title}
          </Link>
        </div>

        {onToggleSave ? (
          <Button
            variant={outfit.isSaved ? "accent" : "outline"}
            size="icon"
            disabled={busy}
            aria-label={outfit.isSaved ? "Unsave outfit" : "Save outfit"}
            onClick={() => onToggleSave(outfit)}
          >
            <Bookmark
              className={cn("h-4 w-4", outfit.isSaved && "fill-current")}
            />
          </Button>
        ) : null}
      </div>

      {/* Outfit pieces grid */}
      <div
        className={cn(
          "grid gap-2 sm:gap-2.5",
          outfit.items.length <= 2
            ? "grid-cols-2"
            : outfit.items.length === 3
              ? "grid-cols-3"
              : "grid-cols-2 sm:grid-cols-4"
        )}
      >
        {outfit.items.map((entry) => (
          <Link
            key={entry.id}
            href={`/wardrobe/${entry.wardrobeItemId}`}
            className="group space-y-1.5"
          >
            <div className="relative aspect-[3/4] overflow-hidden rounded-md border border-border bg-ivory">
              {entry.item.imageUrl ? (
                <Image
                  src={entry.item.imageUrl}
                  alt={entry.item.name}
                  fill
                  sizes={compact ? "110px" : "(max-width: 640px) 30vw, 180px"}
                  className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-taupe">
                  <Shirt className="h-6 w-6" strokeWidth={1.3} />
                </div>
              )}
            </div>
            {!compact ? (
              <div className="space-y-0.5">
                <p className="truncate text-[11px] font-medium text-charcoal">
                  {entry.item.name}
                </p>
                <p className="truncate text-[10px] uppercase tracking-[0.06em] text-taupe">
                  {entry.role}
                </p>
              </div>
            ) : null}
          </Link>
        ))}
      </div>

      <p className="text-sm leading-relaxed text-muted-text">
        {outfit.explanation}
      </p>

      {outfit.weatherSuitability ? (
        <p className="flex items-start gap-2 rounded-md bg-ivory px-3 py-2 text-xs text-muted-text">
          <CloudSun className="mt-0.5 h-3.5 w-3.5 shrink-0 text-olive" />
          <span>{outfit.weatherSuitability}</span>
        </p>
      ) : null}

      {onMarkWorn || onRegenerate ? (
        <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
          {onMarkWorn ? (
            <Button
              variant="secondary"
              size="sm"
              disabled={busy}
              onClick={() => onMarkWorn(outfit)}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Mark as worn
            </Button>
          ) : null}
          {onRegenerate ? (
            <Button
              variant="outline"
              size="sm"
              disabled={busy}
              onClick={onRegenerate}
            >
              <RefreshCw className={cn("h-3.5 w-3.5", busy && "animate-spin")} />
              Regenerate
            </Button>
          ) : null}
          <Button variant="ghost" size="sm" asChild className="ml-auto">
            <Link href={`/outfits/${outfit.id}`}>Customize</Link>
          </Button>
        </div>
      ) : null}
    </article>
  );
}
