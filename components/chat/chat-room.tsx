"use client"

import { useEffect, useRef, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { MessageList } from "./message-list"
import { MessageInput } from "./message-input"
import { Hash } from "lucide-react"

type Room = {
  id: string
  name: string
  description: string | null
}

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

interface ChatRoomProps {
  room: Room
  userId: string
  profile: Profile | null
}

export function ChatRoom({ room, userId, profile }: ChatRoomProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Fetch initial messages
  useEffect(() => {
    const fetchMessages = async () => {
      setLoading(true)
      const { data, error } = await supabase
        .from("room_messages")
        .select(
          `
          *,
          profiles:user_id (
            id,
            username,
            display_name,
            avatar_url
          )
        `,
        )
        .eq("room_id", room.id)
        .order("created_at", { ascending: true })
        .limit(100)

      if (!error && data) {
        setMessages(data as Message[])
      }
      setLoading(false)
    }

    fetchMessages()
  }, [room.id, supabase])

  // Subscribe to new messages
  useEffect(() => {
    const channel = supabase
      .channel(`room:${room.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "room_messages",
          filter: `room_id=eq.${room.id}`,
        },
        async (payload) => {
          // Fetch the profile for the new message
          const { data: profileData } = await supabase
            .from("profiles")
            .select("id, username, display_name, avatar_url")
            .eq("id", payload.new.user_id)
            .single()

          const newMessage = {
            ...payload.new,
            profiles: profileData,
          } as Message

          setMessages((prev) => [...prev, newMessage])
        },
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [room.id, supabase])

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const handleSendMessage = async (content: string) => {
    const { error } = await supabase.from("room_messages").insert({
      room_id: room.id,
      user_id: userId,
      content,
    })

    if (error) {
      console.error("Error sending message:", error)
    }
  }

  return (
    <div className="flex flex-1 flex-col">
      {/* Room Header */}
      <div className="flex items-center gap-2 border-b p-4">
        <Hash className="h-5 w-5 text-muted-foreground" />
        <div>
          <h2 className="font-semibold">{room.name}</h2>
          {room.description && <p className="text-sm text-muted-foreground">{room.description}</p>}
        </div>
      </div>

      {/* Messages */}
      <MessageList messages={messages} currentUserId={userId} loading={loading} messagesEndRef={messagesEndRef} />

      {/* Message Input */}
      <MessageInput onSend={handleSendMessage} placeholder={`Message #${room.name}`} />
    </div>
  )
}
