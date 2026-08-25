import { Droplets, Gauge } from "lucide-react";
import { BlindsWidget } from "@/components/widgets/BlindsWidget";
import { ClimateWidget } from "@/components/widgets/ClimateWidget";
import { EnergyWidget } from "@/components/widgets/EnergyWidget";
import { LightsWidget } from "@/components/widgets/LightsWidget";
import { LivingRoomWidget } from "@/components/widgets/LivingRoomWidget";
import { MusicWidget } from "@/components/widgets/MusicWidget";
import { ScenesWidget } from "@/components/widgets/ScenesWidget";
import { SecurityWidget } from "@/components/widgets/SecurityWidget";
import type { NovaEnvironment, NovaWeather } from "@/types/nova";
import { getGreetingCopy } from "@/utils/greeting";

interface HomeDashboardProps {
  time: Date;
  environment: NovaEnvironment;
  environmentImage: string;
  weather: NovaWeather | null;
}

export function HomeDashboard({
  time,
  environment,
  environmentImage,
  weather,
}: HomeDashboardProps) {
  const greeting = getGreetingCopy(time, environment);
  const dateLabel = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(time);

  return (
    <main className="home-dashboard">
      <div className="welcome-row">
        <div>
          <span className="date-label">{dateLabel}</span>
          <h1>{greeting.greeting}</h1>
          <p>{greeting.message}</p>
        </div>
        {weather && (
          <div className="environment-summary" aria-label="Current weather details">
            <span><Gauge aria-hidden="true" /> Feels like <strong>{Math.round(weather.apparentTemperature)}°</strong></span>
            <span><Droplets aria-hidden="true" /> Humidity <strong>{weather.humidity}%</strong></span>
          </div>
        )}
      </div>

      <div className="home-grid">
        <LivingRoomWidget environment={environment} environmentImage={environmentImage} weather={weather} />
        <ClimateWidget />
        <LightsWidget />
        <BlindsWidget />
        <EnergyWidget />
        <SecurityWidget />
        <MusicWidget />
        <ScenesWidget />
      </div>
    </main>
  );
}
