import { motion } from "motion/react";
import { Wind } from "lucide-react";
import { GlassCard } from "@/components/glass/glass";
import { useNovaUiStore } from "@/store/useNovaUiStore";
import { useSmartHomeStore } from "@/store/useSmartHomeStore";
import { climateActivity, FALLBACK_OUTSIDE_TEMPERATURE } from "@/features/energy/energyModel";
import { getComfortLabel } from "@/utils/climate";

export function ClimateWidget() {
  const climate = useSmartHomeStore((state) => state.climate);
  const target = climate.roomTargets["living-room"];
  const outside = useSmartHomeStore((state) => state.outsideTemperature);
  const activity = climateActivity(target, outside ?? FALLBACK_OUTSIDE_TEMPERATURE, climate.mode);
  const setActiveApp = useNovaUiStore((state) => state.setActiveApp);

  return (
    <GlassCard elevation="elevated" className="widget climate-widget" layoutId="nova-app-climate">
      <button
        type="button"
        className="widget-open-area"
        onClick={() => setActiveApp("climate")}
        aria-label={`Open climate controls, currently ${target} degrees`}
      >
        <span className="widget-topline">
          <span className="widget-title"><Wind aria-hidden="true" /> Climate</span>
          <span className="status-chip">{climate.mode}</span>
        </span>
        <span className="climate-dial-wrap">
          <span className="climate-dial" aria-hidden="true">
            <span className="dial-marker" />
            <span className="dial-center">
              <motion.strong key={target} initial={{ scale: 0.9 }} animate={{ scale: 1 }}>
                {target}°
              </motion.strong>
              <small>{getComfortLabel(target)}</small>
            </span>
          </span>
        </span>
        <span className="climate-caption">Living room · {activity}</span>
      </button>
    </GlassCard>
  );
}
