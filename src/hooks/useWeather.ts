import { useEffect, useState } from "react";
import { fetchNovaWeather } from "@/services/weather/weather";
import type { NovaLocation, NovaWeather } from "@/types/nova";

type WeatherStatus = "loading" | "ready" | "error";

interface WeatherState {
  data: NovaWeather | null;
  status: WeatherStatus;
  error: string | null;
}

export function useWeather(location: NovaLocation): WeatherState {
  const [state, setState] = useState<WeatherState>({
    data: null,
    status: "loading",
    error: null,
  });

  useEffect(() => {
    const controller = new AbortController();
    setState((current) => ({ ...current, status: "loading", error: null }));

    void fetchNovaWeather(location, controller.signal)
      .then((data) => setState({ data, status: "ready", error: null }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setState((current) => ({
          data: current.data,
          status: "error",
          error: error instanceof Error ? error.message : "Weather is unavailable.",
        }));
      });

    return () => controller.abort();
  }, [location.latitude, location.longitude]);

  return state;
}

