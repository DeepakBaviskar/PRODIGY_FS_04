-- Seed some default chat rooms
INSERT INTO public.chat_rooms (name, description)
VALUES 
  ('general', 'General discussion for all topics'),
  ('random', 'Random conversations and fun stuff'),
  ('help', 'Get help and support from the community')
ON CONFLICT (name) DO NOTHING;
