"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bookmark,
  CalendarPlus,
  CheckCircle2,
  RefreshCw,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { OCCASION_LABELS } from "@/config/constants";
import { CATEGORY_TO_ROLE } from "@/features/outfit-engine/domain";
import { cn } from "@/lib/utils";
import type { OutfitRecord, WardrobeItemRecord } from "@/types";

interface OutfitDetailEditorProps {
  initialOutfit: OutfitRecord;
  availableWardrobe: WardrobeItemRecord[];
  todayDate: string;
}

export function OutfitDetailEditor({
  initialOutfit,
  availableWardrobe,
  todayDate,
}: OutfitDetailEditorProps) {
  const router = useRouter();
  const [outfit, setOutfit] = useState(initialOutfit);
  const [planDate, setPlanDate] = useState(todayDate);
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  async function patchOutfit(payload: Record<string, unknown>, message: string) {
    setBusy(true);
    try {
      const res = await fetch(`/api/outfits/${outfit.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        outfit?: OutfitRecord;
        error?: string;
      };
      if (!res.ok || !json.outfit) {
        throw new Error(json.error || "Update failed.");
      }
      setOutfit(json.outfit);
      toast.success(message);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSchedule() {
    setBusy(true);
    try {
      const res = await fetch("/api/planner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ outfitId: outfit.id, plannedDate: planDate }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(json.error || "Could not schedule outfit.");
      }
      toast.success(`Scheduled for ${planDate}.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Scheduling failed.");
    } finally {
      setBusy(false);
    }
  }

  async function handleMarkWorn() {
    setBusy(true);
    try {
      const res = await fetch(`/api/outfits/${outfit.id}/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating: "worn" }),
      });
      const json = (await res.json()) as {
        outfit?: OutfitRecord;
        error?: string;
      };
      if (!res.ok || !json.outfit) {
        throw new Error(json.error || "Could not mark as worn.");
      }
      setOutfit(json.outfit);
      toast.success("Logged as worn today.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed.");
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    setBusy(true);
    try {
      const res = await fetch(`/api/outfits/${outfit.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Could not delete outfit.");
      toast.success("Outfit deleted.");
      router.push("/outfits");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed.");
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/outfits"
          className="inline-flex min-h-10 items-center gap-2 text-sm text-muted-text hover:text-charcoal"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to outfits
        </Link>
        <div className="flex items-center gap-2">
          <Button
            variant={outfit.isSaved ? "accent" : "outline"}
            size="sm"
            disabled={busy}
            onClick={() =>
              void patchOutfit(
                { isSaved: !outfit.isSaved },
                outfit.isSaved ? "Removed from saved." : "Outfit saved."
              )
            }
          >
            <Bookmark
              className={cn("h-3.5 w-3.5", outfit.isSaved && "fill-current")}
            />
            {outfit.isSaved ? "Saved" : "Save"}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setConfirmDelete(true)}
            className="text-danger hover:bg-danger-soft hover:text-danger"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </Button>
        </div>
      </div>

      <header className="space-y-2 border-b border-border pb-5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="olive">
            {OCCASION_LABELS[outfit.occasion] ?? outfit.occasion}
          </Badge>
          {outfit.wearCount > 0 ? (
            <span className="text-xs text-muted-text">
              Worn {outfit.wearCount}×
            </span>
          ) : null}
        </div>
        <h1 className="font-editorial text-3xl font-normal text-charcoal sm:text-4xl">
          {outfit.title}
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-text">
          {outfit.explanation}
        </p>
        {outfit.weatherSuitability ? (
          <p className="text-xs text-olive">{outfit.weatherSuitability}</p>
        ) : null}
      </header>

      {/* Pieces with swap & remove */}
      <section className="space-y-3">
        <h2 className="font-editorial text-xl text-charcoal">
          Pieces in this outfit
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {outfit.items.map((entry) => {
            const alternatives = availableWardrobe.filter(
              (item) =>
                item.category === entry.item.category &&
                item.id !== entry.wardrobeItemId
            );

            return (
              <div
                key={entry.id}
                className="flex flex-col gap-3 rounded-xl border border-border bg-white p-3.5"
              >
                <div className="flex items-start gap-3">
                  <Link
                    href={`/wardrobe/${entry.wardrobeItemId}`}
                    className="relative h-24 w-[72px] shrink-0 overflow-hidden rounded-md border border-border bg-ivory"
                  >
                    {entry.item.imageUrl ? (
                      <Image
                        src={entry.item.imageUrl}
                        alt={entry.item.name}
                        fill
                        sizes="72px"
                        className="object-cover"
                      />
                    ) : null}
                  </Link>
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="text-[10px] font-medium uppercase tracking-[0.1em] text-olive">
                      {entry.role}
                    </p>
                    <p className="truncate text-sm font-medium text-charcoal">
                      {entry.item.name}
                    </p>
                    <p className="text-xs text-muted-text">
                      {entry.item.primaryColor} · {entry.item.subcategory}
                    </p>
                  </div>
                  {outfit.items.length > 1 ? (
                    <button
                      type="button"
                      disabled={busy}
                      aria-label={`Remove ${entry.item.name}`}
                      onClick={() =>
                        void patchOutfit(
                          { removeItemId: entry.wardrobeItemId },
                          "Piece removed."
                        )
                      }
                      className="flex h-8 w-8 items-center justify-center rounded-full text-taupe hover:bg-beige hover:text-charcoal cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  ) : null}
                </div>

                {alternatives.length > 0 ? (
                  <Select
                    disabled={busy}
                    onValueChange={(newId) => {
                      const picked = alternatives.find((a) => a.id === newId);
                      if (!picked) return;
                      void patchOutfit(
                        {
                          replaceItem: {
                            oldItemId: entry.wardrobeItemId,
                            newItemId: newId,
                            role: CATEGORY_TO_ROLE[picked.category],
                          },
                        },
                        `Swapped for ${picked.name}.`
                      );
                    }}
                  >
                    <SelectTrigger className="h-9 text-xs">
                      <RefreshCw className="mr-1.5 h-3 w-3 text-taupe" />
                      <SelectValue placeholder="Replace this piece..." />
                    </SelectTrigger>
                    <SelectContent>
                      {alternatives.map((alt) => (
                        <SelectItem key={alt.id} value={alt.id}>
                          {alt.name} ({alt.primaryColor})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : null}
              </div>
            );
          })}
        </div>
      </section>

      {/* Actions: wear + schedule */}
      <section className="flex flex-col gap-4 rounded-xl border border-border bg-beige/45 p-5 sm:flex-row sm:items-end sm:justify-between">
        <Button
          variant="primary"
          disabled={busy}
          onClick={() => void handleMarkWorn()}
        >
          <CheckCircle2 className="h-4 w-4" />
          Mark as worn today
        </Button>

        <div className="flex flex-wrap items-end gap-2">
          <div className="space-y-1">
            <label
              htmlFor="plan-date"
              className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted-text"
            >
              Add to planner
            </label>
            <Input
              id="plan-date"
              type="date"
              value={planDate}
              onChange={(e) => setPlanDate(e.target.value)}
              className="w-[165px]"
            />
          </div>
          <Button
            variant="outline"
            disabled={busy || !planDate}
            onClick={() => void handleSchedule()}
          >
            <CalendarPlus className="h-4 w-4" />
            Schedule
          </Button>
        </div>
      </section>

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="Delete this outfit?"
        description="This removes the outfit and any planner entries referencing it. Your underlying wardrobe garments remain untouched."
        confirmLabel="Delete outfit"
        destructive
        loading={busy}
        onConfirm={handleDelete}
      />
    </div>
  );
}
