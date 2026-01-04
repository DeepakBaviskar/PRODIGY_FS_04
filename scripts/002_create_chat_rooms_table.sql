-- Create chat_rooms table for public rooms
CREATE TABLE IF NOT EXISTS public.chat_rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL,
  description TEXT,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.chat_rooms ENABLE ROW LEVEL SECURITY;

-- RLS Policies for chat_rooms - anyone can view and create rooms
CREATE POLICY "chat_rooms_select_all"
  ON public.chat_rooms FOR SELECT
  USING (true);

CREATE POLICY "chat_rooms_insert_authenticated"
  ON public.chat_rooms FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "chat_rooms_update_creator"
  ON public.chat_rooms FOR UPDATE
  USING (auth.uid() = created_by);

CREATE POLICY "chat_rooms_delete_creator"
  ON public.chat_rooms FOR DELETE
  USING (auth.uid() = created_by);

-- Create index for room name lookups
CREATE INDEX IF NOT EXISTS chat_rooms_name_idx ON public.chat_rooms(name);
