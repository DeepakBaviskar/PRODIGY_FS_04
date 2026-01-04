-- Create user_presence table to track online/offline status
CREATE TABLE IF NOT EXISTS public.user_presence (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'offline' CHECK (status IN ('online', 'offline', 'away')),
  last_seen TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.user_presence ENABLE ROW LEVEL SECURITY;

-- RLS Policies for user_presence
CREATE POLICY "user_presence_select_all"
  ON public.user_presence FOR SELECT
  USING (true); -- Anyone can view presence

CREATE POLICY "user_presence_insert_own"
  ON public.user_presence FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "user_presence_update_own"
  ON public.user_presence FOR UPDATE
  USING (auth.uid() = user_id);

-- Create index for status lookups
CREATE INDEX IF NOT EXISTS user_presence_status_idx ON public.user_presence(status);
CREATE INDEX IF NOT EXISTS user_presence_updated_at_idx ON public.user_presence(updated_at DESC);
