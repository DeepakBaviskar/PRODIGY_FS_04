"use client"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { usePresenceSubscription } from "@/lib/hooks/use-presence-subscription"
import { createClient } from "@/lib/supabase/client"
import { useEffect, useState } from "react"

type Profile = {
  id: string
  username: string
  display_name: string
  avatar_url: string | null
}

interface OnlineUsersProps {
  currentUserId: string
}

export function OnlineUsers({ currentUserId }: OnlineUsersProps) {
  const [profiles, setProfiles] = useState<Profile[]>([])
  const presenceData = usePresenceSubscription()
  const supabase = createClient()

  useEffect(() => {
    const fetchProfiles = async () => {
      const { data } = await supabase.from("profiles").select("*")
      if (data) {
        setProfiles(data.filter((p) => p.id !== currentUserId))
      }
    }
    fetchProfiles()
  }, [currentUserId, supabase])

  const onlineUsers = profiles.filter((profile) => presenceData[profile.id]?.status === "online")

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  if (onlineUsers.length === 0) {
    return (
      <div className="p-4">
        <h3 className="mb-2 text-xs font-semibold uppercase text-muted-foreground">Online Users</h3>
        <p className="text-sm text-muted-foreground">No users online</p>
      </div>
    )
  }

  return (
    <div className="border-t p-4">
      <h3 className="mb-3 text-xs font-semibold uppercase text-muted-foreground">
        Online Users ({onlineUsers.length})
      </h3>
      <div className="space-y-2">
        {onlineUsers.map((user) => (
          <div key={user.id} className="flex items-center gap-2">
            <div className="relative">
              <Avatar className="h-8 w-8">
                <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                  {getInitials(user.display_name)}
                </AvatarFallback>
              </Avatar>
              <div className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-green-500 border-2 border-background" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-medium">{user.display_name}</span>
              <span className="text-xs text-muted-foreground">@{user.username}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
