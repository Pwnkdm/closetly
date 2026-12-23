import type {
  ItemStatus,
  Occasion,
  OutfitRole,
  Season,
  WardrobeCategory,
} from "@/config/constants";

export interface ProfileRecord {
  id: string;
  email: string;
  fullName: string | null;
  avatarPath: string | null;
  locationCity: string | null;
  locationCountry: string | null;
  latitude: number | null;
  longitude: number | null;
  timezone: string;
  onboardingCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserPreferencesRecord {
  id: string;
  userId: string;
  preferredStyles: string[];
  favoriteColors: string[];
  preferredOccasions: string[];
  fitPreference: string | null;
  weatherUnit: "celsius" | "fahrenheit";
  emailNotifications: boolean;
  dailyDigestEnabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface WardrobeItemRecord {
  id: string;
  userId: string;
  name: string;
  category: WardrobeCategory;
  subcategory: string;
  primaryColor: string;
  secondaryColors: string[];
  pattern: string | null;
  style: string | null;
  seasons: Season[];
  material: string | null;
  clothingType: string | null;
  brand: string | null;
  notes: string | null;
  status: ItemStatus;
  imagePath: string;
  imageUrl?: string | null;
  aiAnalyzed: boolean;
  aiConfidence: number | null;
  aiNotes: string | null;
  wearCount: number;
  lastWornAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface OutfitItemDetail {
  id: string;
  outfitId: string;
  wardrobeItemId: string;
  role: OutfitRole;
  item: WardrobeItemRecord;
}

export interface OutfitRecord {
  id: string;
  userId: string;
  title: string;
  occasion: Occasion;
  explanation: string;
  weatherSuitability: string | null;
  alternativesNote: string | null;
  isSaved: boolean;
  wearCount: number;
  lastWornAt: string | null;
  source: "daily" | "engine" | "stylist" | "manual";
  items: OutfitItemDetail[];
  createdAt: string;
  updatedAt: string;
}

export interface OutfitPlanRecord {
  id: string;
  userId: string;
  outfitId: string;
  plannedDate: string; // YYYY-MM-DD in user timezone
  notes: string | null;
  worn: boolean;
  outfit: OutfitRecord;
  createdAt: string;
  updatedAt: string;
}

export interface StylistMessageRecord {
  id: string;
  conversationId: string;
  userId: string;
  role: "user" | "assistant";
  content: string;
  suggestedOutfitId: string | null;
  suggestedOutfit?: OutfitRecord | null;
  createdAt: string;
}

export interface StylistConversationRecord {
  id: string;
  userId: string;
  title: string;
  lastMessageAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface WeatherSummary {
  temperature: number;
  feelsLike: number;
  condition: string;
  weatherCode: number;
  humidity: number;
  windSpeed: number;
  isDay: boolean;
  unit: "celsius" | "fahrenheit";
  locationLabel: string;
  fetchedAt: string;
}

export interface AiAnalysisResult {
  name: string;
  category: WardrobeCategory;
  subcategory: string;
  primaryColor: string;
  secondaryColors: string[];
  pattern: string;
  style: string;
  seasons: Season[];
  clothingType: string;
  material: string | null;
  confidence: number;
  visualObservations: string;
  stylingSuggestion: string;
}

export interface ServiceAvailability {
  supabaseConfigured: boolean;
  databaseConfigured: boolean;
  openaiConfigured: boolean;
  resendConfigured: boolean;
  googleOauthEnabled: boolean;
}

export interface ApiErrorResponse {
  error: string;
  code?: string;
  details?: Record<string, string[]>;
}
