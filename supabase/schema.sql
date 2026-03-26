-- ═══════════════════════════════════════════════════════
-- PAR FOR GOOD — Complete Supabase Database Schema
-- Run this in the Supabase SQL Editor
-- ═══════════════════════════════════════════════════════

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─────────────────────────────────────────────
-- ENUMS
-- ─────────────────────────────────────────────
CREATE TYPE subscription_status AS ENUM ('active', 'inactive', 'cancelled', 'lapsed', 'trialing');
CREATE TYPE subscription_plan   AS ENUM ('monthly', 'yearly');
CREATE TYPE draw_status         AS ENUM ('scheduled', 'simulation', 'published', 'cancelled');
CREATE TYPE draw_type           AS ENUM ('random', 'algorithmic');
CREATE TYPE win_tier            AS ENUM ('five_match', 'four_match', 'three_match');
CREATE TYPE payment_status      AS ENUM ('pending', 'approved', 'rejected', 'paid');
CREATE TYPE user_role           AS ENUM ('subscriber', 'admin');

-- ─────────────────────────────────────────────
-- PROFILES (extends Supabase auth.users)
-- ─────────────────────────────────────────────
CREATE TABLE profiles (
  id                   UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email                TEXT NOT NULL,
  full_name            TEXT,
  role                 user_role NOT NULL DEFAULT 'subscriber',
  avatar_url           TEXT,
  phone                TEXT,
  country              TEXT DEFAULT 'GB',
  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- CHARITIES
-- ─────────────────────────────────────────────
CREATE TABLE charities (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name          TEXT NOT NULL,
  slug          TEXT UNIQUE NOT NULL,
  description   TEXT,
  long_desc     TEXT,
  logo_url      TEXT,
  cover_url     TEXT,
  website_url   TEXT,
  is_featured   BOOLEAN DEFAULT false,
  is_active     BOOLEAN DEFAULT true,
  total_raised  NUMERIC(12,2) DEFAULT 0,
  subscriber_count INT DEFAULT 0,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Charity Events (golf days, fundraisers)
CREATE TABLE charity_events (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  charity_id   UUID NOT NULL REFERENCES charities(id) ON DELETE CASCADE,
  title        TEXT NOT NULL,
  description  TEXT,
  event_date   DATE NOT NULL,
  location     TEXT,
  signup_url   TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- SUBSCRIPTIONS
-- ─────────────────────────────────────────────
CREATE TABLE subscriptions (
  id                    UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id               UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  stripe_subscription_id TEXT UNIQUE,
  stripe_customer_id     TEXT,
  plan                  subscription_plan NOT NULL,
  status                subscription_status NOT NULL DEFAULT 'active',
  amount_pence          INT NOT NULL,           -- e.g. 999 = £9.99
  current_period_start  TIMESTAMPTZ,
  current_period_end    TIMESTAMPTZ,
  cancelled_at          TIMESTAMPTZ,
  charity_id            UUID REFERENCES charities(id),
  charity_pct           NUMERIC(5,2) NOT NULL DEFAULT 10.00,  -- min 10%
  prize_pool_contribution NUMERIC(10,2) GENERATED ALWAYS AS (
    ROUND((amount_pence::NUMERIC / 100) * (1 - charity_pct/100), 2)
  ) STORED,
  charity_contribution  NUMERIC(10,2) GENERATED ALWAYS AS (
    ROUND((amount_pence::NUMERIC / 100) * (charity_pct/100), 2)
  ) STORED,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- SCORES
-- ─────────────────────────────────────────────
CREATE TABLE scores (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  score_value INT NOT NULL CHECK (score_value BETWEEN 1 AND 45),
  played_on   DATE NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for fast latest-5 lookups
CREATE INDEX scores_user_date_idx ON scores(user_id, played_on DESC);

-- Trigger: enforce rolling window of 5 scores per user
CREATE OR REPLACE FUNCTION enforce_score_limit()
RETURNS TRIGGER AS $$
DECLARE
  excess_count INT;
BEGIN
  SELECT COUNT(*) - 5 INTO excess_count
  FROM scores WHERE user_id = NEW.user_id;
  
  IF excess_count > 0 THEN
    DELETE FROM scores
    WHERE id IN (
      SELECT id FROM scores
      WHERE user_id = NEW.user_id
      ORDER BY played_on ASC, created_at ASC
      LIMIT excess_count
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_score_limit
AFTER INSERT ON scores
FOR EACH ROW EXECUTE FUNCTION enforce_score_limit();

-- View: latest 5 scores per user (convenience)
CREATE VIEW user_latest_scores AS
SELECT DISTINCT ON (user_id)
  user_id,
  array_agg(score_value ORDER BY played_on DESC) OVER (
    PARTITION BY user_id
    ORDER BY played_on DESC
    ROWS BETWEEN CURRENT ROW AND 4 FOLLOWING
  ) AS score_array,
  MAX(played_on) OVER (PARTITION BY user_id) AS last_played
FROM scores;

-- ─────────────────────────────────────────────
-- DRAWS
-- ─────────────────────────────────────────────
CREATE TABLE draws (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  month            DATE NOT NULL UNIQUE,         -- e.g. 2026-04-01
  draw_type        draw_type NOT NULL DEFAULT 'random',
  status           draw_status NOT NULL DEFAULT 'scheduled',
  drawn_numbers    INT[] CHECK (array_length(drawn_numbers, 1) = 5),  -- 5 winning numbers
  total_pool       NUMERIC(12,2),
  jackpot_pool     NUMERIC(12,2),
  four_match_pool  NUMERIC(12,2),
  three_match_pool NUMERIC(12,2),
  jackpot_rollover NUMERIC(12,2) DEFAULT 0,      -- carried from previous
  active_subs      INT,
  published_at     TIMESTAMPTZ,
  simulation_data  JSONB,                         -- pre-publish sim results
  notes            TEXT,
  created_by       UUID REFERENCES profiles(id),
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- DRAW ENTRIES  (snapshot of user scores at draw time)
-- ─────────────────────────────────────────────
CREATE TABLE draw_entries (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  draw_id     UUID NOT NULL REFERENCES draws(id),
  user_id     UUID NOT NULL REFERENCES profiles(id),
  score_array INT[] NOT NULL,     -- snapshot of user's 5 scores
  matched     INT,                -- 3, 4, or 5 (null = no win)
  win_tier    win_tier,
  prize_share NUMERIC(10,2),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(draw_id, user_id)
);

-- ─────────────────────────────────────────────
-- WINNERS
-- ─────────────────────────────────────────────
CREATE TABLE winners (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  draw_id         UUID NOT NULL REFERENCES draws(id),
  user_id         UUID NOT NULL REFERENCES profiles(id),
  entry_id        UUID NOT NULL REFERENCES draw_entries(id),
  win_tier        win_tier NOT NULL,
  prize_amount    NUMERIC(10,2) NOT NULL,
  payment_status  payment_status NOT NULL DEFAULT 'pending',
  proof_url       TEXT,
  proof_submitted_at TIMESTAMPTZ,
  admin_note      TEXT,
  verified_by     UUID REFERENCES profiles(id),
  verified_at     TIMESTAMPTZ,
  paid_at         TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- CHARITY DONATIONS LOG
-- ─────────────────────────────────────────────
CREATE TABLE charity_donations (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID NOT NULL REFERENCES profiles(id),
  charity_id    UUID NOT NULL REFERENCES charities(id),
  subscription_id UUID REFERENCES subscriptions(id),
  amount        NUMERIC(10,2) NOT NULL,
  period_month  DATE NOT NULL,  -- which subscription month this covers
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- STRIPE EVENTS LOG (webhook idempotency)
-- ─────────────────────────────────────────────
CREATE TABLE stripe_events (
  id           TEXT PRIMARY KEY,  -- Stripe event id
  type         TEXT NOT NULL,
  payload      JSONB NOT NULL,
  processed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- ANALYTICS HELPER VIEW
-- ─────────────────────────────────────────────
CREATE VIEW admin_summary AS
SELECT
  (SELECT COUNT(*) FROM profiles WHERE role = 'subscriber') AS total_users,
  (SELECT COUNT(*) FROM subscriptions WHERE status = 'active') AS active_subs,
  (SELECT COALESCE(SUM(amount_pence)/100.0,0) FROM subscriptions WHERE status='active') AS monthly_revenue,
  (SELECT COALESCE(SUM(amount),0) FROM charity_donations) AS total_donated,
  (SELECT COUNT(*) FROM winners WHERE payment_status = 'paid') AS total_winners_paid,
  (SELECT COALESCE(SUM(prize_amount),0) FROM winners WHERE payment_status='paid') AS total_prizes_paid;

-- ─────────────────────────────────────────────
-- ROW LEVEL SECURITY
-- ─────────────────────────────────────────────
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE draw_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE winners ENABLE ROW LEVEL SECURITY;
ALTER TABLE charity_donations ENABLE ROW LEVEL SECURITY;

-- Profiles: users see own, admins see all
CREATE POLICY "own profile" ON profiles FOR ALL USING (auth.uid() = id);
CREATE POLICY "admin all profiles" ON profiles FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Scores: users manage own
CREATE POLICY "own scores" ON scores FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "admin scores" ON scores FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Subscriptions: users see own, admins all
CREATE POLICY "own sub" ON subscriptions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "admin subs" ON subscriptions FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Winners: users see own wins
CREATE POLICY "own wins" ON winners FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "admin wins" ON winners FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Public: draws, charities visible to all authenticated
CREATE POLICY "draws public" ON draws FOR SELECT USING (auth.role() = 'authenticated');
ALTER TABLE charities ENABLE ROW LEVEL SECURITY;
CREATE POLICY "charities public" ON charities FOR SELECT USING (true);

-- ─────────────────────────────────────────────
-- SEED: Sample Charities
-- ─────────────────────────────────────────────
INSERT INTO charities (name, slug, description, long_desc, website_url, is_featured, is_active) VALUES
('Macmillan Cancer Support', 'macmillan', 'Supporting people living with cancer through every stage.', 'Macmillan Cancer Support improves the lives of people affected by cancer. If you or someone you love has been diagnosed, we are here for you — from diagnosis to treatment, work, money, and beyond.', 'https://www.macmillan.org.uk', true, true),
('British Heart Foundation', 'bhf', 'Funding life-saving heart & circulatory disease research.', 'The BHF is the UK''s leading charity funding research into heart and circulatory diseases. Thanks to donor support, they have been able to fund groundbreaking discoveries for over 60 years.', 'https://www.bhf.org.uk', true, true),
('MIND Mental Health', 'mind', 'Advice and support for anyone experiencing a mental health problem.', 'Mind provides advice and support to empower anyone experiencing a mental health problem. They campaign to improve services, raise awareness, and promote understanding.', 'https://www.mind.org.uk', false, true),
('Alzheimer''s Society', 'alzheimers', 'Care, support and research for those affected by dementia.', 'Alzheimer''s Society is the UK''s leading dementia charity. They campaign for change, fund research and provide support for all those living with dementia and their carers.', 'https://www.alzheimers.org.uk', false, true),
('Age UK', 'age-uk', 'Helping every person love later life — no matter who they are.', 'Age UK is the country''s leading charity for older people, providing lifesaving services, research, and advocacy so that everyone can love later life.', 'https://www.ageuk.org.uk', false, true);
