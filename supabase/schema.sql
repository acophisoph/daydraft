-- DayDraft Supabase Schema
-- Run this in your Supabase SQL editor at:
-- https://supabase.com/dashboard/project/_/sql

-- Create schema
CREATE SCHEMA IF NOT EXISTS daydraft_20260427;

-- Tasks table
CREATE TABLE daydraft_20260427.tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(title) > 0 AND char_length(title) <= 500),
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'backlog' CHECK (status IN ('backlog', 'today', 'done')),
  position INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Day plans table (one per user per calendar date)
CREATE TABLE daydraft_20260427.day_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  plan_date DATE NOT NULL,
  completed_at TIMESTAMPTZ,
  reflection_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, plan_date)
);

-- Day plan tasks
CREATE TABLE daydraft_20260427.day_plan_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id UUID NOT NULL REFERENCES daydraft_20260427.day_plans(id) ON DELETE CASCADE,
  task_id UUID NOT NULL REFERENCES daydraft_20260427.tasks(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  time_estimate_minutes INTEGER NOT NULL DEFAULT 30 CHECK (time_estimate_minutes > 0 AND time_estimate_minutes <= 480),
  position INTEGER NOT NULL DEFAULT 0,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- User settings
CREATE TABLE daydraft_20260427.user_settings (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  day_start_time TIME NOT NULL DEFAULT '09:00:00',
  is_pro BOOLEAN NOT NULL DEFAULT FALSE,
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_tasks_user_id ON daydraft_20260427.tasks(user_id);
CREATE INDEX idx_tasks_status ON daydraft_20260427.tasks(user_id, status);
CREATE INDEX idx_day_plans_user_date ON daydraft_20260427.day_plans(user_id, plan_date);
CREATE INDEX idx_day_plan_tasks_plan ON daydraft_20260427.day_plan_tasks(plan_id);

-- Updated_at trigger function
CREATE OR REPLACE FUNCTION daydraft_20260427.update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tasks_updated_at
  BEFORE UPDATE ON daydraft_20260427.tasks
  FOR EACH ROW EXECUTE FUNCTION daydraft_20260427.update_updated_at();

CREATE TRIGGER user_settings_updated_at
  BEFORE UPDATE ON daydraft_20260427.user_settings
  FOR EACH ROW EXECUTE FUNCTION daydraft_20260427.update_updated_at();

-- Auto-create user settings on first login
CREATE OR REPLACE FUNCTION daydraft_20260427.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO daydraft_20260427.user_settings (user_id)
  VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION daydraft_20260427.handle_new_user();

-- RLS
ALTER TABLE daydraft_20260427.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE daydraft_20260427.day_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE daydraft_20260427.day_plan_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE daydraft_20260427.user_settings ENABLE ROW LEVEL SECURITY;

-- RLS Policies: tasks
CREATE POLICY "Users can view own tasks" ON daydraft_20260427.tasks FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own tasks" ON daydraft_20260427.tasks FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own tasks" ON daydraft_20260427.tasks FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own tasks" ON daydraft_20260427.tasks FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies: day_plans
CREATE POLICY "Users can view own day plans" ON daydraft_20260427.day_plans FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own day plans" ON daydraft_20260427.day_plans FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own day plans" ON daydraft_20260427.day_plans FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own day plans" ON daydraft_20260427.day_plans FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies: day_plan_tasks
CREATE POLICY "Users can view own day plan tasks" ON daydraft_20260427.day_plan_tasks FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own day plan tasks" ON daydraft_20260427.day_plan_tasks FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own day plan tasks" ON daydraft_20260427.day_plan_tasks FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own day plan tasks" ON daydraft_20260427.day_plan_tasks FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies: user_settings
CREATE POLICY "Users can view own settings" ON daydraft_20260427.user_settings FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own settings" ON daydraft_20260427.user_settings FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own settings" ON daydraft_20260427.user_settings FOR INSERT WITH CHECK (auth.uid() = user_id);
