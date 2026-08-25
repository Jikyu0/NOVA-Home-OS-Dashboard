import type { NovaEnvironment, NovaWeather } from "@/types/nova";

const RAIN_CODES = new Set([
  51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 71, 73, 75, 77, 80, 81, 82,
  85, 86, 95, 96, 99,
]);

interface EnvironmentInput {
  now: Date;
  weather: NovaWeather | null;
}

export function isRainEnvironment(
  weatherCode: number,
  precipitation: number,
): boolean {
  return precipitation > 0.05 || RAIN_CODES.has(weatherCode);
}

export function resolveNovaEnvironment({
  now,
  weather,
}: EnvironmentInput): NovaEnvironment {
  if (
    weather &&
    isRainEnvironment(weather.weatherCode, weather.precipitation)
  ) {
    return "rain";
  }

  if (weather) {
    const nowTime = now.getTime();
    const sunrise = weather.sunrise.getTime();
    const sunset = weather.sunset.getTime();
    const minute = 60_000;

    if (nowTime >= sunrise - 45 * minute && nowTime < sunrise + 120 * minute) {
      return "morning";
    }

    if (nowTime >= sunset - 75 * minute && nowTime < sunset + 45 * minute) {
      return "sunset";
    }

    if (nowTime >= sunrise + 120 * minute && nowTime < sunset - 75 * minute) {
      return "day";
    }

    return "night";
  }

  const hour = now.getHours();
  if (hour >= 5 && hour < 9) return "morning";
  if (hour >= 9 && hour < 17) return "day";
  if (hour >= 17 && hour < 19) return "sunset";
  return "night";
}

