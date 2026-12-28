# Closetly

> **Your Wardrobe. Your Style. Your AI.**

Closetly is a mobile-first, multi-user AI wardrobe management and personal styling platform built with Next.js App Router, Tailwind CSS v4, Supabase (Auth, PostgreSQL, Private Storage, RLS), Drizzle ORM, and the Google Gemini API (`@google/genai`).

Closetly helps people dress better using the clothes they already own—no shopping feed clutter, no fabricated garments, and strict database-level isolation between users.

## Key Features

- **Public editorial marketing site** (`/`, `/features`, `/how-it-works`, `/about`, `/privacy`, `/terms`) with full metadata, canonical URLs, JSON-LD, `sitemap.xml`, `robots.txt`, and manifest.
- **Supabase authentication & onboarding** (`/login`, `/signup`, `/forgot-password`, `/onboarding`) with email/password, email verification, optional Google OAuth, and skippable style onboarding.
- **Digital Wardrobe** (`/wardrobe`, `/wardrobe/[itemId]`) with private multi-image upload, mobile camera/gallery capture, category/color/status filters, search, laundry/archive states, and full editing.
- **AI Vision Garment Analysis** powered by Google Gemini multimodal structured outputs with Zod validation and manual override controls.
- **Verified Outfit Recommendation Engine** (`/dashboard`, `/outfits`, `/outfits/[outfitId]`) using live Open-Meteo weather, strict database ID verification (never invents unowned or laundry items), item swapping, saving, and wear history logging.
- **Conversational AI Stylist** (`/stylist`, `/stylist/[conversationId]`) with persistent conversations, relevant wardrobe context retrieval, and embedded verified outfit cards.
- **Weekly Outfit Planner** (`/planner`), **Real Wardrobe Insights** (`/insights`), and **Profile, Data Export & Account Deletion** (`/profile`, `/settings`).

## Quick Start

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment variables**

   Copy `.env.example` to `.env.local` and fill in your credentials:

   ```bash
   cp .env.example .env.local
   ```

   Required for full production functionality:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `SUPABASE_SECRET_KEY` (server-side account deletion & storage cleanup only)
   - `DATABASE_URL` (PostgreSQL connection string for Drizzle ORM)
   - `GEMINI_API_KEY` (server-side only, generated in Google AI Studio)

   Optional:
   - `GEMINI_VISION_MODEL` / `GEMINI_OUTFIT_MODEL` / `GEMINI_STYLIST_MODEL` (defaults to `gemini-3.5-flash-lite`)
   - `NEXT_PUBLIC_GOOGLE_OAUTH_ENABLED=true` (after enabling Google provider in Supabase Auth)
   - `RESEND_API_KEY` / `RESEND_FROM_EMAIL` (welcome email notifications)

3. **Apply Database Schema, RLS & Storage Policies**

   Run `supabase/migrations/0001_initial_schema.sql` in the **Supabase SQL Editor** (or via Supabase CLI). This creates:
   - All normalized relational tables (`profiles`, `user_preferences`, `wardrobe_items`, `outfits`, `outfit_items`, `outfit_history`, `outfit_plans`, `stylist_conversations`, `stylist_messages`, `daily_recommendations`, `outfit_feedback`, `ai_usage_logs`)
   - `updated_at` triggers and automatic `on_auth_user_created` profile creation
   - PostgreSQL Row Level Security policies on every table
   - Private `wardrobe-images` and `avatars` Storage buckets with per-user folder policies

4. **Run locally**

   ```bash
   npm run dev
   ```

## Scripts

| Command             | Purpose                                         |
| ------------------- | ----------------------------------------------- |
| `npm run dev`       | Start Next.js dev server with Turbopack         |
| `npm run typecheck` | Run strict TypeScript checking (`tsc --noEmit`) |
| `npm run lint`      | Run ESLint across the repository                |
| `npm test`          | Run Vitest unit tests                           |
| `npm run test:e2e`  | Run Playwright mobile & desktop E2E smoke tests |
| `npm run build`     | Build production Next.js bundle                 |

## Deployment (Vercel)

1. Push the repository to GitHub and import it into Vercel.
2. Add the environment variables from `.env.example` (set `NEXT_PUBLIC_APP_URL` to your production domain).
3. In Supabase Auth → URL Configuration, add `https://your-domain.com/auth/callback` to Redirect URLs.
4. Deploy. Private routes are automatically excluded from `sitemap.xml`, `robots.txt`, and marked `noindex`.
