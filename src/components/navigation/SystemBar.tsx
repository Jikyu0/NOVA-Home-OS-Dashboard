import { Home, Layers3, LayoutGrid, MapPin, Zap } from "lucide-react";
import { GlassSurface } from "@/components/glass/glass";
import { NovaLogo } from "@/components/navigation/NovaLogo";
import { WeatherGlyph } from "@/components/navigation/WeatherGlyph";
import { USER_PROFILE } from "@/features/profile/userProfile";
import { getInitials } from "@/utils/initials";
import { useNovaUiStore } from "@/store/useNovaUiStore";
import type { NovaLocation, NovaWeather } from "@/types/nova";

interface SystemBarProps {
  time: Date;
  location: NovaLocation;
  locationStatus: "locating" | "resolved" | "fallback";
  weather: NovaWeather | null;
  weatherStatus: "loading" | "ready" | "error";
}

export function SystemBar({
  time,
  location,
  locationStatus,
  weather,
  weatherStatus,
}: SystemBarProps) {
  const activeApp = useNovaUiStore((state) => state.activeApp);
  const setActiveApp = useNovaUiStore((state) => state.setActiveApp);
  const toggleSwitcher = useNovaUiStore((state) => state.toggleSwitcher);
  const timeLabel = new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(time);
  const isNight = time.getHours() < 6 || time.getHours() >= 19;
  const locationLabel = location.source === "device" ? "Near you" : location.label;

  return (
    <header className="system-bar">
      <div className="system-left">
        <NovaLogo />
        <nav className="system-nav" aria-label="Primary navigation">
          <button
            type="button"
            className={activeApp === null ? "is-active" : undefined}
            onClick={() => setActiveApp(null)}
          >
            <Home aria-hidden="true" />
            <span>Home</span>
          </button>
          <button
            type="button"
            className={activeApp === "rooms" ? "is-active" : undefined}
            onClick={() => setActiveApp("rooms")}
          >
            <LayoutGrid aria-hidden="true" />
            <span>Rooms</span>
          </button>
          <button
            type="button"
            className={activeApp === "energy" ? "is-active" : undefined}
            onClick={() => setActiveApp("energy")}
          >
            <Zap aria-hidden="true" />
            <span>Energy</span>
          </button>
        </nav>
      </div>

      <div className="system-right">
        <button type="button" className="glass-surface glass-base system-weather" onClick={() => setActiveApp("weather")} aria-label={`Open weather, ${weather ? `${Math.round(weather.temperature)} degrees and ${weather.condition}` : "currently loading"}`}>
          <span className="glass-refraction" aria-hidden="true" />
          <div
            className="location-reading"
            title={
              locationStatus === "locating"
                ? "Checking device location; using Cali meanwhile"
                : `${location.label}, ${location.region}`
            }
          >
            <MapPin aria-hidden="true" />
            <span>{locationLabel}</span>
            {locationStatus === "locating" && <i className="status-pulse" aria-hidden="true" />}
          </div>
          <div
            className="weather-reading"
            title={weatherStatus === "error" ? "Live weather is temporarily unavailable" : weather?.condition}
          >
            <WeatherGlyph code={weather?.weatherCode ?? null} isNight={isNight} />
            <span>{weather ? `${Math.round(weather.temperature)}°` : "--°"}</span>
          </div>
        </button>

        <GlassSurface className="system-time" aria-label={`Current time ${timeLabel}`}>
          {timeLabel}
        </GlassSurface>

        <button type="button" className="system-switcher-button" onClick={() => toggleSwitcher()} aria-label="Open recent applications" title="App Switcher"><Layers3 aria-hidden="true" /></button>

        <button type="button" className="avatar-button" aria-label={`Open ${USER_PROFILE.firstName}'s profile`}>
          <span>{getInitials(USER_PROFILE.fullName)}</span>
        </button>
      </div>
    </header>
  );
}
