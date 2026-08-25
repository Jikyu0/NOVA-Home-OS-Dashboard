import { ChevronRight, Lightbulb, SlidersHorizontal, Wind } from "lucide-react";
import { GlassCard } from "@/components/glass/glass";
import { useNovaUiStore } from "@/store/useNovaUiStore";
import type { NovaEnvironment, NovaWeather } from "@/types/nova";

interface LivingRoomWidgetProps {
  environment: NovaEnvironment;
  environmentImage: string;
  weather: NovaWeather | null;
}

export function LivingRoomWidget({
  environment,
  environmentImage,
  weather,
}: LivingRoomWidgetProps) {
  const setActiveApp = useNovaUiStore((state) => state.setActiveApp);

  return (
    <GlassCard elevation="elevated" className="widget living-widget" layoutId="nova-app-rooms">
      <img src={environmentImage} alt="Living room in the current NOVA environment" />
      <div className="living-shade" />
      <button
        type="button"
        className="widget-open-area"
        onClick={() => setActiveApp("rooms")}
        aria-label="Open Living Room controls"
      >
        <span className="widget-topline">
          <span className="eyebrow eyebrow-light">Primary space</span>
          <span className="round-arrow" aria-hidden="true">
            <ChevronRight />
          </span>
        </span>
        <span className="living-copy">
          <strong>Living Room</strong>
          <span>6 devices active</span>
        </span>
      </button>

      <div className="living-devices" aria-label="Living Room quick status">
        <span><Lightbulb aria-hidden="true" /> Main light</span>
        <span><Wind aria-hidden="true" /> {weather ? `${Math.round(weather.temperature)}°` : "Comfort"}</span>
        <span><SlidersHorizontal aria-hidden="true" /> {environment}</span>
      </div>
    </GlassCard>
  );
}

