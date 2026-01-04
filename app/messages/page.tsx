import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { MessagesLayout } from "@/components/messages/messages-layout"

export default async function MessagesPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Fetch user profile
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  // Fetch all users for the user list
  const { data: allUsers } = await supabase.from("profiles").select("*").order("display_name")

  return <MessagesLayout initialUser={user} initialProfile={profile} allUsers={allUsers || []} />
}
