import { useEffect, useRef } from "react";
import { runSimulationTick } from "@/features/simulation/simulationTick";
import { useSmartHomeStore } from "@/store/useSmartHomeStore";
import type { NovaWeather } from "@/types/nova";

export const SIMULATION_TICK_MS = 5_000;

/** Drives the simulated home: outdoor conditions in, automations and energy out. */
export function useHomeSimulation(weather: NovaWeather | null): void {
  const setOutsideTemperature = useSmartHomeStore((state) => state.setOutsideTemperature);
  const sunsetRef = useRef<Date | null>(null);
  sunsetRef.current = weather?.sunset ?? null;

  useEffect(() => {
    setOutsideTemperature(weather ? weather.temperature : null);
  }, [setOutsideTemperature, weather]);

  useEffect(() => {
    runSimulationTick(new Date(), sunsetRef.current);
    const timer = window.setInterval(() => runSimulationTick(new Date(), sunsetRef.current), SIMULATION_TICK_MS);
    return () => window.clearInterval(timer);
  }, []);
}
