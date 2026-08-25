import type {
  DailyWeather,
  HourlyWeather,
  NovaLocation,
  NovaWeather,
} from "@/types/nova";

interface OpenMeteoCurrent {
  temperature_2m: number;
  apparent_temperature: number;
  relative_humidity_2m: number;
  precipitation: number;
  weather_code: number;
}

interface OpenMeteoDaily {
  sunrise: number[];
  sunset: number[];
  time: number[];
  weather_code: number[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
  precipitation_probability_max: number[];
}

function normalizeDaily(daily: OpenMeteoDaily): DailyWeather[] {
  const count = Math.min(
    daily.time.length,
    daily.weather_code.length,
    daily.temperature_2m_max.length,
    daily.temperature_2m_min.length,
    daily.precipitation_probability_max.length,
    5,
  );

  return Array.from({ length: count }, (_, index) => ({
    date: new Date(daily.time[index] * 1000),
    weatherCode: daily.weather_code[index],
    temperatureMax: daily.temperature_2m_max[index],
    temperatureMin: daily.temperature_2m_min[index],
    precipitationProbability: daily.precipitation_probability_max[index],
  }));
}

interface OpenMeteoHourly {
  time: number[];
  temperature_2m: number[];
  weather_code: number[];
  precipitation_probability: number[];
}

interface OpenMeteoResponse {
  current: OpenMeteoCurrent;
  daily: OpenMeteoDaily;
  hourly?: OpenMeteoHourly;
  timezone: string;
}

const CONDITION_LABELS: ReadonlyArray<readonly [number[], string]> = [
  [[0], "Clear"],
  [[1, 2], "Partly cloudy"],
  [[3], "Overcast"],
  [[45, 48], "Foggy"],
  [[51, 53, 55, 56, 57], "Drizzle"],
  [[61, 63, 65, 66, 67], "Rain"],
  [[71, 73, 75, 77, 85, 86], "Snow"],
  [[80, 81, 82], "Rain showers"],
  [[95, 96, 99], "Thunderstorm"],
];

export function getWeatherCondition(code: number): string {
  return CONDITION_LABELS.find(([codes]) => codes.includes(code))?.[1] ?? "Calm";
}

function normalizeHourly(hourly?: OpenMeteoHourly): HourlyWeather[] {
  if (!hourly) return [];

  const count = Math.min(
    hourly.time.length,
    hourly.temperature_2m.length,
    hourly.weather_code.length,
    hourly.precipitation_probability.length,
    8,
  );

  return Array.from({ length: count }, (_, index) => ({
    time: new Date(hourly.time[index] * 1000),
    temperature: hourly.temperature_2m[index],
    weatherCode: hourly.weather_code[index],
    precipitationProbability: hourly.precipitation_probability[index],
  }));
}

function normalizeWeather(payload: OpenMeteoResponse): NovaWeather {
  const sunrise = payload.daily.sunrise[0];
  const sunset = payload.daily.sunset[0];

  if (!payload.current || sunrise === undefined || sunset === undefined) {
    throw new Error("Open-Meteo returned an incomplete forecast.");
  }

  return {
    temperature: payload.current.temperature_2m,
    apparentTemperature: payload.current.apparent_temperature,
    humidity: payload.current.relative_humidity_2m,
    precipitation: payload.current.precipitation,
    weatherCode: payload.current.weather_code,
    condition: getWeatherCondition(payload.current.weather_code),
    sunrise: new Date(sunrise * 1000),
    sunset: new Date(sunset * 1000),
    timezone: payload.timezone,
    hourly: normalizeHourly(payload.hourly),
    daily: normalizeDaily(payload.daily),
  };
}

export async function fetchNovaWeather(
  location: NovaLocation,
  signal?: AbortSignal,
): Promise<NovaWeather> {
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", location.latitude.toString());
  url.searchParams.set("longitude", location.longitude.toString());
  url.searchParams.set(
    "current",
    "temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code",
  );
  url.searchParams.set(
    "daily",
    "sunrise,sunset,weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
  );
  url.searchParams.set(
    "hourly",
    "temperature_2m,weather_code,precipitation_probability",
  );
  url.searchParams.set("forecast_hours", "8");
  url.searchParams.set("forecast_days", "5");
  url.searchParams.set("timezone", "auto");
  url.searchParams.set("timeformat", "unixtime");

  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Weather request failed with ${response.status}.`);
  }

  return normalizeWeather((await response.json()) as OpenMeteoResponse);
}
