import { useMemo } from "react";
import { FALLBACK_OUTSIDE_TEMPERATURE } from "@/features/energy/energyModel";
import { getRoomDeviceStatus, type RoomDeviceStatus } from "@/features/rooms/roomDevices";
import { useSmartHomeStore } from "@/store/useSmartHomeStore";
import type { RoomId } from "@/types/nova";

export function useRoomDeviceStatus(room: RoomId): RoomDeviceStatus {
  const roomLights = useSmartHomeStore((state) => state.roomLights);
  const roomBlinds = useSmartHomeStore((state) => state.roomBlinds);
  const climate = useSmartHomeStore((state) => state.climate);
  const music = useSmartHomeStore((state) => state.music);
  const outside = useSmartHomeStore((state) => state.outsideTemperature);
  return useMemo(
    () => getRoomDeviceStatus({ roomLights, roomBlinds, climate, music }, room, outside ?? FALLBACK_OUTSIDE_TEMPERATURE),
    [roomLights, roomBlinds, climate, music, room, outside],
  );
}

export function formatActiveDevices(status: RoomDeviceStatus): string {
  return `${status.active} of ${status.total} device${status.total === 1 ? "" : "s"} active`;
}
