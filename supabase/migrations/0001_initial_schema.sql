-- Closetly Initial Schema, Row Level Security & Storage Policies
-- Run inside Supabase SQL Editor or via Supabase CLI migrations.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Enums
DO $$ BEGIN
  CREATE TYPE wardrobe_category AS ENUM ('tops', 'bottoms', 'outerwear', 'footwear', 'accessories');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE item_status AS ENUM ('available', 'laundry', 'archived');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE outfit_occasion AS ENUM ('daily', 'office', 'casual', 'formal', 'party', 'travel', 'winter', 'summer', 'custom');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE outfit_role AS ENUM ('top', 'bottom', 'outerwear', 'footwear', 'accessory');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE outfit_source AS ENUM ('daily', 'engine', 'stylist', 'manual');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE message_role AS ENUM ('user', 'assistant');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE weather_unit AS ENUM ('celsius', 'fahrenheit');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE feedback_rating AS ENUM ('liked', 'disliked', 'worn');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE ai_feature AS ENUM ('vision', 'outfit', 'chat');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Tables
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT,
  avatar_path TEXT,
  location_city TEXT,
  location_country TEXT,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  timezone TEXT NOT NULL DEFAULT 'UTC',
  onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES profiles(id) ON DELETE CASCADE,
  preferred_styles JSONB NOT NULL DEFAULT '[]'::jsonb,
  favorite_colors JSONB NOT NULL DEFAULT '[]'::jsonb,
  preferred_occasions JSONB NOT NULL DEFAULT '[]'::jsonb,
  fit_preference TEXT,
  weather_unit weather_unit NOT NULL DEFAULT 'celsius',
  email_notifications BOOLEAN NOT NULL DEFAULT TRUE,
  daily_digest_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS wardrobe_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  category wardrobe_category NOT NULL,
  subcategory TEXT NOT NULL,
  primary_color TEXT NOT NULL,
  secondary_colors JSONB NOT NULL DEFAULT '[]'::jsonb,
  pattern TEXT,
  style TEXT,
  seasons JSONB NOT NULL DEFAULT '["all_season"]'::jsonb,
  material TEXT,
  clothing_type TEXT,
  brand TEXT,
  notes TEXT,
  status item_status NOT NULL DEFAULT 'available',
  image_path TEXT NOT NULL,
  ai_analyzed BOOLEAN NOT NULL DEFAULT FALSE,
  ai_confidence DOUBLE PRECISION,
  ai_notes TEXT,
  wear_count INTEGER NOT NULL DEFAULT 0,
  last_worn_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS outfits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  occasion outfit_occasion NOT NULL DEFAULT 'daily',
  explanation TEXT NOT NULL,
  weather_suitability TEXT,
  alternatives_note TEXT,
  is_saved BOOLEAN NOT NULL DEFAULT FALSE,
  wear_count INTEGER NOT NULL DEFAULT 0,
  last_worn_at TIMESTAMPTZ,
  source outfit_source NOT NULL DEFAULT 'engine',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS outfit_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  outfit_id UUID NOT NULL REFERENCES outfits(id) ON DELETE CASCADE,
  wardrobe_item_id UUID NOT NULL REFERENCES wardrobe_items(id) ON DELETE CASCADE,
  role outfit_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (outfit_id, wardrobe_item_id)
);

CREATE TABLE IF NOT EXISTS outfit_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  outfit_id UUID NOT NULL REFERENCES outfits(id) ON DELETE CASCADE,
  worn_date DATE NOT NULL,
  occasion TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS outfit_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  outfit_id UUID NOT NULL REFERENCES outfits(id) ON DELETE CASCADE,
  planned_date DATE NOT NULL,
  notes TEXT,
  worn BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, planned_date, outfit_id)
);

CREATE TABLE IF NOT EXISTS stylist_conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT 'New styling session',
  last_message_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS stylist_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES stylist_conversations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  role message_role NOT NULL,
  content TEXT NOT NULL,
  suggested_outfit_id UUID REFERENCES outfits(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS daily_recommendations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  recommendation_date DATE NOT NULL,
  outfit_id UUID NOT NULL REFERENCES outfits(id) ON DELETE CASCADE,
  weather_snapshot JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, recommendation_date)
);

CREATE TABLE IF NOT EXISTS outfit_feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  outfit_id UUID NOT NULL REFERENCES outfits(id) ON DELETE CASCADE,
  rating feedback_rating NOT NULL,
  comment TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ai_usage_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  feature ai_feature NOT NULL,
  usage_date DATE NOT NULL,
  request_count INTEGER NOT NULL DEFAULT 1,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, feature, usage_date)
);

