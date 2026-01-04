"use client"

import type { User } from "@supabase/supabase-js"
import { useState } from "react"
import { RoomList } from "./room-list"
import { ChatRoom } from "./chat-room"
import { UserMenu } from "./user-menu"
import { usePresence } from "@/lib/hooks/use-presence"
import { OnlineUsers } from "./online-users"

type Profile = {
  id: string
  username: string
  display_name: string
  avatar_url: string | null
  status: string
  last_seen: string
  created_at: string
}

type Room = {
  id: string
  name: string
  description: string | null
  created_by: string | null
  created_at: string
}

interface ChatLayoutProps {
  initialUser: User
  initialProfile: Profile | null
  initialRooms: Room[]
}

export function ChatLayout({ initialUser, initialProfile, initialRooms }: ChatLayoutProps) {
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(initialRooms[0]?.id || null)
  const [rooms, setRooms] = useState<Room[]>(initialRooms)

  usePresence(initialUser.id)

  const selectedRoom = rooms.find((room) => room.id === selectedRoomId)

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <div className="flex w-80 flex-col border-r bg-muted/30">
        {/* User Header */}
        <div className="border-b p-4">
          <UserMenu user={initialUser} profile={initialProfile} />
        </div>

        {/* Room List */}
        <RoomList rooms={rooms} selectedRoomId={selectedRoomId} onSelectRoom={setSelectedRoomId} />

        {/* Online Users */}
        <OnlineUsers currentUserId={initialUser.id} />
      </div>

      {/* Main Chat Area */}
      <div className="flex flex-1 flex-col">
        {selectedRoom ? (
          <ChatRoom room={selectedRoom} userId={initialUser.id} profile={initialProfile} />
        ) : (
          <div className="flex flex-1 items-center justify-center text-muted-foreground">
            <p>Select a room to start chatting</p>
          </div>
        )}
      </div>
    </div>
  )
}
