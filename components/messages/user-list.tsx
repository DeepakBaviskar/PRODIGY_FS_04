"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { usePresenceSubscription } from "@/lib/hooks/use-presence-subscription"

type Profile = {
  id: string
  username: string
  display_name: string
  avatar_url: string | null
  status: string
}

type UnreadCount = {
  [userId: string]: number
}

interface UserListProps {
  users: Profile[]
  currentUserId: string
  selectedUserId: string | null
  onSelectUser: (userId: string) => void
}

export function UserList({ users, currentUserId, selectedUserId, onSelectUser }: UserListProps) {
  const [unreadCounts, setUnreadCounts] = useState<UnreadCount>({})
  const supabase = createClient()
  const presenceData = usePresenceSubscription()

  // Fetch unread message counts
  useEffect(() => {
    const fetchUnreadCounts = async () => {
      const { data } = await supabase
        .from("private_messages")
        .select("sender_id")
        .eq("receiver_id", currentUserId)
        .eq("is_read", false)

      if (data) {
        const counts: UnreadCount = {}
        data.forEach((msg) => {
          counts[msg.sender_id] = (counts[msg.sender_id] || 0) + 1
        })
        setUnreadCounts(counts)
      }
    }

    fetchUnreadCounts()

    // Subscribe to new messages
    const channel = supabase
      .channel("private_messages_unread")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "private_messages",
          filter: `receiver_id=eq.${currentUserId}`,
        },
        (payload) => {
          setUnreadCounts((prev) => ({
            ...prev,
            [payload.new.sender_id]: (prev[payload.new.sender_id] || 0) + 1,
          }))
        },
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "private_messages",
          filter: `receiver_id=eq.${currentUserId}`,
        },
        (payload) => {
          if (payload.new.is_read) {
            setUnreadCounts((prev) => {
              const newCounts = { ...prev }
              if (newCounts[payload.new.sender_id] > 0) {
                newCounts[payload.new.sender_id]--
              }
              return newCounts
            })
          }
        },
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [currentUserId, supabase])

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="p-2">
        {users.length === 0 ? (
          <div className="p-4 text-center text-sm text-muted-foreground">No users available</div>
        ) : (
          <div className="space-y-1">
            {users.map((user) => {
              const presence = presenceData[user.id]
              const isOnline = presence?.status === "online"

              return (
                <Button
                  key={user.id}
                  variant="ghost"
                  className={cn(
                    "w-full justify-start gap-3 h-auto py-3",
                    selectedUserId === user.id && "bg-accent text-accent-foreground",
                  )}
                  onClick={() => onSelectUser(user.id)}
                >
                  <div className="relative">
                    <Avatar className="h-10 w-10">
                      <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                        {getInitials(user.display_name)}
                      </AvatarFallback>
                    </Avatar>
                    {isOnline && (
                      <div className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-green-500 border-2 border-background" />
                    )}
                  </div>
                  <div className="flex flex-1 flex-col items-start">
                    <span className="font-medium text-sm">{user.display_name}</span>
                    <span className="text-xs text-muted-foreground">@{user.username}</span>
                  </div>
                  {unreadCounts[user.id] > 0 && (
                    <Badge variant="default" className="h-5 min-w-5 px-1.5 text-xs">
                      {unreadCounts[user.id]}
                    </Badge>
                  )}
                </Button>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
