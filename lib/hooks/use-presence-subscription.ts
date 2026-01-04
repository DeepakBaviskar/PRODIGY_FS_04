"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"

type PresenceData = {
  [userId: string]: {
    status: string
    last_seen: string
  }
}

export function usePresenceSubscription() {
  const [presenceData, setPresenceData] = useState<PresenceData>({})
  const supabase = createClient()

  useEffect(() => {
    // Fetch initial presence data
    const fetchPresence = async () => {
      const { data } = await supabase.from("user_presence").select("*")

      if (data) {
        const presenceMap: PresenceData = {}
        data.forEach((presence) => {
          presenceMap[presence.user_id] = {
            status: presence.status,
            last_seen: presence.last_seen,
          }
        })
        setPresenceData(presenceMap)
      }
    }

    fetchPresence()

    // Subscribe to presence changes
    const channel = supabase
      .channel("user_presence_changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "user_presence",
        },
        (payload) => {
          if (payload.eventType === "INSERT" || payload.eventType === "UPDATE") {
            setPresenceData((prev) => ({
              ...prev,
              [payload.new.user_id]: {
                status: payload.new.status,
                last_seen: payload.new.last_seen,
              },
            }))
          }
        },
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [supabase])

  return presenceData
}
