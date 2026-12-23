"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Layers, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState } from "@/components/shared/empty-state";
import { ServiceNotice } from "@/components/shared/service-notice";
import { OutfitCard } from "./outfit-card";
import { OCCASIONS, OCCASION_LABELS, type Occasion } from "@/config/constants";
import type { OutfitRecord } from "@/types";

interface OutfitsManagerProps {
  initialOutfits: OutfitRecord[];
  openaiConfigured: boolean;
  availableCount: number;
}

export function OutfitsManager({
  initialOutfits,
  openaiConfigured,
  availableCount,
}: OutfitsManagerProps) {
  const router = useRouter();
  const [outfits, setOutfits] = useState(initialOutfits);
  const [occasion, setOccasion] = useState<Occasion>("daily");
  const [customRequest, setCustomRequest] = useState("");
  const [generating, setGenerating] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const savedOutfits = outfits.filter((o) => o.isSaved);

  async function handleGenerate() {
    setGenerating(true);
    try {
      const res = await fetch("/api/outfits/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          occasion,
          customRequest: customRequest.trim() || undefined,
        }),
      });
      const json = (await res.json()) as {
        outfit?: OutfitRecord;
        error?: string;
      };
      if (!res.ok || !json.outfit) {
        throw new Error(json.error || "Could not generate outfit.");
      }
      setOutfits((prev) => [json.outfit!, ...prev]);
      setCustomRequest("");
      toast.success("New outfit created from your wardrobe.");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Generation failed.");
    } finally {
      setGenerating(false);
    }
  }

  async function handleToggleSave(outfit: OutfitRecord) {
    setBusyId(outfit.id);
    try {
      const res = await fetch(`/api/outfits/${outfit.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isSaved: !outfit.isSaved }),
      });
      const json = (await res.json()) as {
        outfit?: OutfitRecord;
        error?: string;
      };
      if (!res.ok || !json.outfit) {
        throw new Error(json.error || "Failed to update outfit.");
      }
      setOutfits((prev) =>
        prev.map((o) => (o.id === outfit.id ? json.outfit! : o))
      );
      toast.success(json.outfit.isSaved ? "Outfit saved." : "Removed from saved.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleMarkWorn(outfit: OutfitRecord) {
    setBusyId(outfit.id);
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
        throw new Error(json.error || "Could not mark outfit as worn.");
      }
      setOutfits((prev) =>
        prev.map((o) => (o.id === outfit.id ? json.outfit! : o))
      );
      toast.success("Logged to your outfit history.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      {!openaiConfigured ? (
        <ServiceNotice
          title="OpenAI API key required for new outfit generation"
          description="Set OPENAI_API_KEY in your server environment to compose new outfits from your wardrobe."
        />
      ) : null}

      {/* Generator bar */}
      <div className="rounded-xl border border-border bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Select
            value={occasion}
            onValueChange={(v) => setOccasion(v as Occasion)}
          >
            <SelectTrigger className="sm:w-[190px]" aria-label="Select occasion">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {OCCASIONS.map((occ) => (
                <SelectItem key={occ} value={occ}>
                  {OCCASION_LABELS[occ]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Input
            value={customRequest}
            onChange={(e) => setCustomRequest(e.target.value)}
            placeholder="Optional note (e.g. include black jeans, rainy evening)"
            className="flex-1"
            aria-label="Custom styling note"
          />

          <Button
            disabled={generating || !openaiConfigured || availableCount < 2}
            onClick={() => void handleGenerate()}
            className="shrink-0"
          >
            <Sparkles className="h-4 w-4" />
            {generating ? "Styling..." : "Generate outfit"}
          </Button>
        </div>
        {availableCount < 2 ? (
          <p className="mt-2.5 text-xs text-muted-text">
            Add at least 2 available garments to your wardrobe to generate outfits.
          </p>
        ) : null}
      </div>

      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">All ({outfits.length})</TabsTrigger>
          <TabsTrigger value="saved">Saved ({savedOutfits.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="all">
          {outfits.length === 0 ? (
            <EmptyState
              icon={Layers}
              title="No outfits yet"
              description="Choose an occasion above and generate your first verified outfit from your wardrobe."
            />
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {outfits.map((outfit) => (
                <OutfitCard
                  key={outfit.id}
                  outfit={outfit}
                  busy={busyId === outfit.id}
                  onToggleSave={handleToggleSave}
                  onMarkWorn={handleMarkWorn}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="saved">
          {savedOutfits.length === 0 ? (
            <EmptyState
              icon={Layers}
              title="No saved outfits yet"
              description="Bookmark any generated combination to keep it handy for planning and future reference."
            />
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {savedOutfits.map((outfit) => (
                <OutfitCard
                  key={outfit.id}
                  outfit={outfit}
                  busy={busyId === outfit.id}
                  onToggleSave={handleToggleSave}
                  onMarkWorn={handleMarkWorn}
                />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
