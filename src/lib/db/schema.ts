import {
  pgTable,
  pgEnum,
  uuid,
  text,
  boolean,
  integer,
  doublePrecision,
  timestamp,
  date,
  jsonb,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const wardrobeCategoryEnum = pgEnum("wardrobe_category", [
  "tops",
  "bottoms",
  "outerwear",
  "footwear",
  "accessories",
]);

export const itemStatusEnum = pgEnum("item_status", [
  "available",
  "laundry",
  "archived",
]);

export const outfitOccasionEnum = pgEnum("outfit_occasion", [
  "daily",
  "office",
  "casual",
  "formal",
  "party",
  "travel",
  "winter",
  "summer",
  "custom",
]);

export const outfitRoleEnum = pgEnum("outfit_role", [
  "top",
  "bottom",
  "outerwear",
  "footwear",
  "accessory",
]);

export const outfitSourceEnum = pgEnum("outfit_source", [
  "daily",
  "engine",
  "stylist",
  "manual",
]);

export const messageRoleEnum = pgEnum("message_role", ["user", "assistant"]);

export const weatherUnitEnum = pgEnum("weather_unit", [
  "celsius",
  "fahrenheit",
]);

export const feedbackRatingEnum = pgEnum("feedback_rating", [
  "liked",
  "disliked",
  "worn",
]);

export const aiFeatureEnum = pgEnum("ai_feature", [
  "vision",
  "outfit",
  "chat",
]);

export const profiles = pgTable("profiles", {
  id: uuid("id").primaryKey(), // matches Supabase auth.users.id
  email: text("email").notNull().unique(),
  fullName: text("full_name"),
  avatarPath: text("avatar_path"),
  locationCity: text("location_city"),
  locationCountry: text("location_country"),
  latitude: doublePrecision("latitude"),
  longitude: doublePrecision("longitude"),
  timezone: text("timezone").notNull().default("UTC"),
  onboardingCompleted: boolean("onboarding_completed").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const userPreferences = pgTable("user_preferences", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .unique()
    .references(() => profiles.id, { onDelete: "cascade" }),
  preferredStyles: jsonb("preferred_styles").$type<string[]>().notNull().default([]),
  favoriteColors: jsonb("favorite_colors").$type<string[]>().notNull().default([]),
  preferredOccasions: jsonb("preferred_occasions").$type<string[]>().notNull().default([]),
  fitPreference: text("fit_preference"),
  weatherUnit: weatherUnitEnum("weather_unit").notNull().default("celsius"),
  emailNotifications: boolean("email_notifications").notNull().default(true),
  dailyDigestEnabled: boolean("daily_digest_enabled").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const wardrobeItems = pgTable(
  "wardrobe_items",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    category: wardrobeCategoryEnum("category").notNull(),
    subcategory: text("subcategory").notNull(),
    primaryColor: text("primary_color").notNull(),
    secondaryColors: jsonb("secondary_colors").$type<string[]>().notNull().default([]),
    pattern: text("pattern"),
    style: text("style"),
    seasons: jsonb("seasons").$type<string[]>().notNull().default(["all_season"]),
    material: text("material"),
    clothingType: text("clothing_type"),
    brand: text("brand"),
    notes: text("notes"),
    status: itemStatusEnum("status").notNull().default("available"),
    imagePath: text("image_path").notNull(),
    aiAnalyzed: boolean("ai_analyzed").notNull().default(false),
    aiConfidence: doublePrecision("ai_confidence"),
    aiNotes: text("ai_notes"),
    wearCount: integer("wear_count").notNull().default(0),
    lastWornAt: timestamp("last_worn_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("wardrobe_items_user_id_idx").on(table.userId),
    index("wardrobe_items_user_category_idx").on(table.userId, table.category),
    index("wardrobe_items_user_status_idx").on(table.userId, table.status),
    index("wardrobe_items_user_created_idx").on(table.userId, table.createdAt),
  ]
);

export const outfits = pgTable(
  "outfits",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    occasion: outfitOccasionEnum("occasion").notNull().default("daily"),
    explanation: text("explanation").notNull(),
    weatherSuitability: text("weather_suitability"),
    alternativesNote: text("alternatives_note"),
    isSaved: boolean("is_saved").notNull().default(false),
    wearCount: integer("wear_count").notNull().default(0),
    lastWornAt: timestamp("last_worn_at", { withTimezone: true }),
    source: outfitSourceEnum("source").notNull().default("engine"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("outfits_user_id_idx").on(table.userId),
    index("outfits_user_saved_idx").on(table.userId, table.isSaved),
    index("outfits_user_created_idx").on(table.userId, table.createdAt),
  ]
);

export const outfitItems = pgTable(
  "outfit_items",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    outfitId: uuid("outfit_id")
      .notNull()
      .references(() => outfits.id, { onDelete: "cascade" }),
    wardrobeItemId: uuid("wardrobe_item_id")
      .notNull()
      .references(() => wardrobeItems.id, { onDelete: "cascade" }),
    role: outfitRoleEnum("role").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("outfit_items_outfit_id_idx").on(table.outfitId),
    index("outfit_items_wardrobe_item_id_idx").on(table.wardrobeItemId),
    uniqueIndex("outfit_items_unique_idx").on(
      table.outfitId,
      table.wardrobeItemId
    ),
  ]
);

export const outfitHistory = pgTable(
  "outfit_history",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    outfitId: uuid("outfit_id")
      .notNull()
      .references(() => outfits.id, { onDelete: "cascade" }),
    wornDate: date("worn_date").notNull(),
    occasion: text("occasion"),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("outfit_history_user_date_idx").on(table.userId, table.wornDate),
    index("outfit_history_outfit_idx").on(table.outfitId),
  ]
);

export const outfitPlans = pgTable(
  "outfit_plans",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    outfitId: uuid("outfit_id")
      .notNull()
      .references(() => outfits.id, { onDelete: "cascade" }),
    plannedDate: date("planned_date").notNull(),
    notes: text("notes"),
    worn: boolean("worn").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("outfit_plans_user_date_idx").on(table.userId, table.plannedDate),
    uniqueIndex("outfit_plans_user_date_outfit_idx").on(
      table.userId,
      table.plannedDate,
      table.outfitId
    ),
  ]
);

export const stylistConversations = pgTable(
  "stylist_conversations",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    title: text("title").notNull().default("New styling session"),
    lastMessageAt: timestamp("last_message_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("stylist_conversations_user_last_idx").on(
      table.userId,
      table.lastMessageAt
    ),
  ]
);

