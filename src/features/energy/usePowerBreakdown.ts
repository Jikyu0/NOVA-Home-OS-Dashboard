import { useMemo } from "react";
import { computePowerBreakdown, type PowerBreakdown } from "@/features/energy/energyModel";
import { useSmartHomeStore } from "@/store/useSmartHomeStore";

/** Live power draw derived from the current device state. */
export function usePowerBreakdown(): PowerBreakdown {
  const roomLights = useSmartHomeStore((state) => state.roomLights);
  const climate = useSmartHomeStore((state) => state.climate);
  const music = useSmartHomeStore((state) => state.music);
  const security = useSmartHomeStore((state) => state.security);
  const outsideTemperature = useSmartHomeStore((state) => state.outsideTemperature);
  return useMemo(
    () => computePowerBreakdown({ roomLights, climate, music, security }, outsideTemperature),
    [roomLights, climate, music, security, outsideTemperature],
  );
}
