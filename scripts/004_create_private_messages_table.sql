-- Create private_messages table for 1-on-1 messaging
CREATE TABLE IF NOT EXISTS public.private_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  receiver_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT different_users CHECK (sender_id != receiver_id)
);

-- Enable RLS
ALTER TABLE public.private_messages ENABLE ROW LEVEL SECURITY;

-- RLS Policies for private_messages - only sender and receiver can see messages
CREATE POLICY "private_messages_select_involved"
  ON public.private_messages FOR SELECT
  USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

CREATE POLICY "private_messages_insert_as_sender"
  ON public.private_messages FOR INSERT
  WITH CHECK (auth.uid() = sender_id);

CREATE POLICY "private_messages_update_as_receiver"
  ON public.private_messages FOR UPDATE
  USING (auth.uid() = receiver_id); -- Only receiver can mark as read

CREATE POLICY "private_messages_delete_own"
  ON public.private_messages FOR DELETE
  USING (auth.uid() = sender_id);

-- Create indexes for faster queries
CREATE INDEX IF NOT EXISTS private_messages_sender_id_idx ON public.private_messages(sender_id);
CREATE INDEX IF NOT EXISTS private_messages_receiver_id_idx ON public.private_messages(receiver_id);
CREATE INDEX IF NOT EXISTS private_messages_created_at_idx ON public.private_messages(created_at DESC);
CREATE INDEX IF NOT EXISTS private_messages_conversation_idx ON public.private_messages(sender_id, receiver_id, created_at DESC);
