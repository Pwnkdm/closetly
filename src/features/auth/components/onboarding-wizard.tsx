"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/shared/form-field";
import {
  COLOR_PALETTE_OPTIONS,
  FIT_PREFERENCES,
  OCCASIONS,
  OCCASION_LABELS,
  STYLE_OPTIONS,
} from "@/config/constants";
import { cn } from "@/lib/utils";

interface OnboardingWizardProps {
  initialName: string;
}

export function OnboardingWizard({ initialName }: OnboardingWizardProps) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);

  const [fullName, setFullName] = useState(initialName);
  const [locationCity, setLocationCity] = useState("");
  const [locationCountry, setLocationCountry] = useState("");
  const [preferredStyles, setPreferredStyles] = useState<string[]>([]);
  const [favoriteColors, setFavoriteColors] = useState<string[]>([]);
  const [preferredOccasions, setPreferredOccasions] = useState<string[]>([]);
  const [fitPreference, setFitPreference] = useState<string>("");

  function toggleValue(list: string[], value: string, setter: (v: string[]) => void) {
    setter(
      list.includes(value) ? list.filter((item) => item !== value) : [...list, value]
    );
  }

  async function completeOnboarding() {
    setSaving(true);
    try {
      const tz =
        Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
      const res = await fetch("/api/profile/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim() || "Member",
          locationCity: locationCity.trim() || null,
          locationCountry: locationCountry.trim() || null,
          timezone: tz,
          preferredStyles,
          favoriteColors,
          preferredOccasions,
          fitPreference: fitPreference || null,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(json.error || "Could not save onboarding preferences.");
      }
      toast.success("Your style profile is ready.");
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl space-y-8 py-4 sm:py-8">
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs text-muted-text">
          <span className="uppercase tracking-[0.14em] text-olive font-medium">
            Step {step} of 3
          </span>
          <button
            type="button"
            onClick={() => void completeOnboarding()}
            className="text-muted-text underline underline-offset-4 hover:text-charcoal cursor-pointer"
          >
            Skip for now
          </button>
        </div>
        <div className="h-1 w-full overflow-hidden rounded-full bg-beige">
          <div
            className="h-full bg-olive transition-all duration-300"
            style={{ width: `${(step / 3) * 100}%` }}
          />
        </div>
      </div>

      {step === 1 ? (
        <div className="space-y-6">
          <div className="space-y-1.5">
            <h1 className="font-editorial text-3xl text-charcoal sm:text-4xl">
              Let&apos;s tailor Closetly to you
            </h1>
            <p className="text-sm text-muted-text">
              Add your name and optional city for weather-aware outfit
              recommendations.
            </p>
          </div>
          <div className="space-y-4">
            <FormField label="Your name" htmlFor="onboard-name">
              <Input
                id="onboard-name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Alex Mercer"
              />
            </FormField>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="City (optional)" htmlFor="onboard-city">
                <Input
                  id="onboard-city"
                  value={locationCity}
                  onChange={(e) => setLocationCity(e.target.value)}
                  placeholder="London"
                />
              </FormField>
              <FormField label="Country (optional)" htmlFor="onboard-country">
                <Input
                  id="onboard-country"
                  value={locationCountry}
                  onChange={(e) => setLocationCountry(e.target.value)}
                  placeholder="United Kingdom"
                />
              </FormField>
            </div>
          </div>
        </div>
      ) : null}

      {step === 2 ? (
        <div className="space-y-6">
          <div className="space-y-1.5">
            <h1 className="font-editorial text-3xl text-charcoal sm:text-4xl">
              Your style & palette
            </h1>
            <p className="text-sm text-muted-text">
              Select the aesthetics and tones you naturally gravitate toward.
            </p>
          </div>

          <div className="space-y-3">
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
                    onClick={() =>
                      toggleValue(preferredStyles, style, setPreferredStyles)
                    }
                    className={cn(
                      "inline-flex min-h-10 items-center gap-1.5 rounded-full border px-4 text-xs font-medium transition-colors cursor-pointer",
                      selected
                        ? "border-charcoal bg-charcoal text-ivory"
                        : "border-border-strong bg-white text-charcoal hover:bg-beige/60"
                    )}
                  >
                    {selected ? <Check className="h-3.5 w-3.5" /> : null}
                    {style}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-medium uppercase tracking-[0.08em] text-muted-text">
              Favorite colors
            </p>
            <div className="flex flex-wrap gap-2">
              {COLOR_PALETTE_OPTIONS.map((color) => {
                const selected = favoriteColors.includes(color.name);
                return (
                  <button
                    key={color.name}
                    type="button"
                    onClick={() =>
                      toggleValue(favoriteColors, color.name, setFavoriteColors)
                    }
                    className={cn(
                      "inline-flex min-h-10 items-center gap-2 rounded-full border px-3.5 text-xs font-medium transition-colors cursor-pointer",
                      selected
                        ? "border-olive bg-olive-soft text-olive-dark"
                        : "border-border-strong bg-white text-charcoal hover:bg-beige/60"
                    )}
                  >
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-charcoal/15"
                      style={{ backgroundColor: color.hex }}
                    />
                    {color.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}

      {step === 3 ? (
        <div className="space-y-6">
          <div className="space-y-1.5">
            <h1 className="font-editorial text-3xl text-charcoal sm:text-4xl">
              How you dress most days
            </h1>
            <p className="text-sm text-muted-text">
              Optional—helps your AI stylist prioritize the right occasions and fit.
            </p>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-medium uppercase tracking-[0.08em] text-muted-text">
              Preferred occasions
            </p>
            <div className="flex flex-wrap gap-2">
              {OCCASIONS.filter((o) => o !== "custom").map((occasion) => {
                const selected = preferredOccasions.includes(occasion);
                return (
                  <button
                    key={occasion}
                    type="button"
                    onClick={() =>
                      toggleValue(
                        preferredOccasions,
                        occasion,
                        setPreferredOccasions
                      )
                    }
                    className={cn(
                      "inline-flex min-h-10 items-center gap-1.5 rounded-full border px-4 text-xs font-medium transition-colors cursor-pointer",
                      selected
                        ? "border-charcoal bg-charcoal text-ivory"
                        : "border-border-strong bg-white text-charcoal hover:bg-beige/60"
                    )}
                  >
                    {OCCASION_LABELS[occasion]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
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
                      "inline-flex min-h-10 items-center rounded-full border px-4 text-xs font-medium transition-colors cursor-pointer",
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
        </div>
      ) : null}

      <div className="flex items-center justify-between gap-3 border-t border-border pt-6">
        <Button
          variant="outline"
          disabled={step === 1 || saving}
          onClick={() => setStep((s) => Math.max(1, s - 1))}
        >
          Back
        </Button>
        {step < 3 ? (
          <Button onClick={() => setStep((s) => Math.min(3, s + 1))}>
            Continue
            <ArrowRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button disabled={saving} onClick={() => void completeOnboarding()}>
            {saving ? "Saving..." : "Enter my wardrobe"}
            <ArrowRight className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
}
