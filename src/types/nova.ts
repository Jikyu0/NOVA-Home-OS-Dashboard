export type NovaEnvironment =
  | "morning"
  | "day"
  | "sunset"
  | "night"
  | "rain";

export type NovaApp =
  | "climate"
  | "music"
  | "rooms"
  | "energy"
  | "security"
  | "automations";

export type SceneId = "morning" | "relax" | "movie" | "sleep";

export type ClimateMode = "heat" | "cool" | "auto" | "eco";

export interface NovaLocation {
  latitude: number;
  longitude: number;
  label: string;
  region: string;
  source: "device" | "fallback";
}

export interface HourlyWeather {
  time: Date;
  temperature: number;
  weatherCode: number;
  precipitationProbability: number;
}

export interface NovaWeather {
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  precipitation: number;
  weatherCode: number;
  condition: string;
  sunrise: Date;
  sunset: Date;
  timezone: string;
  hourly: HourlyWeather[];
}

