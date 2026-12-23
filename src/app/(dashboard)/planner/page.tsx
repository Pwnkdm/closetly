import type { Metadata } from "next";
import { and, asc, eq } from "drizzle-orm";
import { PageHeader } from "@/components/shared/page-header";
import { ServiceNotice } from "@/components/shared/service-notice";
import { PlannerClient } from "@/features/planner/components/planner-client";
import { requireUserOrRedirect } from "@/lib/supabase/auth";
import { ensureUserProfile } from "@/features/profile/service";
import {
  hydrateOutfits,
  listOutfits,
} from "@/features/outfit-engine/service";
import { getDb } from "@/lib/db";
import { outfitPlans, outfits } from "@/lib/db/schema";
import { isDatabaseConfigured } from "@/lib/env";
import { getTodayInTimezone } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Outfit Planner",
};

export default async function PlannerPage() {
  if (!isDatabaseConfigured()) {
    return (
      <ServiceNotice
        title="Database URL not configured"
        description="Connect DATABASE_URL to schedule outfits across your week."
      />
    );
  }

  const user = await requireUserOrRedirect("/login");
  const account = await ensureUserProfile(user);
  const timezone = account?.profile.timezone ?? "UTC";
  const todayDate = getTodayInTimezone(timezone);
  const db = getDb();

  const [planRows, allOutfits] = await Promise.all([
    db
      .select({ plan: outfitPlans, outfit: outfits })
      .from(outfitPlans)
      .innerJoin(
        outfits,
        and(eq(outfitPlans.outfitId, outfits.id), eq(outfits.userId, user.id))
      )
      .where(eq(outfitPlans.userId, user.id))
      .orderBy(asc(outfitPlans.plannedDate)),
    listOutfits(user.id, { limit: 50 }),
  ]);

  const hydrated = await hydrateOutfits(
    user.id,
    planRows.map((r) => r.outfit)
  );
  const map = new Map(hydrated.map((o) => [o.id, o]));

  const plans = planRows
    .map((r) => {
      const outfit = map.get(r.plan.outfitId);
      if (!outfit) return null;
      return {
        id: r.plan.id,
        userId: r.plan.userId,
        outfitId: r.plan.outfitId,
        plannedDate: r.plan.plannedDate,
        notes: r.plan.notes,
        worn: r.plan.worn,
        outfit,
        createdAt: r.plan.createdAt.toISOString(),
        updatedAt: r.plan.updatedAt.toISOString(),
      };
    })
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Schedule"
        title="Outfit Planner"
        description="Assign outfits to upcoming days in your timezone and track what you have worn."
      />
      <PlannerClient
        initialPlans={plans}
        outfits={allOutfits}
        todayDate={todayDate}
      />
    </div>
  );
}
