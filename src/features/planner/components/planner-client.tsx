"use client";

import { useState } from "react";
import Link from "next/link";
import { addDays, format, startOfWeek } from "date-fns";
import {
  CalendarPlus,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/shared/form-field";
import { cn } from "@/lib/utils";
import type { OutfitPlanRecord, OutfitRecord } from "@/types";

interface PlannerClientProps {
  initialPlans: OutfitPlanRecord[];
  outfits: OutfitRecord[];
  todayDate: string;
}

export function PlannerClient({
  initialPlans,
  outfits,
  todayDate,
}: PlannerClientProps) {
  const [plans, setPlans] = useState(initialPlans);
  const [weekStart, setWeekStart] = useState(() =>
    startOfWeek(new Date(`${todayDate}T12:00:00`), { weekStartsOn: 1 })
  );
  const [assignDate, setAssignDate] = useState<string | null>(null);
  const [selectedOutfitId, setSelectedOutfitId] = useState<string>(
    outfits[0]?.id ?? ""
  );
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);

  const days = Array.from({ length: 7 }).map((_, idx) => {
    const d = addDays(weekStart, idx);
    return {
      iso: format(d, "yyyy-MM-dd"),
      weekday: format(d, "EEE"),
      dayNum: format(d, "d"),
      monthLabel: format(d, "MMM"),
    };
  });

  async function handleAssign() {
    if (!assignDate || !selectedOutfitId) return;
    setBusy(true);
    try {
      const res = await fetch("/api/planner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          outfitId: selectedOutfitId,
          plannedDate: assignDate,
          notes: notes.trim() || null,
        }),
      });
      const json = (await res.json()) as {
        plan?: OutfitPlanRecord;
        error?: string;
      };
      if (!res.ok || !json.plan) {
        throw new Error(json.error || "Could not schedule outfit.");
      }
      setPlans((prev) => [...prev, json.plan!]);
      setAssignDate(null);
      setNotes("");
      toast.success("Outfit added to planner.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to schedule.");
    } finally {
      setBusy(false);
    }
  }

  async function handleMarkWorn(plan: OutfitPlanRecord) {
    setBusy(true);
    try {
      const res = await fetch(`/api/planner/${plan.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ worn: true }),
      });
      if (!res.ok) throw new Error("Could not update plan.");
      setPlans((prev) =>
        prev.map((p) => (p.id === plan.id ? { ...p, worn: true } : p))
      );
      toast.success("Marked as worn and logged to history.");
    } catch {
      toast.error("Update failed.");
    } finally {
      setBusy(false);
    }
  }

  async function handleDeletePlan(planId: string) {
    setBusy(true);
    try {
      const res = await fetch(`/api/planner/${planId}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setPlans((prev) => prev.filter((p) => p.id !== planId));
      toast.success("Removed from schedule.");
    } catch {
      toast.error("Could not remove plan.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <p className="font-editorial text-xl text-charcoal">
          {format(weekStart, "MMMM yyyy")}
        </p>
        <div className="flex items-center gap-1.5">
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="Previous week"
            onClick={() => setWeekStart((d) => addDays(d, -7))}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              setWeekStart(
                startOfWeek(new Date(`${todayDate}T12:00:00`), {
                  weekStartsOn: 1,
                })
              )
            }
          >
            Today
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="Next week"
            onClick={() => setWeekStart((d) => addDays(d, 7))}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-7">
        {days.map((day) => {
          const dayPlans = plans.filter((p) => p.plannedDate === day.iso);
          const isToday = day.iso === todayDate;

          return (
            <section
              key={day.iso}
              className={cn(
                "flex min-h-[170px] flex-col gap-3 rounded-xl border bg-white p-3.5",
                isToday ? "border-olive bg-olive-soft/25" : "border-border"
              )}
            >
              <div className="flex items-center justify-between border-b border-border/70 pb-2">
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-muted-text">
                    {day.weekday}
                  </p>
                  <p className="font-editorial text-xl text-charcoal">
                    {day.dayNum}{" "}
                    <span className="font-sans text-[11px] text-taupe">
                      {day.monthLabel}
                    </span>
                  </p>
                </div>
                {isToday ? <Badge variant="olive">Today</Badge> : null}
              </div>

              <div className="flex-1 space-y-2">
                {dayPlans.map((plan) => (
                  <div
                    key={plan.id}
                    className="space-y-2 rounded-lg border border-border bg-ivory p-2.5 text-xs"
                  >
                    <Link
                      href={`/outfits/${plan.outfitId}`}
                      className="block font-medium text-charcoal hover:text-olive"
                    >
                      {plan.outfit.title}
                    </Link>
                    {plan.notes ? (
                      <p className="text-[11px] text-muted-text">{plan.notes}</p>
                    ) : null}
                    <div className="flex items-center justify-between gap-1 pt-1">
                      {plan.worn ? (
                        <Badge variant="olive">Worn</Badge>
                      ) : (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleMarkWorn(plan)}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-olive hover:underline cursor-pointer"
                        >
                          <CheckCircle2 className="h-3 w-3" />
                          Worn
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={busy}
                        aria-label="Remove planned outfit"
                        onClick={() => void handleDeletePlan(plan.id)}
                        className="text-taupe hover:text-danger cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-center border border-dashed border-border text-xs text-muted-text"
                onClick={() => setAssignDate(day.iso)}
              >
                <CalendarPlus className="h-3.5 w-3.5" />
                Assign
              </Button>
            </section>
          );
        })}
      </div>

      <Dialog
        open={Boolean(assignDate)}
        onOpenChange={(open) => {
          if (!open) setAssignDate(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Schedule outfit</DialogTitle>
            <DialogDescription>
              Assign an outfit from your library to {assignDate}.
            </DialogDescription>
          </DialogHeader>

          {outfits.length === 0 ? (
            <div className="space-y-4">
              <p className="text-sm text-muted-text">
                Generate or save an outfit first before scheduling it.
              </p>
              <Button asChild className="w-full">
                <Link href="/outfits">Go to Outfits</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <FormField label="Select outfit">
                <Select
                  value={selectedOutfitId}
                  onValueChange={setSelectedOutfitId}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Choose outfit" />
                  </SelectTrigger>
                  <SelectContent>
                    {outfits.map((outfit) => (
                      <SelectItem key={outfit.id} value={outfit.id}>
                        {outfit.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormField>

              <FormField label="Notes (optional)" htmlFor="plan-notes">
                <Input
                  id="plan-notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Client meeting, evening flight..."
                />
              </FormField>

              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setAssignDate(null)}>
                  Cancel
                </Button>
                <Button
                  disabled={busy || !selectedOutfitId}
                  onClick={() => void handleAssign()}
                >
                  {busy ? "Scheduling..." : "Schedule"}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
