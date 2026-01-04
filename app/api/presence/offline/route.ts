import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const formData = await request.formData()
    const userId = formData.get("user_id") as string

    if (!userId) {
      return NextResponse.json({ error: "Missing user_id" }, { status: 400 })
    }

    const supabase = await createClient()

    await supabase
      .from("user_presence")
      .update({
        status: "offline",
        last_seen: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("user_id", userId)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error updating presence:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
