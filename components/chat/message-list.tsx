"use client"

import type { RefObject } from "react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"
import { Loader2 } from "lucide-react"

type Profile = {
  id: string
  username: string
  display_name: string
  avatar_url: string | null
}

type Message = {
  id: string
  room_id: string
  user_id: string
  content: string
  created_at: string
  profiles?: Profile
}

interface MessageListProps {
  messages: Message[]
  currentUserId: string
  loading: boolean
  messagesEndRef: RefObject<HTMLDivElement>
}

export function MessageList({ messages, currentUserId, loading, messagesEndRef }: MessageListProps) {
  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp)
    return new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(date)
  }

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      {messages.length === 0 ? (
        <div className="flex h-full items-center justify-center text-muted-foreground">
          <p>No messages yet. Start the conversation!</p>
        </div>
      ) : (
        <>
          {messages.map((message) => {
            const isOwn = message.user_id === currentUserId
            const displayName = message.profiles?.display_name || "Unknown"
            const username = message.profiles?.username || "unknown"

            return (
              <div key={message.id} className={cn("flex gap-3", isOwn && "flex-row-reverse")}>
                <Avatar className="h-10 w-10 flex-shrink-0">
                  <AvatarFallback
                    className={cn("text-sm font-semibold", isOwn ? "bg-primary text-primary-foreground" : "bg-muted")}
                  >
                    {getInitials(displayName)}
                  </AvatarFallback>
                </Avatar>
                <div className={cn("flex flex-col", isOwn && "items-end")}>
                  <div className="flex items-baseline gap-2 mb-1">
                    <span className="text-sm font-semibold">{displayName}</span>
                    <span className="text-xs text-muted-foreground">{formatTime(message.created_at)}</span>
                  </div>
                  <div
                    className={cn(
                      "rounded-lg px-4 py-2 max-w-md break-words",
                      isOwn ? "bg-primary text-primary-foreground" : "bg-muted",
                    )}
                  >
                    <p className="text-sm leading-relaxed">{message.content}</p>
                  </div>
                </div>
              </div>
            )
          })}
          <div ref={messagesEndRef} />
        </>
      )}
    </div>
  )
}
