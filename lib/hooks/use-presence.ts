"use client"

import { useEffect } from "react"
import { createClient } from "@/lib/supabase/client"

export function usePresence(userId: string) {
  const supabase = createClient()

  useEffect(() => {
    if (!userId) return

    // Set user as online when they connect
    const setOnline = async () => {
      await supabase
        .from("user_presence")
        .upsert({
          user_id: userId,
          status: "online",
          last_seen: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq("user_id", userId)
    }

    // Set user as offline when they disconnect
    const setOffline = async () => {
      await supabase
        .from("user_presence")
        .update({
          status: "offline",
          last_seen: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq("user_id", userId)
    }

    // Set online on mount
    setOnline()

    // Update presence every 30 seconds (heartbeat)
    const intervalId = setInterval(() => {
      setOnline()
    }, 30000)

    // Handle page visibility changes
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setOffline()
      } else {
        setOnline()
      }
    }

    // Handle beforeunload (page close/refresh)
    const handleBeforeUnload = () => {
      // Use sendBeacon for more reliable delivery
      const data = new FormData()
      data.append("user_id", userId)
      data.append("status", "offline")
      navigator.sendBeacon("/api/presence/offline", data)
    }

    document.addEventListener("visibilitychange", handleVisibilityChange)
    window.addEventListener("beforeunload", handleBeforeUnload)

    // Set offline on unmount
    return () => {
      clearInterval(intervalId)
      document.removeEventListener("visibilitychange", handleVisibilityChange)
      window.removeEventListener("beforeunload", handleBeforeUnload)
      setOffline()
    }
  }, [userId, supabase])
}
