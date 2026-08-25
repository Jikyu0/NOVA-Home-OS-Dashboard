import type { RoomId } from "@/types/nova";

export interface RoomDefinition {
  id: RoomId;
  name: string;
  subtitle: string;
  temperature: number;
  devices: number;
}

export const ROOMS: RoomDefinition[] = [
  { id: "living-room", name: "Living Room", subtitle: "The heart of home", temperature: 22, devices: 6 },
  { id: "bedroom", name: "Bedroom", subtitle: "Quiet and restorative", temperature: 21, devices: 4 },
  { id: "kitchen", name: "Kitchen", subtitle: "Ready for your next ritual", temperature: 22, devices: 5 },
  { id: "studio", name: "Studio", subtitle: "Focused and balanced", temperature: 20, devices: 4 },
  { id: "terrace", name: "Terrace", subtitle: "Open air, softly lit", temperature: 24, devices: 3 },
];

export const ROOM_NAMES = Object.fromEntries(
  ROOMS.map((room) => [room.id, room.name]),
) as Record<RoomId, string>;
