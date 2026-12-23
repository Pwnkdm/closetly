"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Trash2, Check } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FormField } from "@/components/shared/form-field";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import {
  COLOR_PALETTE_OPTIONS,
  FIT_PREFERENCES,
  OCCASIONS,
  OCCASION_LABELS,
  STYLE_OPTIONS,
} from "@/config/constants";
import { cn } from "@/lib/utils";
import type { ProfileRecord, UserPreferencesRecord } from "@/types";

interface ProfileSettingsClientProps {
  profile: ProfileRecord;
  preferences: UserPreferencesRecord;
  section: "profile" | "settings";
}

export function ProfileSettingsClient({
  profile,
  preferences,
  section,
}: ProfileSettingsClientProps) {
  const router = useRouter();
  const [fullName, setFullName] = useState(profile.fullName ?? "");
  const [locationCity, setLocationCity] = useState(profile.locationCity ?? "");
  const [locationCountry, setLocationCountry] = useState(
    profile.locationCountry ?? ""
  );
  const [timezone, setTimezone] = useState(profile.timezone || "UTC");
  const [preferredStyles, setPreferredStyles] = useState<string[]>(
    preferences.preferredStyles
  );
  const [favoriteColors, setFavoriteColors] = useState<string[]>(
    preferences.favoriteColors
  );
  const [preferredOccasions, setPreferredOccasions] = useState<string[]>(
    preferences.preferredOccasions
  );
  const [fitPreference, setFitPreference] = useState(
    preferences.fitPreference ?? ""
  );
  const [weatherUnit, setWeatherUnit] = useState<"celsius" | "fahrenheit">(
    preferences.weatherUnit
  );
  const [emailNotifications, setEmailNotifications] = useState(
    preferences.emailNotifications
  );
  const [dailyDigestEnabled, setDailyDigestEnabled] = useState(
    preferences.dailyDigestEnabled
  );

  const [saving, setSaving] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  function toggle(list: string[], value: string, setter: (v: string[]) => void) {
    setter(
      list.includes(value)
        ? list.filter((entry) => entry !== value)
        : [...list, value]
    );
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim() || undefined,
          locationCity: locationCity.trim() || null,
          locationCountry: locationCountry.trim() || null,
          timezone: timezone.trim() || "UTC",
          preferredStyles,
          favoriteColors,
          preferredOccasions,
          fitPreference: fitPreference || null,
          weatherUnit,
          emailNotifications,
          dailyDigestEnabled,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(json.error || "Could not update preferences.");
      }
      toast.success("Changes saved.");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteAccount() {
    setDeleting(true);
    try {
      const res = await fetch("/api/profile/delete", { method: "DELETE" });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(json.error || "Could not delete account.");
      }
      toast.success("Account deleted.");
      router.push("/");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed.");
      setDeleting(false);
    }
  }

  if (section === "settings") {
    return (
      <div className="max-w-2xl space-y-8">
        <form onSubmit={handleSave} className="space-y-6 rounded-xl border border-border bg-white p-6">
          <h2 className="font-editorial text-2xl text-charcoal">
            Preferences & notifications
          </h2>

          <FormField label="Weather temperature unit">
            <Select
              value={weatherUnit}
              onValueChange={(v) => setWeatherUnit(v as "celsius" | "fahrenheit")}
            >
              <SelectTrigger className="max-w-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="celsius">Celsius (°C)</SelectItem>
                <SelectItem value="fahrenheit">Fahrenheit (°F)</SelectItem>
              </SelectContent>
            </Select>
          </FormField>

          <FormField
            label="Timezone"
            htmlFor="settings-tz"
            hint="Used for your daily OOTD and weekly outfit planner."
          >
            <Input
              id="settings-tz"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="max-w-xs"
            />
          </FormField>

          <div className="space-y-4 border-t border-border pt-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-charcoal">
                  Email notifications
                </p>
                <p className="text-xs text-muted-text">
                  Receive account updates and onboarding messages.
                </p>
              </div>
              <Switch
                checked={emailNotifications}
                onCheckedChange={setEmailNotifications}
                aria-label="Toggle email notifications"
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-charcoal">
                  Daily style digest
                </p>
                <p className="text-xs text-muted-text">
                  Opt in to morning OOTD reminders when email delivery is enabled.
                </p>
              </div>
              <Switch
                checked={dailyDigestEnabled}
                onCheckedChange={setDailyDigestEnabled}
                aria-label="Toggle daily style digest"
              />
            </div>
          </div>

          <div className="pt-2">
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save settings"}
            </Button>
          </div>
        </form>

        <section className="space-y-4 rounded-xl border border-border bg-white p-6">
          <div className="space-y-1">
            <h2 className="font-editorial text-2xl text-charcoal">
              Export your personal data
            </h2>
            <p className="text-sm text-muted-text">
              Download a JSON archive of your profile, wardrobe metadata,
              outfits, planner history, and AI stylist conversations.
            </p>
          </div>
          <Button variant="outline" asChild>
            <a href="/api/profile/export" download>
              <Download className="h-4 w-4" />
              Download JSON export
            </a>
          </Button>
        </section>

        <section className="space-y-4 rounded-xl border border-danger/25 bg-danger-soft/45 p-6">
          <div className="space-y-1">
            <h2 className="font-editorial text-2xl text-charcoal">
              Delete account
            </h2>
            <p className="text-sm text-muted-text">
              Permanently remove your profile, wardrobe records, outfits,
              conversations, and all private images stored on Closetly.
            </p>
          </div>
          <Button variant="danger" onClick={() => setDeleteOpen(true)}>
            <Trash2 className="h-4 w-4" />
            Delete my account
          </Button>
        </section>

        <ConfirmDialog
          open={deleteOpen}
          onOpenChange={setDeleteOpen}
          title="Permanently delete your account?"
          description="This cannot be undone. Every garment photo, saved outfit, planner entry, and conversation will be erased immediately."
          confirmLabel="Delete permanently"
          destructive
          loading={deleting}
          onConfirm={handleDeleteAccount}
        />
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="max-w-2xl space-y-8">
      <section className="space-y-4 rounded-xl border border-border bg-white p-6">
        <h2 className="font-editorial text-2xl text-charcoal">Identity & location</h2>
        <FormField label="Full name" htmlFor="prof-name">
          <Input
            id="prof-name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
        </FormField>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="City" htmlFor="prof-city">
            <Input
              id="prof-city"
              value={locationCity}
              onChange={(e) => setLocationCity(e.target.value)}
              placeholder="London"
            />
          </FormField>
          <FormField label="Country" htmlFor="prof-country">
            <Input
              id="prof-country"
              value={locationCountry}
              onChange={(e) => setLocationCountry(e.target.value)}
              placeholder="United Kingdom"
            />
          </FormField>
        </div>
      </section>

      <section className="space-y-5 rounded-xl border border-border bg-white p-6">
        <h2 className="font-editorial text-2xl text-charcoal">Style preferences</h2>

        <div className="space-y-2.5">
          <p className="text-xs font-medium uppercase tracking-[0.08em] text-muted-text">
            Preferred styles
          </p>
          <div className="flex flex-wrap gap-2">
            {STYLE_OPTIONS.map((style) => {
              const selected = preferredStyles.includes(style);
              return (
                <button
                  key={style}
                  type="button"
                  onClick={() => toggle(preferredStyles, style, setPreferredStyles)}
                  className={cn(
                    "inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium transition-colors cursor-pointer",
                    selected
                      ? "border-charcoal bg-charcoal text-ivory"
                      : "border-border-strong bg-white text-charcoal hover:bg-beige/60"
                  )}
                >
                  {selected ? <Check className="h-3 w-3" /> : null}
                  {style}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2.5">
          <p className="text-xs font-medium uppercase tracking-[0.08em] text-muted-text">
            Favorite colors
          </p>
          <div className="flex flex-wrap gap-2">
            {COLOR_PALETTE_OPTIONS.map((c) => {
              const selected = favoriteColors.includes(c.name);
              return (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => toggle(favoriteColors, c.name, setFavoriteColors)}
                  className={cn(
                    "inline-flex min-h-9 items-center gap-2 rounded-full border px-3.5 text-xs font-medium transition-colors cursor-pointer",
                    selected
                      ? "border-olive bg-olive-soft text-olive-dark"
                      : "border-border-strong bg-white text-charcoal hover:bg-beige/60"
                  )}
                >
                  <span
                    className="h-3 w-3 rounded-full border border-charcoal/15"
                    style={{ backgroundColor: c.hex }}
                  />
                  {c.name}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2.5">
          <p className="text-xs font-medium uppercase tracking-[0.08em] text-muted-text">
            Occasions
          </p>
          <div className="flex flex-wrap gap-2">
            {OCCASIONS.filter((o) => o !== "custom").map((occ) => {
              const selected = preferredOccasions.includes(occ);
              return (
                <button
                  key={occ}
                  type="button"
                  onClick={() =>
                    toggle(preferredOccasions, occ, setPreferredOccasions)
                  }
                  className={cn(
                    "min-h-9 rounded-full border px-3.5 text-xs font-medium transition-colors cursor-pointer",
                    selected
                      ? "border-charcoal bg-charcoal text-ivory"
                      : "border-border-strong bg-white text-charcoal hover:bg-beige/60"
                  )}
                >
                  {OCCASION_LABELS[occ]}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2.5">
          <p className="text-xs font-medium uppercase tracking-[0.08em] text-muted-text">
            Fit preference
          </p>
          <div className="flex flex-wrap gap-2">
            {FIT_PREFERENCES.map((fit) => {
              const selected = fitPreference === fit;
              return (
                <button
                  key={fit}
                  type="button"
                  onClick={() => setFitPreference(selected ? "" : fit)}
                  className={cn(
                    "min-h-9 rounded-full border px-3.5 text-xs font-medium transition-colors cursor-pointer",
                    selected
                      ? "border-olive bg-olive text-white"
                      : "border-border-strong bg-white text-charcoal hover:bg-beige/60"
                  )}
                >
                  {fit}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="flex justify-end">
        <Button type="submit" size="lg" disabled={saving}>
          {saving ? "Saving..." : "Save profile"}
        </Button>
      </div>
    </form>
  );
}
