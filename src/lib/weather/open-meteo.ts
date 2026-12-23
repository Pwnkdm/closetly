import "server-only";
import type { WeatherSummary } from "@/types";

const WEATHER_CODE_LABELS: Record<number, string> = {
  0: "Clear sky",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Foggy",
  48: "Depositing rime fog",
  51: "Light drizzle",
  53: "Moderate drizzle",
  55: "Dense drizzle",
  61: "Light rain",
  63: "Moderate rain",
  65: "Heavy rain",
  71: "Light snow",
  73: "Moderate snow",
  75: "Heavy snow",
  80: "Light showers",
  81: "Moderate showers",
  82: "Heavy showers",
  95: "Thunderstorm",
};

export function describeWeatherCode(code: number): string {
  return WEATHER_CODE_LABELS[code] ?? "Variable conditions";
}

export async function geocodeLocation(
  city: string,
  country?: string | null
): Promise<{ latitude: number; longitude: number; label: string } | null> {
  const query = [city.trim(), country?.trim()].filter(Boolean).join(", ");
  if (!query) return null;

  const timeoutMs = Number(process.env.OPEN_METEO_TIMEOUT_MS) || 5000;
  try {
    const url = new URL("https://geocoding-api.open-meteo.com/v1/search");
    url.searchParams.set("name", query);
    url.searchParams.set("count", "1");
    url.searchParams.set("language", "en");
    url.searchParams.set("format", "json");

    const res = await fetch(url.toString(), {
      signal: AbortSignal.timeout(timeoutMs),
      next: { revalidate: 86400 },
    });
    if (!res.ok) return null;

    const data = (await res.json()) as {
      results?: Array<{
        latitude: number;
        longitude: number;
        name: string;
        country?: string;
      }>;
    };
    const first = data.results?.[0];
    if (!first) return null;
    return {
      latitude: first.latitude,
      longitude: first.longitude,
      label: [first.name, first.country].filter(Boolean).join(", "),
    };
  } catch {
    return null;
  }
}

export async function fetchCurrentWeather(params: {
  latitude: number | null;
  longitude: number | null;
  city?: string | null;
  country?: string | null;
  unit?: "celsius" | "fahrenheit";
}): Promise<WeatherSummary | null> {
  let { latitude, longitude } = params;
  let locationLabel = [params.city, params.country].filter(Boolean).join(", ");
  const unit = params.unit ?? "celsius";

  if ((latitude === null || longitude === null) && params.city) {
    const geo = await geocodeLocation(params.city, params.country);
    if (!geo) return null;
    latitude = geo.latitude;
    longitude = geo.longitude;
    locationLabel = geo.label;
  }

  if (latitude === null || longitude === null) return null;

  const timeoutMs = Number(process.env.OPEN_METEO_TIMEOUT_MS) || 5000;
  try {
    const url = new URL("https://api.open-meteo.com/v1/forecast");
    url.searchParams.set("latitude", String(latitude));
    url.searchParams.set("longitude", String(longitude));
    url.searchParams.set(
      "current",
      "temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,is_day"
    );
    url.searchParams.set("temperature_unit", unit);
    url.searchParams.set("wind_speed_unit", "kmh");

    const res = await fetch(url.toString(), {
      signal: AbortSignal.timeout(timeoutMs),
      cache: "no-store",
    });
    if (!res.ok) return null;

    const json = (await res.json()) as {
      current?: {
        temperature_2m: number;
        apparent_temperature: number;
        relative_humidity_2m: number;
        weather_code: number;
        wind_speed_10m: number;
        is_day: number;
      };
    };

    const current = json.current;
    if (!current) return null;

    return {
      temperature: Math.round(current.temperature_2m),
      feelsLike: Math.round(current.apparent_temperature),
      condition: describeWeatherCode(current.weather_code),
      weatherCode: current.weather_code,
      humidity: Math.round(current.relative_humidity_2m),
      windSpeed: Math.round(current.wind_speed_10m),
      isDay: current.is_day === 1,
      unit,
      locationLabel: locationLabel || "Your location",
      fetchedAt: new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function inferSeasonFromTemperature(
  temp: number,
  unit: "celsius" | "fahrenheit"
): "summer" | "spring" | "autumn" | "winter" {
  const celsius = unit === "fahrenheit" ? ((temp - 32) * 5) / 9 : temp;
  if (celsius >= 24) return "summer";
  if (celsius >= 16) return "spring";
  if (celsius >= 9) return "autumn";
  return "winter";
}
