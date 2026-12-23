import { Skeleton } from "@/components/ui/surface";

export function WardrobeGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div
      aria-label="Loading wardrobe items"
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 sm:gap-4"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="space-y-2.5">
          <Skeleton className="aspect-[3/4] w-full rounded-lg" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      ))}
    </div>
  );
}

export function OutfitCardSkeleton() {
  return (
    <div className="space-y-4 rounded-xl border border-border bg-white p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2 flex-1">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-6 w-2/3" />
        </div>
        <Skeleton className="h-9 w-9 rounded-full" />
      </div>
      <div className="grid grid-cols-3 gap-2">
        <Skeleton className="aspect-[3/4] rounded-md" />
        <Skeleton className="aspect-[3/4] rounded-md" />
        <Skeleton className="aspect-[3/4] rounded-md" />
      </div>
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-4/5" />
    </div>
  );
}
