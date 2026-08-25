import { ArrowDownRight, Expand, Zap } from "lucide-react";
import { GlassButton, GlassCard } from "@/components/glass/glass";
import { useNovaUiStore } from "@/store/useNovaUiStore";

const ENERGY_BARS = [36, 49, 43, 62, 82, 69, 54, 72, 46];

export function EnergyWidget() {
  const setActiveApp = useNovaUiStore((state) => state.setActiveApp);

  return (
    <GlassCard className="widget compact-widget energy-widget" layoutId="nova-app-energy">
      <div className="compact-header">
        <span className="device-icon energy-icon"><Zap aria-hidden="true" /></span>
        <GlassButton className="expand-button" onClick={() => setActiveApp("energy")} aria-label="Open Energy app">
          <Expand aria-hidden="true" />
        </GlassButton>
      </div>
      <div className="compact-value energy-value">
        <span>Energy today</span>
        <strong>7.4 <small>kWh</small></strong>
      </div>
      <div className="energy-chart" aria-label="Hourly energy use trend">
        {ENERGY_BARS.map((height, index) => <i key={index} style={{ height: `${height}%` }} />)}
      </div>
      <span className="trend"><ArrowDownRight aria-hidden="true" /> 12% vs yesterday</span>
    </GlassCard>
  );
}

