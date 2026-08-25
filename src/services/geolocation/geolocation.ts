import type { NovaLocation } from "@/types/nova";

export const CALI_FALLBACK: NovaLocation = {
  latitude: 3.4516,
  longitude: -76.532,
  label: "Cali",
  region: "Colombia",
  source: "fallback",
};

export function requestDeviceLocation(): Promise<NovaLocation> {
  if (!("geolocation" in navigator)) {
    return Promise.resolve(CALI_FALLBACK);
  }

  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        resolve({
          latitude: coords.latitude,
          longitude: coords.longitude,
          label: "Current location",
          region: "Nearby weather",
          source: "device",
        });
      },
      () => resolve(CALI_FALLBACK),
      {
        enableHighAccuracy: false,
        maximumAge: 15 * 60 * 1000,
        timeout: 8000,
      },
    );
  });
}

