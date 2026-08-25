import { CloudRain, Droplets, Gauge, MapPin, Sunrise, Sunset } from "lucide-react";
import { WeatherGlyph } from "@/components/navigation/WeatherGlyph";
import type { NovaEnvironment, NovaLocation, NovaWeather } from "@/types/nova";

interface WeatherAppProps { weather: NovaWeather | null; location: NovaLocation; environment: NovaEnvironment; now: Date; }

function formatTime(date: Date): string {
  return new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" }).format(date);
}

export function WeatherApp({ weather, location, environment, now }: WeatherAppProps) {
  const isNight = environment === "night";
  if (!weather) return <div className="app-empty-state"><CloudRain /><h3>Weather is reconnecting.</h3><p>NOVA will continue using the current environment and Cali fallback while live data returns.</p></div>;

  return (
    <div className="weather-app">
      <section className="weather-hero">
        <div><span className="eyebrow"><MapPin /> {location.label}, {location.region}</span><WeatherGlyph className="weather-glyph" code={weather.weatherCode} isNight={isNight} /><strong>{Math.round(weather.temperature)}°</strong><h3>{weather.condition}</h3><p>Feels like {Math.round(weather.apparentTemperature)}° · {environment} atmosphere active</p></div>
        <div className="weather-metrics"><span><Gauge /><strong>{Math.round(weather.apparentTemperature)}°</strong><small>Feels like</small></span><span><Droplets /><strong>{weather.humidity}%</strong><small>Humidity</small></span><span><CloudRain /><strong>{weather.precipitation} mm</strong><small>Precipitation</small></span></div>
      </section>
      <section className="hourly-forecast" aria-label="Hourly forecast">
        {weather.hourly.map((hour, index) => <article key={hour.time.toISOString()}><span>{index === 0 ? "Now" : formatTime(hour.time)}</span><WeatherGlyph code={hour.weatherCode} isNight={hour.time.getHours() < 6 || hour.time.getHours() >= 19} /><strong>{Math.round(hour.temperature)}°</strong><small>{hour.precipitationProbability}%</small></article>)}
      </section>
      <section className="weather-lower-grid">
        <div className="sun-cycle"><span><Sunrise /><strong>{formatTime(weather.sunrise)}</strong><small>Sunrise</small></span><i><b style={{ left: `${Math.max(8, Math.min(92, ((now.getTime() - weather.sunrise.getTime()) / (weather.sunset.getTime() - weather.sunrise.getTime())) * 100))}%` }} /></i><span><Sunset /><strong>{formatTime(weather.sunset)}</strong><small>Sunset</small></span></div>
        <div className="daily-forecast">{weather.daily.map((day, index) => <span key={day.date.toISOString()}><strong>{index === 0 ? "Today" : new Intl.DateTimeFormat("en-US", { weekday: "short" }).format(day.date)}</strong><WeatherGlyph code={day.weatherCode} isNight={false} /><small>{Math.round(day.temperatureMax)}° / {Math.round(day.temperatureMin)}°</small><i>{day.precipitationProbability}% rain</i></span>)}</div>
      </section>
    </div>
  );
}
