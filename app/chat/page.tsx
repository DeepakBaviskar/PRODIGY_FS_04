import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { ChatLayout } from "@/components/chat/chat-layout"

export default async function ChatPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Fetch user profile
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  // Fetch all chat rooms
  const { data: rooms } = await supabase.from("chat_rooms").select("*").order("name")

  return <ChatLayout initialUser={user} initialProfile={profile} initialRooms={rooms || []} />
}
