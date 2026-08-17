-- ==========================================================
-- LA MASIA: EL FUTURO - SUPABASE POSTGRESQL SCHEMA
-- Execute this script in your Supabase SQL Editor to set up
-- users, player careers, saves, match logs, and news/feed items.
-- ==========================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES (Extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT,
  display_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. PLAYER CAREERS
CREATE TABLE IF NOT EXISTS public.player_careers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  first_name TEXT NOT NULL DEFAULT 'Alejandro',
  last_name TEXT NOT NULL DEFAULT 'Vega',
  nickname TEXT NOT NULL DEFAULT 'El Mago',
  nationality TEXT NOT NULL DEFAULT 'Spain',
  age INT NOT NULL DEFAULT 16,
  position TEXT NOT NULL DEFAULT 'CAM',
  archetype TEXT NOT NULL DEFAULT 'La Pausa Playmaker',
  trait TEXT NOT NULL DEFAULT 'La Pausa (Dictate Tempo)',
  preferred_foot TEXT NOT NULL DEFAULT 'Right',
  stage TEXT NOT NULL DEFAULT 'Juvenil A',
  current_season TEXT NOT NULL DEFAULT '2026/2027 Season',
  career_week INT NOT NULL DEFAULT 1,
  bank_balance NUMERIC NOT NULL DEFAULT 4500,
  weekly_wage NUMERIC NOT NULL DEFAULT 650,
  contract_years_left INT NOT NULL DEFAULT 3,
  release_clause NUMERIC NOT NULL DEFAULT 15000000,
  stats JSONB NOT NULL DEFAULT '{
    "overall": 68,
    "potential": 94,
    "pace": 74,
    "shooting": 65,
    "passing": 78,
    "dribbling": 76,
    "defending": 42,
    "physical": 60,
    "vision": 82,
    "composure": 79,
    "stamina": 70,
    "energy": 90,
    "coachTrust": 65,
    "fanLoyalty": 70,
    "mediaHype": 45,
    "discipline": 80
  }'::jsonb,
  avatar_style JSONB NOT NULL DEFAULT '{
    "jerseyNumber": 10,
    "hairStyle": "Short Fade",
    "hairColor": "Dark Brown",
    "skinTone": "Medium Olive",
    "bootColor": "Gold / Blaugrana",
    "wristTape": true
  }'::jsonb,
  inventory JSONB NOT NULL DEFAULT '[]'::jsonb,
  quests JSONB NOT NULL DEFAULT '[]'::jsonb,
  relationships JSONB NOT NULL DEFAULT '[]'::jsonb,
  career_log JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. CAREER SAVE SLOTS (Cloud Saves for multi-device sync)
CREATE TABLE IF NOT EXISTS public.career_saves (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  slot_number INT NOT NULL CHECK (slot_number BETWEEN 1 AND 5),
  slot_name TEXT DEFAULT 'Manual Cloud Save',
  player_data JSONB NOT NULL,
  scene_data JSONB NOT NULL,
  saved_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, slot_number)
);

-- 4. MATCH HISTORY & SIMULATION LOGS
CREATE TABLE IF NOT EXISTS public.match_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  career_id UUID REFERENCES public.player_careers(id) ON DELETE CASCADE,
  opponent TEXT NOT NULL,
  competition TEXT NOT NULL,
  home_score INT NOT NULL DEFAULT 0,
  away_score INT NOT NULL DEFAULT 0,
  player_goals INT NOT NULL DEFAULT 0,
  player_assists INT NOT NULL DEFAULT 0,
  player_rating NUMERIC NOT NULL DEFAULT 6.0,
  match_highlights JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. SOCIAL MEDIA FEED & PRESS ARCHIVE
CREATE TABLE IF NOT EXISTS public.social_feed_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  career_id UUID REFERENCES public.player_careers(id) ON DELETE CASCADE,
  author TEXT NOT NULL,
  handle TEXT NOT NULL,
  author_type TEXT NOT NULL DEFAULT 'fan',
  content TEXT NOT NULL,
  tag TEXT,
  likes INT DEFAULT 0,
  reposts INT DEFAULT 0,
  replies_count INT DEFAULT 0,
  hype_reaction TEXT DEFAULT 'fire',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.player_careers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.career_saves ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.match_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_feed_items ENABLE ROW LEVEL SECURITY;

-- Profiles: Users can select and update their own profile
CREATE POLICY "Users can read own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- Player Careers: Users manage their own career
CREATE POLICY "Users can manage own careers" ON public.player_careers
  FOR ALL USING (auth.uid() = user_id);

-- Career Saves: Users manage their own save slots
CREATE POLICY "Users can manage own saves" ON public.career_saves
  FOR ALL USING (auth.uid() = user_id);

-- Match Logs: Users manage their own matches
CREATE POLICY "Users can manage own match logs" ON public.match_logs
  FOR ALL USING (auth.uid() = user_id);

-- Social Feed: Users manage their own social feed
CREATE POLICY "Users can manage own feed" ON public.social_feed_items
  FOR ALL USING (auth.uid() = user_id);

-- Auto-create profile trigger on new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, display_name)
  VALUES (
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1))
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
