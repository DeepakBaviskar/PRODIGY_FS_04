-- Create room_messages table for messages in public chat rooms
CREATE TABLE IF NOT EXISTS public.room_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID NOT NULL REFERENCES public.chat_rooms(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.room_messages ENABLE ROW LEVEL SECURITY;

-- RLS Policies for room_messages
CREATE POLICY "room_messages_select_all"
  ON public.room_messages FOR SELECT
  USING (true); -- Anyone can read room messages

CREATE POLICY "room_messages_insert_own"
  ON public.room_messages FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "room_messages_update_own"
  ON public.room_messages FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "room_messages_delete_own"
  ON public.room_messages FOR DELETE
  USING (auth.uid() = user_id);

-- Create indexes for faster queries
CREATE INDEX IF NOT EXISTS room_messages_room_id_idx ON public.room_messages(room_id);
CREATE INDEX IF NOT EXISTS room_messages_created_at_idx ON public.room_messages(created_at DESC);
CREATE INDEX IF NOT EXISTS room_messages_user_id_idx ON public.room_messages(user_id);
