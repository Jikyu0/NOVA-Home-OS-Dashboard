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
  | "weather"
  | "energy"
  | "security"
  | "automations";

export type SceneId = "morning" | "relax" | "movie" | "sleep";

export type ClimateMode = "heat" | "cool" | "auto" | "eco";

export type RoomId = "living-room" | "bedroom" | "kitchen" | "studio" | "terrace";

export type SecurityMode = "home" | "away" | "night";

export type DoorId = "front" | "garage" | "terrace" | "studio";

export type AutomationTriggerType = "time" | "sunset" | "arrival" | "departure";

export type AutomationActionType = "scene" | "lights" | "blinds" | "temperature" | "security";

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

export interface DailyWeather {
  date: Date;
  weatherCode: number;
  temperatureMax: number;
  temperatureMin: number;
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
  daily: DailyWeather[];
}

export interface NovaAutomation {
  id: string;
  name: string;
  enabled: boolean;
  trigger: {
    type: AutomationTriggerType;
    value: string;
  };
  action: {
    type: AutomationActionType;
    value: string | number;
  };
  lastRun: string | null;
}
