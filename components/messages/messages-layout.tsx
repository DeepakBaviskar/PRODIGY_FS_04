"use client"

import type { User } from "@supabase/supabase-js"
import { useState } from "react"
import { UserList } from "./user-list"
import { ConversationView } from "./conversation-view"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { usePresence } from "@/lib/hooks/use-presence"

type Profile = {
  id: string
  username: string
  display_name: string
  avatar_url: string | null
  status: string
  last_seen: string
  created_at: string
}

interface MessagesLayoutProps {
  initialUser: User
  initialProfile: Profile | null
  allUsers: Profile[]
}

export function MessagesLayout({ initialUser, initialProfile, allUsers }: MessagesLayoutProps) {
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null)

  usePresence(initialUser.id)

  // Filter out current user from the list
  const otherUsers = allUsers.filter((u) => u.id !== initialUser.id)
  const selectedUser = otherUsers.find((u) => u.id === selectedUserId)

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <div className="flex w-80 flex-col border-r bg-muted/30">
        {/* Header */}
        <div className="border-b p-4">
          <div className="flex items-center gap-2 mb-4">
            <Button variant="ghost" size="icon" asChild>
              <Link href="/chat">
                <ArrowLeft className="h-5 w-5" />
              </Link>
            </Button>
            <h2 className="text-lg font-semibold">Messages</h2>
          </div>
          <p className="text-sm text-muted-foreground">Select a user to start chatting</p>
        </div>

        {/* User List */}
        <UserList
          users={otherUsers}
          currentUserId={initialUser.id}
          selectedUserId={selectedUserId}
          onSelectUser={setSelectedUserId}
        />
      </div>

      {/* Main Conversation Area */}
      <div className="flex flex-1 flex-col">
        {selectedUser ? (
          <ConversationView
            currentUserId={initialUser.id}
            otherUser={selectedUser}
            currentUserProfile={initialProfile}
          />
        ) : (
          <div className="flex flex-1 items-center justify-center text-muted-foreground">
            <p>Select a user to start a conversation</p>
          </div>
        )}
      </div>
    </div>
  )
}