-- Indexes
CREATE INDEX IF NOT EXISTS wardrobe_items_user_id_idx ON wardrobe_items(user_id);
CREATE INDEX IF NOT EXISTS wardrobe_items_user_category_idx ON wardrobe_items(user_id, category);
CREATE INDEX IF NOT EXISTS wardrobe_items_user_status_idx ON wardrobe_items(user_id, status);
CREATE INDEX IF NOT EXISTS wardrobe_items_user_created_idx ON wardrobe_items(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS outfits_user_id_idx ON outfits(user_id);
CREATE INDEX IF NOT EXISTS outfits_user_saved_idx ON outfits(user_id, is_saved);
CREATE INDEX IF NOT EXISTS outfits_user_created_idx ON outfits(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS outfit_items_outfit_id_idx ON outfit_items(outfit_id);
CREATE INDEX IF NOT EXISTS outfit_items_wardrobe_item_id_idx ON outfit_items(wardrobe_item_id);
CREATE INDEX IF NOT EXISTS outfit_history_user_date_idx ON outfit_history(user_id, worn_date DESC);
CREATE INDEX IF NOT EXISTS outfit_plans_user_date_idx ON outfit_plans(user_id, planned_date);
CREATE INDEX IF NOT EXISTS stylist_conversations_user_last_idx ON stylist_conversations(user_id, last_message_at DESC);
CREATE INDEX IF NOT EXISTS stylist_messages_conv_created_idx ON stylist_messages(conversation_id, created_at ASC);
CREATE INDEX IF NOT EXISTS outfit_feedback_user_outfit_idx ON outfit_feedback(user_id, outfit_id);

-- Automatic updated_at trigger
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOR tbl IN
    SELECT unnest(ARRAY[
      'profiles',
      'user_preferences',
      'wardrobe_items',
      'outfits',
      'outfit_plans',
      'stylist_conversations',
      'ai_usage_logs'
    ])
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS %I_updated_at ON %I;', tbl, tbl);
    EXECUTE format('CREATE TRIGGER %I_updated_at BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION set_updated_at();', tbl, tbl);
  END LOOP;
END $$;

-- Auto-create profile & preferences row on Supabase Auth signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.raw_user_meta_data ->> 'name')
  )
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.user_preferences (user_id)
  VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Enable Row Level Security on every user-owned table
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE wardrobe_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE outfits ENABLE ROW LEVEL SECURITY;
ALTER TABLE outfit_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE outfit_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE outfit_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE stylist_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE stylist_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE outfit_feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_usage_logs ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "profiles_select_own" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "profiles_insert_own" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_update_own" ON profiles FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_delete_own" ON profiles FOR DELETE USING (auth.uid() = id);

-- Generic owner policies for tables with user_id
CREATE POLICY "user_preferences_all_own" ON user_preferences FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "wardrobe_items_all_own" ON wardrobe_items FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "outfits_all_own" ON outfits FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "outfit_history_all_own" ON outfit_history FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "outfit_plans_all_own" ON outfit_plans FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "stylist_conversations_all_own" ON stylist_conversations FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "stylist_messages_all_own" ON stylist_messages FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "daily_recommendations_all_own" ON daily_recommendations FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "outfit_feedback_all_own" ON outfit_feedback FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "ai_usage_logs_select_own" ON ai_usage_logs FOR SELECT USING (auth.uid() = user_id);

-- outfit_items policy validates ownership via parent outfit & wardrobe item
CREATE POLICY "outfit_items_select_own" ON outfit_items FOR SELECT
  USING (EXISTS (SELECT 1 FROM outfits WHERE outfits.id = outfit_items.outfit_id AND outfits.user_id = auth.uid()));
CREATE POLICY "outfit_items_insert_own" ON outfit_items FOR INSERT
  WITH CHECK (
    EXISTS (SELECT 1 FROM outfits WHERE outfits.id = outfit_items.outfit_id AND outfits.user_id = auth.uid())
    AND EXISTS (SELECT 1 FROM wardrobe_items WHERE wardrobe_items.id = outfit_items.wardrobe_item_id AND wardrobe_items.user_id = auth.uid())
  );
CREATE POLICY "outfit_items_update_own" ON outfit_items FOR UPDATE
  USING (EXISTS (SELECT 1 FROM outfits WHERE outfits.id = outfit_items.outfit_id AND outfits.user_id = auth.uid()));
CREATE POLICY "outfit_items_delete_own" ON outfit_items FOR DELETE
  USING (EXISTS (SELECT 1 FROM outfits WHERE outfits.id = outfit_items.outfit_id AND outfits.user_id = auth.uid()));

-- Private Storage Buckets
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('wardrobe-images', 'wardrobe-images', FALSE, 8388608, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('avatars', 'avatars', FALSE, 4194304, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
ON CONFLICT (id) DO NOTHING;

-- Storage RLS: users can only read/write inside their own folder (<user_id>/...)
CREATE POLICY "wardrobe_storage_select_own" ON storage.objects FOR SELECT
  USING (bucket_id = 'wardrobe-images' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "wardrobe_storage_insert_own" ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'wardrobe-images' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "wardrobe_storage_update_own" ON storage.objects FOR UPDATE
  USING (bucket_id = 'wardrobe-images' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "wardrobe_storage_delete_own" ON storage.objects FOR DELETE
  USING (bucket_id = 'wardrobe-images' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "avatar_storage_select_own" ON storage.objects FOR SELECT
  USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "avatar_storage_insert_own" ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "avatar_storage_update_own" ON storage.objects FOR UPDATE
  USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "avatar_storage_delete_own" ON storage.objects FOR DELETE
  USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);
