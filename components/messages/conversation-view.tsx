"use client"

import { useEffect, useRef, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { MessageInput } from "@/components/chat/message-input"
import { Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { usePresenceSubscription } from "@/lib/hooks/use-presence-subscription"

type Profile = {
  id: string
  username: string
  display_name: string
  avatar_url: string | null
  status: string
}

type PrivateMessage = {
  id: string
  sender_id: string
  receiver_id: string
  content: string
  is_read: boolean
  created_at: string
}

interface ConversationViewProps {
  currentUserId: string
  otherUser: Profile
  currentUserProfile: Profile | null
}

export function ConversationView({ currentUserId, otherUser, currentUserProfile }: ConversationViewProps) {
  const [messages, setMessages] = useState<PrivateMessage[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const presenceData = usePresenceSubscription()

  // Fetch initial messages
  useEffect(() => {
    const fetchMessages = async () => {
      setLoading(true)
      const { data, error } = await supabase
        .from("private_messages")
        .select("*")
        .or(`sender_id.eq.${currentUserId},receiver_id.eq.${currentUserId}`)
        .or(`sender_id.eq.${otherUser.id},receiver_id.eq.${otherUser.id}`)
        .order("created_at", { ascending: true })
        .limit(100)

      if (!error && data) {
        // Filter messages between current user and other user
        const conversationMessages = data.filter(
          (msg) =>
            (msg.sender_id === currentUserId && msg.receiver_id === otherUser.id) ||
            (msg.sender_id === otherUser.id && msg.receiver_id === currentUserId),
        )
        setMessages(conversationMessages)

        // Mark messages as read
        const unreadIds = conversationMessages
          .filter((msg) => msg.receiver_id === currentUserId && !msg.is_read)
          .map((msg) => msg.id)

        if (unreadIds.length > 0) {
          await supabase.from("private_messages").update({ is_read: true }).in("id", unreadIds)
        }
      }
      setLoading(false)
    }

    fetchMessages()
  }, [currentUserId, otherUser.id, supabase])

  // Subscribe to new messages
  useEffect(() => {
    const channel = supabase
      .channel(`conversation:${currentUserId}:${otherUser.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "private_messages",
        },
        async (payload) => {
          const newMsg = payload.new as PrivateMessage
          // Only add if it's part of this conversation
          if (
            (newMsg.sender_id === currentUserId && newMsg.receiver_id === otherUser.id) ||
            (newMsg.sender_id === otherUser.id && newMsg.receiver_id === currentUserId)
          ) {
            setMessages((prev) => [...prev, newMsg])

            // Mark as read if we received it
            if (newMsg.receiver_id === currentUserId) {
              await supabase.from("private_messages").update({ is_read: true }).eq("id", newMsg.id)
            }
          }
        },
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [currentUserId, otherUser.id, supabase])

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const handleSendMessage = async (content: string) => {
    const { error } = await supabase.from("private_messages").insert({
      sender_id: currentUserId,
      receiver_id: otherUser.id,
      content,
    })

    if (error) {
      console.error("Error sending message:", error)
    }
  }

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

  const otherUserPresence = presenceData[otherUser.id]
  const isOnline = otherUserPresence?.status === "online"

  return (
    <div className="flex flex-1 flex-col">
      {/* Conversation Header */}
      <div className="flex items-center gap-3 border-b p-4">
        <div className="relative">
          <Avatar className="h-10 w-10">
            <AvatarFallback className="bg-primary/10 text-primary font-semibold">
              {getInitials(otherUser.display_name)}
            </AvatarFallback>
          </Avatar>
          {isOnline && (
            <div className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-green-500 border-2 border-background" />
          )}
        </div>
        <div>
          <h2 className="font-semibold">{otherUser.display_name}</h2>
          <p className="text-xs text-muted-foreground">{isOnline ? "Online" : "Offline"}</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {loading ? (
          <div className="flex h-full items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex h-full items-center justify-center text-muted-foreground">
            <p>No messages yet. Start the conversation!</p>
          </div>
        ) : (
          <>
            {messages.map((message) => {
              const isOwn = message.sender_id === currentUserId
              const senderName = isOwn ? currentUserProfile?.display_name : otherUser.display_name
              const initials = isOwn
                ? getInitials(currentUserProfile?.display_name || "You")
                : getInitials(otherUser.display_name)

              return (
                <div key={message.id} className={cn("flex gap-3", isOwn && "flex-row-reverse")}>
                  <Avatar className="h-10 w-10 flex-shrink-0">
                    <AvatarFallback
                      className={cn("text-sm font-semibold", isOwn ? "bg-primary text-primary-foreground" : "bg-muted")}
                    >
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className={cn("flex flex-col", isOwn && "items-end")}>
                    <div className="flex items-baseline gap-2 mb-1">
                      <span className="text-sm font-semibold">{senderName}</span>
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

      {/* Message Input */}
      <MessageInput onSend={handleSendMessage} placeholder={`Message ${otherUser.display_name}`} />
    </div>
  )
}
