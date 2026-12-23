export const WARDROBE_CATEGORIES = [
  "tops",
  "bottoms",
  "outerwear",
  "footwear",
  "accessories",
] as const;

export type WardrobeCategory = (typeof WARDROBE_CATEGORIES)[number];

export const CATEGORY_LABELS: Record<WardrobeCategory, string> = {
  tops: "Tops",
  bottoms: "Bottoms",
  outerwear: "Outerwear",
  footwear: "Footwear",
  accessories: "Accessories",
};

export const CATEGORY_SUBCATEGORIES: Record<WardrobeCategory, readonly string[]> = {
  tops: ["Shirt", "T-shirt", "Polo", "Sweater", "Pullover", "Blouse", "Cardigan"],
  bottoms: ["Jeans", "Trousers", "Chinos", "Shorts", "Skirt"],
  outerwear: ["Jacket", "Coat", "Blazer", "Trench", "Overshirt", "Vest"],
  footwear: ["Sneakers", "Formal shoes", "Boots", "Loafers", "Sandals"],
  accessories: ["Watch", "Belt", "Cap", "Bag", "Scarf", "Sunglasses", "Other"],
};

export const ITEM_STATUSES = ["available", "laundry", "archived"] as const;
export type ItemStatus = (typeof ITEM_STATUSES)[number];

export const ITEM_STATUS_LABELS: Record<ItemStatus, string> = {
  available: "Available",
  laundry: "In laundry",
  archived: "Archived",
};

export const SEASONS = ["spring", "summer", "autumn", "winter", "all_season"] as const;
export type Season = (typeof SEASONS)[number];

export const SEASON_LABELS: Record<Season, string> = {
  spring: "Spring",
  summer: "Summer",
  autumn: "Autumn",
  winter: "Winter",
  all_season: "All season",
};

export const OCCASIONS = [
  "daily",
  "office",
  "casual",
  "formal",
  "party",
  "travel",
  "winter",
  "summer",
  "custom",
] as const;
export type Occasion = (typeof OCCASIONS)[number];

export const OCCASION_LABELS: Record<Occasion, string> = {
  daily: "Daily OOTD",
  office: "Office",
  casual: "Casual",
  formal: "Formal",
  party: "Evening & Party",
  travel: "Travel",
  winter: "Winter layering",
  summer: "Warm weather",
  custom: "Custom occasion",
};

export const STYLE_OPTIONS = [
  "Minimalist",
  "Classic",
  "Smart Casual",
  "Editorial",
  "Relaxed",
  "Streetwear",
  "Business",
  "Monochrome",
  "Coastal",
  "Heritage",
] as const;

export const COLOR_PALETTE_OPTIONS = [
  { name: "Ivory", hex: "#F7F5F0" },
  { name: "White", hex: "#FFFFFF" },
  { name: "Beige", hex: "#E2D6C5" },
  { name: "Camel", hex: "#B99264" },
  { name: "Taupe", hex: "#A69B8D" },
  { name: "Olive", hex: "#68745B" },
  { name: "Sage", hex: "#94A08A" },
  { name: "Navy", hex: "#263348" },
  { name: "Blue", hex: "#547292" },
  { name: "Burgundy", hex: "#6E3036" },
  { name: "Grey", hex: "#7D7C78" },
  { name: "Charcoal", hex: "#353632" },
  { name: "Black", hex: "#1B1B19" },
  { name: "Brown", hex: "#5B4231" },
] as const;

export const FIT_PREFERENCES = [
  "Tailored",
  "Regular",
  "Relaxed",
  "Oversized",
  "Slim",
] as const;

export const OUTFIT_ROLES = [
  "top",
  "bottom",
  "outerwear",
  "footwear",
  "accessory",
] as const;
export type OutfitRole = (typeof OUTFIT_ROLES)[number];

export const UPLOAD_CONSTRAINTS = {
  maxFileSizeBytes: 8 * 1024 * 1024, // 8 MB
  acceptedMimeTypes: [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/avif",
  ] as const,
  storageBucket: "wardrobe-images",
  avatarBucket: "avatars",
  signedUrlExpirySeconds: 3600, // 1 hour short-lived signed URL
  maxFilesPerBatch: 6,
} as const;

export const PAGINATION_DEFAULTS = {
  wardrobePageSize: 24,
  outfitsPageSize: 18,
  messagesPageSize: 50,
} as const;
