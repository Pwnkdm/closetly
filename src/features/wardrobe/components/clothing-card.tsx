import Image from "next/image";
import Link from "next/link";
import { Shirt, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { CATEGORY_LABELS, ITEM_STATUS_LABELS } from "@/config/constants";
import { cn } from "@/lib/utils";
import type { WardrobeItemRecord } from "@/types";

interface ClothingCardProps {
  item: WardrobeItemRecord;
  href?: string;
  compact?: boolean;
  className?: string;
}

export function ClothingCard({
  item,
  href,
  compact = false,
  className,
}: ClothingCardProps) {
  const content = (
    <article
      className={cn(
        "group flex flex-col overflow-hidden rounded-lg border border-border bg-white transition-colors hover:border-border-strong",
        className
      )}
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-ivory">
        {item.imageUrl ? (
          <Image
            src={item.imageUrl}
            alt={`${item.name} — ${item.primaryColor} ${item.subcategory}`}
            fill
            sizes={
              compact
                ? "(max-width: 640px) 42vw, 180px"
                : "(max-width: 640px) 48vw, (max-width: 1024px) 32vw, 260px"
            }
            className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-taupe">
            <Shirt className="h-8 w-8" strokeWidth={1.3} />
          </div>
        )}

        {item.status !== "available" ? (
          <div className="absolute left-2 top-2">
            <Badge variant={item.status === "laundry" ? "warning" : "beige"}>
              {ITEM_STATUS_LABELS[item.status]}
            </Badge>
          </div>
        ) : null}

        {item.aiAnalyzed && !compact ? (
          <div
            title="AI analyzed"
            className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-olive shadow-[var(--shadow-subtle)]"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="sr-only">AI analyzed</span>
          </div>
        ) : null}
      </div>

      <div className={cn("space-y-0.5 p-3", compact && "p-2.5")}>
        <h3
          className={cn(
            "truncate font-medium text-charcoal",
            compact ? "text-xs" : "text-sm"
          )}
        >
          {item.name}
        </h3>
        <p className="truncate text-[11px] text-muted-text">
          {CATEGORY_LABELS[item.category]} · {item.primaryColor}
        </p>
      </div>
    </article>
  );

  if (href) {
    return (
      <Link href={href} className="block focus-visible:outline-none">
        {content}
      </Link>
    );
  }

  return content;
}
