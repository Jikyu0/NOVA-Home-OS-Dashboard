import {
  Cloud,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSun,
  MoonStar,
  Snowflake,
  SunMedium,
} from "lucide-react";

interface WeatherGlyphProps {
  code: number | null;
  isNight?: boolean;
  className?: string;
}

export function WeatherGlyph({ code, isNight = false, className }: WeatherGlyphProps) {
  if (code === null) return <CloudSun className={className} aria-hidden="true" />;
  if (code === 0) {
    return isNight ? (
      <MoonStar className={className} aria-hidden="true" />
    ) : (
      <SunMedium className={className} aria-hidden="true" />
    );
  }
  if ([1, 2].includes(code)) {
    return isNight ? (
      <CloudMoon className={className} aria-hidden="true" />
    ) : (
      <CloudSun className={className} aria-hidden="true" />
    );
  }
  if ([3].includes(code)) return <Cloud className={className} aria-hidden="true" />;
  if ([45, 48].includes(code)) return <CloudFog className={className} aria-hidden="true" />;
  if ([71, 73, 75, 77, 85, 86].includes(code)) {
    return <Snowflake className={className} aria-hidden="true" />;
  }
  if ([95, 96, 99].includes(code)) {
    return <CloudLightning className={className} aria-hidden="true" />;
  }
  return <CloudRain className={className} aria-hidden="true" />;
}

