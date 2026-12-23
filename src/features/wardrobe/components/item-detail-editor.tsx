"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Shirt,
  Sparkles,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FormField } from "@/components/shared/form-field";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { ServiceNotice } from "@/components/shared/service-notice";
import {
  CATEGORY_LABELS,
  CATEGORY_SUBCATEGORIES,
  ITEM_STATUSES,
  ITEM_STATUS_LABELS,
  SEASONS,
  SEASON_LABELS,
  WARDROBE_CATEGORIES,
  type ItemStatus,
  type Season,
  type WardrobeCategory,
} from "@/config/constants";
import { cn } from "@/lib/utils";
import type { WardrobeItemRecord } from "@/types";

interface ItemDetailEditorProps {
  initialItem: WardrobeItemRecord;
  openaiConfigured: boolean;
}

export function ItemDetailEditor({
  initialItem,
  openaiConfigured,
}: ItemDetailEditorProps) {
  const router = useRouter();
  const [item, setItem] = useState(initialItem);
  const [name, setName] = useState(initialItem.name);
  const [category, setCategory] = useState<WardrobeCategory>(initialItem.category);
  const [subcategory, setSubcategory] = useState(initialItem.subcategory);
  const [primaryColor, setPrimaryColor] = useState(initialItem.primaryColor);
  const [pattern, setPattern] = useState(initialItem.pattern ?? "");
  const [style, setStyle] = useState(initialItem.style ?? "");
  const [material, setMaterial] = useState(initialItem.material ?? "");
  const [brand, setBrand] = useState(initialItem.brand ?? "");
  const [notes, setNotes] = useState(initialItem.notes ?? "");
  const [status, setStatus] = useState<ItemStatus>(initialItem.status);
  const [seasons, setSeasons] = useState<Season[]>(initialItem.seasons);

  const [saving, setSaving] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  function toggleSeason(season: Season) {
    setSeasons((prev) =>
      prev.includes(season)
        ? prev.length > 1
          ? prev.filter((s) => s !== season)
          : prev
        : [...prev, season]
    );
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/wardrobe/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          category,
          subcategory,
          primaryColor,
          pattern: pattern || null,
          style: style || null,
          material: material || null,
          brand: brand || null,
          notes: notes || null,
          status,
          seasons,
        }),
      });
      const json = (await res.json()) as {
        item?: WardrobeItemRecord;
        error?: string;
      };
      if (!res.ok || !json.item) {
        throw new Error(json.error || "Failed to update garment.");
      }
      setItem(json.item);
      toast.success("Wardrobe piece updated.");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save changes.");
    } finally {
      setSaving(false);
    }
  }

  async function handleAnalyze() {
    setAnalyzing(true);
    try {
      const res = await fetch(`/api/wardrobe/${item.id}/analyze`, {
        method: "POST",
      });
      const json = (await res.json()) as {
        item?: WardrobeItemRecord;
        error?: string;
      };
      if (!res.ok || !json.item) {
        throw new Error(json.error || "AI analysis failed.");
      }
      const next = json.item;
      setItem(next);
      setName(next.name);
      setCategory(next.category);
      setSubcategory(next.subcategory);
      setPrimaryColor(next.primaryColor);
      setPattern(next.pattern ?? "");
      setStyle(next.style ?? "");
      setMaterial(next.material ?? "");
      setSeasons(next.seasons);
      toast.success("AI metadata updated. Review and adjust anything needed.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "AI analysis failed.");
    } finally {
      setAnalyzing(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      const res = await fetch(`/api/wardrobe/${item.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const json = (await res.json()) as { error?: string };
        throw new Error(json.error || "Failed to delete piece.");
      }
      toast.success("Piece removed from your wardrobe.");
      router.push("/wardrobe");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed.");
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/wardrobe"
          className="inline-flex min-h-10 items-center gap-2 text-sm text-muted-text transition-colors hover:text-charcoal"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to wardrobe
        </Link>

        <Button
          variant="outline"
          size="sm"
          onClick={() => setConfirmDelete(true)}
          className="text-danger hover:bg-danger-soft hover:text-danger"
        >
          <Trash2 className="h-4 w-4" />
          Delete piece
        </Button>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <div className="relative aspect-[3/4] overflow-hidden rounded-xl border border-border bg-white">
            {item.imageUrl ? (
              <Image
                src={item.imageUrl}
                alt={item.name}
                fill
                priority
                sizes="(max-width: 1024px) 92vw, 420px"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-taupe">
                <Shirt className="h-12 w-12" strokeWidth={1.2} />
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-white p-4">
            <div className="space-y-0.5">
              <p className="text-xs font-medium text-charcoal">AI Garment Analysis</p>
              <p className="text-[11px] text-muted-text">
                {item.aiAnalyzed
                  ? `Analyzed · confidence ${Math.round((item.aiConfidence ?? 0.8) * 100)}%`
                  : "Not yet analyzed"}
              </p>
            </div>
            <Button
              size="sm"
              variant="accent"
              disabled={analyzing || !openaiConfigured}
              onClick={() => void handleAnalyze()}
            >
              <Sparkles className="h-3.5 w-3.5" />
              {analyzing ? "Analyzing..." : item.aiAnalyzed ? "Re-analyze" : "Analyze"}
            </Button>
          </div>

          {!openaiConfigured ? (
            <ServiceNotice
              title="OpenAI vision not configured"
              description="Add OPENAI_API_KEY in your server environment to analyze this garment automatically."
            />
          ) : null}

          {item.aiNotes ? (
            <div className="rounded-lg border border-border bg-beige/40 p-4 text-xs leading-relaxed text-muted-text">
              <p className="mb-1 font-medium text-charcoal">Visual observations & note</p>
              <p>{item.aiNotes}</p>
            </div>
          ) : null}
        </div>

        <form onSubmit={handleSave} className="space-y-5 lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={status === "available" ? "olive" : "warning"}>
              {ITEM_STATUS_LABELS[status]}
            </Badge>
            <span className="text-xs text-muted-text">
              Worn {item.wearCount} {item.wearCount === 1 ? "time" : "times"}
            </span>
          </div>

          <FormField label="Piece name" htmlFor="edit-name">
            <Input
              id="edit-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </FormField>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Category">
              <Select
                value={category}
                onValueChange={(v) => {
                  const cat = v as WardrobeCategory;
                  setCategory(cat);
                  setSubcategory(CATEGORY_SUBCATEGORIES[cat][0] ?? "Other");
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {WARDROBE_CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {CATEGORY_LABELS[c]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>

            <FormField label="Subcategory">
              <Select value={subcategory} onValueChange={setSubcategory}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORY_SUBCATEGORIES[category].map((sub) => (
                    <SelectItem key={sub} value={sub}>
                      {sub}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Primary color" htmlFor="edit-color">
              <Input
                id="edit-color"
                value={primaryColor}
                onChange={(e) => setPrimaryColor(e.target.value)}
              />
            </FormField>

            <FormField label="Availability">
              <Select
                value={status}
                onValueChange={(v) => setStatus(v as ItemStatus)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ITEM_STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {ITEM_STATUS_LABELS[s]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <FormField label="Pattern" htmlFor="edit-pattern">
              <Input
                id="edit-pattern"
                value={pattern}
                onChange={(e) => setPattern(e.target.value)}
                placeholder="Solid, Striped..."
              />
            </FormField>
            <FormField label="Style" htmlFor="edit-style">
              <Input
                id="edit-style"
                value={style}
                onChange={(e) => setStyle(e.target.value)}
                placeholder="Minimalist, Classic..."
              />
            </FormField>
            <FormField label="Material" htmlFor="edit-material">
              <Input
                id="edit-material"
                value={material}
                onChange={(e) => setMaterial(e.target.value)}
                placeholder="Cotton, Wool..."
              />
            </FormField>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium uppercase tracking-[0.08em] text-muted-text">
              Season suitability
            </p>
            <div className="flex flex-wrap gap-2">
              {SEASONS.map((season) => {
                const selected = seasons.includes(season);
                return (
                  <button
                    key={season}
                    type="button"
                    onClick={() => toggleSeason(season)}
                    className={cn(
                      "min-h-9 rounded-full border px-3.5 text-xs font-medium transition-colors cursor-pointer",
                      selected
                        ? "border-charcoal bg-charcoal text-ivory"
                        : "border-border-strong bg-white text-charcoal hover:bg-beige/60"
                    )}
                  >
                    {SEASON_LABELS[season]}
                  </button>
                );
              })}
            </div>
          </div>

          <FormField label="Brand (optional)" htmlFor="edit-brand">
            <Input
              id="edit-brand"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              placeholder="Optional"
            />
          </FormField>

          <FormField label="Personal notes" htmlFor="edit-notes">
            <Textarea
              id="edit-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Fit details, tailoring notes, or styling ideas..."
            />
          </FormField>

          <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
            <Button type="submit" size="lg" disabled={saving}>
              {saving ? "Saving..." : "Save changes"}
            </Button>
          </div>
        </form>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="Remove this piece?"
        description="This permanently deletes the garment record and its private image from your wardrobe."
        confirmLabel="Delete piece"
        destructive
        loading={deleting}
        onConfirm={handleDelete}
      />
    </div>
  );
}
