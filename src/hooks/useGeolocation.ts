import { useEffect, useState } from "react";
import {
  CALI_FALLBACK,
  requestDeviceLocation,
} from "@/services/geolocation/geolocation";
import type { NovaLocation } from "@/types/nova";

type LocationStatus = "locating" | "resolved" | "fallback";

interface GeolocationState {
  location: NovaLocation;
  status: LocationStatus;
}

export function useGeolocation(): GeolocationState {
  const [state, setState] = useState<GeolocationState>({
    location: CALI_FALLBACK,
    status: "locating",
  });

  useEffect(() => {
    let active = true;

    void requestDeviceLocation().then((location) => {
      if (!active) return;
      setState({
        location,
        status: location.source === "device" ? "resolved" : "fallback",
      });
    });

    return () => {
      active = false;
    };
  }, []);

  return state;
}

