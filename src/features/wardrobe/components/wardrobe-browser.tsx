"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Search, Shirt, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FormField } from "@/components/shared/form-field";
import { EmptyState } from "@/components/shared/empty-state";
import { ServiceNotice } from "@/components/shared/service-notice";
import { ClothingCard } from "./clothing-card";
import { ImageUploader, type UploadedImageResult } from "./image-uploader";
import {
  CATEGORY_LABELS,
  CATEGORY_SUBCATEGORIES,
  COLOR_PALETTE_OPTIONS,
  ITEM_STATUSES,
  ITEM_STATUS_LABELS,
  WARDROBE_CATEGORIES,
  type WardrobeCategory,
} from "@/config/constants";
import { cn } from "@/lib/utils";
import type { WardrobeItemRecord } from "@/types";

interface WardrobeBrowserProps {
  initialItems: WardrobeItemRecord[];
  geminiConfigured: boolean;
}

export function WardrobeBrowser({
  initialItems,
  geminiConfigured,
}: WardrobeBrowserProps) {
  const router = useRouter();
  const [items, setItems] = useState<WardrobeItemRecord[]>(initialItems);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [status, setStatus] = useState<string>("all");
  const [color, setColor] = useState<string>("all");

  const [addOpen, setAddOpen] = useState(false);
  const [uploadedQueue, setUploadedQueue] = useState<UploadedImageResult[]>([]);
  const [name, setName] = useState("");
  const [newCategory, setNewCategory] = useState<WardrobeCategory>("tops");
  const [subcategory, setSubcategory] = useState("Shirt");
  const [primaryColor, setPrimaryColor] = useState("White");
  const [runAi, setRunAi] = useState(geminiConfigured);
  const [saving, setSaving] = useState(false);

  const filtered = items.filter((item) => {
    if (category !== "all" && item.category !== category) return false;
    if (status !== "all" && item.status !== status) return false;
    if (
      color !== "all" &&
      item.primaryColor.toLowerCase() !== color.toLowerCase()
    ) {
      return false;
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const hay = `${item.name} ${item.subcategory} ${item.primaryColor} ${item.brand ?? ""} ${item.style ?? ""} ${item.material ?? ""}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  function resetDialog() {
    setUploadedQueue([]);
    setName("");
    setNewCategory("tops");
    setSubcategory("Shirt");
    setPrimaryColor("White");
  }

  async function handleSaveUploaded() {
    if (uploadedQueue.length === 0) {
      toast.error("Upload at least one garment photo first.");
      return;
    }

    setSaving(true);
    try {
      const createdItems: WardrobeItemRecord[] = [];

      for (const upload of uploadedQueue) {
        const defaultName =
          uploadedQueue.length === 1 && name.trim()
            ? name.trim()
            : upload.fileName.replace(/\.[^/.]+$/, "").replace(/[-_]+/g, " ") ||
              `${primaryColor} ${subcategory}`;

        const createRes = await fetch("/api/wardrobe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: defaultName,
            category: newCategory,
            subcategory,
            primaryColor,
            secondaryColors: [],
            seasons: ["all_season"],
            status: "available",
            imagePath: upload.imagePath,
          }),
        });
        const createdJson = (await createRes.json()) as {
          item?: WardrobeItemRecord;
          error?: string;
        };
        if (!createRes.ok || !createdJson.item) {
          throw new Error(createdJson.error || "Could not save garment.");
        }

        let finalItem = createdJson.item;

        if (runAi && geminiConfigured) {
          toast.loading(`Analyzing "${finalItem.name}"...`, {
            id: `ai-${finalItem.id}`,
          });
          const aiRes = await fetch(`/api/wardrobe/${finalItem.id}/analyze`, {
            method: "POST",
          });
          const aiJson = (await aiRes.json()) as {
            item?: WardrobeItemRecord;
            error?: string;
          };
          if (aiRes.ok && aiJson.item) {
            finalItem = aiJson.item;
            toast.success(`Analyzed "${finalItem.name}".`, {
              id: `ai-${createdJson.item.id}`,
            });
          } else {
            toast.error(
              aiJson.error || "AI analysis unavailable; saved for manual review.",
              { id: `ai-${createdJson.item.id}` }
            );
          }
        }

        createdItems.push(finalItem);
      }

      setItems((prev) => [...createdItems, ...prev]);
      toast.success(
        createdItems.length === 1
          ? "Added piece to your wardrobe."
          : `Added ${createdItems.length} pieces to your wardrobe.`
      );
      setAddOpen(false);
      resetDialog();
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not add items.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-taupe"
            aria-hidden="true"
          />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search pieces, colors, materials..."
            className="pl-10"
            aria-label="Search wardrobe"
          />
        </div>
        <div className="flex items-center gap-2">
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="w-[140px]" aria-label="Filter by availability">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {ITEM_STATUSES.map((s) => (
                <SelectItem key={s} value={s}>
                  {ITEM_STATUS_LABELS[s]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={color} onValueChange={setColor}>
            <SelectTrigger className="w-[130px]" aria-label="Filter by color">
              <SelectValue placeholder="Color" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All colors</SelectItem>
              {COLOR_PALETTE_OPTIONS.map((c) => (
                <SelectItem key={c.name} value={c.name}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button onClick={() => setAddOpen(true)} className="shrink-0">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Add piece</span>
            <span className="sm:hidden">Add</span>
          </Button>
        </div>
      </div>

      {/* Category pill strip (horizontal scroll on mobile) */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        <button
          type="button"
          onClick={() => setCategory("all")}
          className={cn(
            "min-h-9 shrink-0 rounded-full border px-4 text-xs font-medium transition-colors cursor-pointer",
            category === "all"
              ? "border-charcoal bg-charcoal text-ivory"
              : "border-border-strong bg-white text-charcoal hover:bg-beige/60"
          )}
        >
          All ({items.length})
        </button>
        {WARDROBE_CATEGORIES.map((cat) => {
          const count = items.filter((i) => i.category === cat).length;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={cn(
                "min-h-9 shrink-0 rounded-full border px-4 text-xs font-medium transition-colors cursor-pointer",
                category === cat
                  ? "border-charcoal bg-charcoal text-ivory"
                  : "border-border-strong bg-white text-charcoal hover:bg-beige/60"
              )}
            >
              {CATEGORY_LABELS[cat]} ({count})
            </button>
          );
        })}
      </div>

      {/* Grid or empty state */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={Shirt}
          title={
            items.length === 0
              ? "Your wardrobe is waiting"
              : "No garments match those filters"
          }
          description={
            items.length === 0
              ? "Upload a few shirts, trousers, outerwear, or shoes you already wear to start building personalized outfits."
              : "Try clearing your search or switching category filters."
          }
          action={
            items.length === 0 ? (
              <Button onClick={() => setAddOpen(true)}>
                <Plus className="h-4 w-4" />
                Add your first piece
              </Button>
            ) : (
              <Button
                variant="outline"
                onClick={() => {
                  setSearch("");
                  setCategory("all");
                  setStatus("all");
                  setColor("all");
                }}
              >
                Clear filters
              </Button>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {filtered.map((item) => (
            <ClothingCard
              key={item.id}
              item={item}
              href={`/wardrobe/${item.id}`}
            />
          ))}
        </div>
      )}

      {/* Add item dialog */}
      <Dialog
        open={addOpen}
        onOpenChange={(open) => {
          setAddOpen(open);
          if (!open) resetDialog();
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add to your wardrobe</DialogTitle>
            <DialogDescription>
              Upload clear photos on a neutral background. You can edit every
              detected detail afterward.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <ImageUploader
              multiple
              label="Drop garment photos or tap to capture"
              onUploaded={(results) =>
                setUploadedQueue((prev) => [...prev, ...results])
              }
            />

            {uploadedQueue.length > 0 ? (
              <div className="space-y-3 rounded-lg border border-border bg-white p-3.5">
                <p className="text-xs font-medium text-olive">
                  {uploadedQueue.length} photo
                  {uploadedQueue.length === 1 ? "" : "s"} ready to catalog
                </p>

                {uploadedQueue.length === 1 ? (
                  <FormField label="Piece name (optional)" htmlFor="add-name">
                    <Input
                      id="add-name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Navy Oxford Shirt"
                    />
                  </FormField>
                ) : null}

                <div className="grid gap-3 sm:grid-cols-3">
                  <FormField label="Category">
                    <Select
                      value={newCategory}
                      onValueChange={(v) => {
                        const cat = v as WardrobeCategory;
                        setNewCategory(cat);
                        setSubcategory(CATEGORY_SUBCATEGORIES[cat][0] ?? "Other");
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {WARDROBE_CATEGORIES.map((cat) => (
                          <SelectItem key={cat} value={cat}>
                            {CATEGORY_LABELS[cat]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormField>

                  <FormField label="Type">
                    <Select value={subcategory} onValueChange={setSubcategory}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORY_SUBCATEGORIES[newCategory].map((sub) => (
                          <SelectItem key={sub} value={sub}>
                            {sub}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormField>

                  <FormField label="Color">
                    <Select value={primaryColor} onValueChange={setPrimaryColor}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {COLOR_PALETTE_OPTIONS.map((c) => (
                          <SelectItem key={c.name} value={c.name}>
                            {c.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormField>
                </div>

                {geminiConfigured ? (
                  <label className="flex min-h-10 cursor-pointer items-center gap-2.5 text-xs text-charcoal">
                    <input
                      type="checkbox"
                      checked={runAi}
                      onChange={(e) => setRunAi(e.target.checked)}
                      className="h-4 w-4 accent-olive"
                    />
                    <Sparkles className="h-3.5 w-3.5 text-olive" />
                    Automatically analyze with AI vision
                  </label>
                ) : (
                  <ServiceNotice
                    title="Manual cataloging active"
                    description="Add GEMINI_API_KEY on the server to enable automatic garment recognition."
                  />
                )}
              </div>
            ) : null}

            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="outline"
                disabled={saving}
                onClick={() => setAddOpen(false)}
              >
                Cancel
              </Button>
              <Button
                disabled={saving || uploadedQueue.length === 0}
                onClick={() => void handleSaveUploaded()}
              >
                {saving ? "Saving..." : "Save to wardrobe"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
