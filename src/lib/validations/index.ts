import { z } from "zod";
import {
  ITEM_STATUSES,
  OCCASIONS,
  OUTFIT_ROLES,
  SEASONS,
  WARDROBE_CATEGORIES,
} from "@/config/constants";

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

export const signupSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your name.").max(80),
  email: z.string().trim().email("Enter a valid email address."),
  password: z
    .string()
    .min(8, "Use at least 8 characters.")
    .max(128),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
});

export const onboardingSchema = z.object({
  fullName: z.string().trim().min(1, "Enter your name.").max(80),
  locationCity: z.string().trim().max(100).optional().nullable(),
  locationCountry: z.string().trim().max(100).optional().nullable(),
  timezone: z.string().trim().min(1).max(80).default("UTC"),
  preferredStyles: z.array(z.string().max(40)).max(8).default([]),
  favoriteColors: z.array(z.string().max(40)).max(10).default([]),
  preferredOccasions: z.array(z.string().max(40)).max(8).default([]),
  fitPreference: z.string().trim().max(40).optional().nullable(),
});

export const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(1).max(80).optional(),
  locationCity: z.string().trim().max(100).optional().nullable(),
  locationCountry: z.string().trim().max(100).optional().nullable(),
  timezone: z.string().trim().min(1).max(80).optional(),
  preferredStyles: z.array(z.string().max(40)).max(10).optional(),
  favoriteColors: z.array(z.string().max(40)).max(12).optional(),
  preferredOccasions: z.array(z.string().max(40)).max(10).optional(),
  fitPreference: z.string().trim().max(40).optional().nullable(),
  weatherUnit: z.enum(["celsius", "fahrenheit"]).optional(),
  emailNotifications: z.boolean().optional(),
  dailyDigestEnabled: z.boolean().optional(),
});

export const wardrobeItemCreateSchema = z.object({
  name: z.string().trim().min(1, "Give this piece a name.").max(120),
  category: z.enum(WARDROBE_CATEGORIES),
  subcategory: z.string().trim().min(1).max(60),
  primaryColor: z.string().trim().min(1).max(40),
  secondaryColors: z.array(z.string().trim().max(40)).max(6).default([]),
  pattern: z.string().trim().max(40).optional().nullable(),
  style: z.string().trim().max(40).optional().nullable(),
  seasons: z.array(z.enum(SEASONS)).min(1).max(5).default(["all_season"]),
  material: z.string().trim().max(80).optional().nullable(),
  clothingType: z.string().trim().max(80).optional().nullable(),
  brand: z.string().trim().max(80).optional().nullable(),
  notes: z.string().trim().max(500).optional().nullable(),
  status: z.enum(ITEM_STATUSES).default("available"),
  imagePath: z.string().trim().min(1).max(300),
});

export const wardrobeItemUpdateSchema = wardrobeItemCreateSchema
  .omit({ imagePath: true })
  .partial()
  .extend({
    imagePath: z.string().trim().min(1).max(300).optional(),
    aiAnalyzed: z.boolean().optional(),
    aiConfidence: z.number().min(0).max(1).optional().nullable(),
    aiNotes: z.string().max(800).optional().nullable(),
  });

export const aiAnalysisSchema = z.object({
  name: z.string().trim().min(1).max(120),
  category: z.enum(WARDROBE_CATEGORIES),
  subcategory: z.string().trim().min(1).max(60),
  primaryColor: z.string().trim().min(1).max(40),
  secondaryColors: z.array(z.string().trim().max(40)).max(6).default([]),
  pattern: z.string().trim().max(40).default("Solid"),
  style: z.string().trim().max(40).default("Smart Casual"),
  seasons: z.array(z.enum(SEASONS)).min(1).max(5),
  clothingType: z.string().trim().max(80),
  material: z.string().trim().max(80).nullable(),
  confidence: z.number().min(0).max(1),
  visualObservations: z.string().trim().max(400),
  stylingSuggestion: z.string().trim().max(400),
});

export const generateOutfitRequestSchema = z.object({
  occasion: z.enum(OCCASIONS).default("daily"),
  customRequest: z.string().trim().max(300).optional(),
  anchorItemIds: z.array(z.string().uuid()).max(4).optional(),
  saveDaily: z.boolean().optional(),
  excludeOutfitId: z.string().uuid().optional(),
});

export const aiOutfitSuggestionSchema = z.object({
  title: z.string().trim().min(2).max(100),
  occasion: z.enum(OCCASIONS),
  selectedItems: z
    .array(
      z.object({
        wardrobeItemId: z.string().uuid(),
        role: z.enum(OUTFIT_ROLES),
      })
    )
    .min(2)
    .max(8),
  explanation: z.string().trim().min(10).max(800),
  weatherSuitability: z.string().trim().max(240).nullable(),
  alternativesNote: z.string().trim().max(300).nullable(),
});

export const outfitUpdateSchema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
  isSaved: z.boolean().optional(),
  explanation: z.string().trim().max(800).optional(),
  replaceItem: z
    .object({
      oldItemId: z.string().uuid(),
      newItemId: z.string().uuid(),
      role: z.enum(OUTFIT_ROLES),
    })
    .optional(),
  removeItemId: z.string().uuid().optional(),
});

export const outfitFeedbackSchema = z.object({
  rating: z.enum(["liked", "disliked", "worn"]),
  comment: z.string().trim().max(400).optional(),
});

export const outfitPlanCreateSchema = z.object({
  outfitId: z.string().uuid(),
  plannedDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD format."),
  notes: z.string().trim().max(300).optional().nullable(),
});

export const outfitPlanUpdateSchema = z.object({
  outfitId: z.string().uuid().optional(),
  plannedDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD format.")
    .optional(),
  notes: z.string().trim().max(300).optional().nullable(),
  worn: z.boolean().optional(),
});

export const stylistChatSchema = z.object({
  conversationId: z.string().uuid().optional(),
  message: z.string().trim().min(1, "Enter a styling question.").max(1000),
});

export const aiStylistReplySchema = z.object({
  message: z.string().trim().min(1).max(2000),
  suggestedOutfit: aiOutfitSuggestionSchema.nullable(),
});
