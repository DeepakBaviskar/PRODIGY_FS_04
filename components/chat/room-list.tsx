"use client"

import { Button } from "@/components/ui/button"
import { Hash } from "lucide-react"
import { cn } from "@/lib/utils"

type Room = {
  id: string
  name: string
  description: string | null
}

interface RoomListProps {
  rooms: Room[]
  selectedRoomId: string | null
  onSelectRoom: (roomId: string) => void
}

export function RoomList({ rooms, selectedRoomId, onSelectRoom }: RoomListProps) {
  return (
    <div className="flex-1 overflow-y-auto">
      <div className="p-4">
        <h3 className="mb-2 text-xs font-semibold uppercase text-muted-foreground">Chat Rooms</h3>
        <div className="space-y-1">
          {rooms.map((room) => (
            <Button
              key={room.id}
              variant="ghost"
              className={cn(
                "w-full justify-start gap-2 font-normal",
                selectedRoomId === room.id && "bg-accent text-accent-foreground",
              )}
              onClick={() => onSelectRoom(room.id)}
            >
              <Hash className="h-4 w-4 text-muted-foreground" />
              <span>{room.name}</span>
            </Button>
          ))}
        </div>
      </div>
    </div>
  )
}
