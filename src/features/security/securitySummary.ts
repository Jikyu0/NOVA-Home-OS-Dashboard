import { DOOR_IDS, type SecurityState } from "@/types/home";
import type { DoorId } from "@/types/nova";

export interface SecuritySummary {
  allSecure: boolean;
  lockedDoors: number;
  totalDoors: number;
  unlockedDoors: DoorId[];
  alarmLabel: string;
  headline: string;
}

const capitalize = (value: string) => `${value[0].toUpperCase()}${value.slice(1)}`;

/** Derived security status. "All secure" requires the alarm armed and every door locked. */
export function getSecuritySummary(security: SecurityState): SecuritySummary {
  const unlockedDoors = DOOR_IDS.filter((door) => !security.doors[door]);
  const lockedDoors = DOOR_IDS.length - unlockedDoors.length;
  const allSecure = security.armed && unlockedDoors.length === 0 && security.windowsClosed;
  const headline = allSecure
    ? "All secure"
    : unlockedDoors.length > 0
      ? `${unlockedDoors.length} door${unlockedDoors.length === 1 ? "" : "s"} unlocked`
      : !security.armed ? "Alarm disarmed" : "Windows open";
  return {
    allSecure,
    lockedDoors,
    totalDoors: DOOR_IDS.length,
    unlockedDoors,
    alarmLabel: security.armed ? `Armed · ${capitalize(security.mode)}` : "Disarmed",
    headline,
  };
}
