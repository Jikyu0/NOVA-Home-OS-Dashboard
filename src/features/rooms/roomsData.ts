import type { RoomId } from "@/types/nova";

export interface RoomDefinition {
  id: RoomId;
  name: string;
  subtitle: string;
}

export const ROOMS: RoomDefinition[] = [
  { id: "living-room", name: "Living Room", subtitle: "The heart of home" },
  { id: "bedroom", name: "Bedroom", subtitle: "Quiet and restorative" },
  { id: "kitchen", name: "Kitchen", subtitle: "Ready for your next ritual" },
  { id: "studio", name: "Studio", subtitle: "Focused and balanced" },
  { id: "terrace", name: "Terrace", subtitle: "Open air, softly lit" },
];

export const ROOM_NAMES = Object.fromEntries(
  ROOMS.map((room) => [room.id, room.name]),
) as Record<RoomId, string>;