export const stylistMessages = pgTable(
  "stylist_messages",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    conversationId: uuid("conversation_id")
      .notNull()
      .references(() => stylistConversations.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    role: messageRoleEnum("role").notNull(),
    content: text("content").notNull(),
    suggestedOutfitId: uuid("suggested_outfit_id").references(() => outfits.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("stylist_messages_conv_created_idx").on(
      table.conversationId,
      table.createdAt
    ),
    index("stylist_messages_user_idx").on(table.userId),
  ]
);

export const dailyRecommendations = pgTable(
  "daily_recommendations",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    recommendationDate: date("recommendation_date").notNull(),
    outfitId: uuid("outfit_id")
      .notNull()
      .references(() => outfits.id, { onDelete: "cascade" }),
    weatherSnapshot: jsonb("weather_snapshot"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("daily_rec_user_date_idx").on(
      table.userId,
      table.recommendationDate
    ),
  ]
);

export const outfitFeedback = pgTable(
  "outfit_feedback",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    outfitId: uuid("outfit_id")
      .notNull()
      .references(() => outfits.id, { onDelete: "cascade" }),
    rating: feedbackRatingEnum("rating").notNull(),
    comment: text("comment"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("outfit_feedback_user_outfit_idx").on(table.userId, table.outfitId),
  ]
);

export const aiUsageLogs = pgTable(
  "ai_usage_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    feature: aiFeatureEnum("feature").notNull(),
    usageDate: date("usage_date").notNull(),
    requestCount: integer("request_count").notNull().default(1),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("ai_usage_user_feature_date_idx").on(
      table.userId,
      table.feature,
      table.usageDate
    ),
  ]
);
