import { ArrowDownRight, ArrowUpRight, Expand, Zap } from "lucide-react";
import { GlassButton, GlassCard } from "@/components/glass/glass";
import { compareWithYesterday } from "@/features/energy/energyModel";
import { formatWatts, recentHourBars } from "@/features/energy/energyView";
import { useEnergyStore } from "@/features/energy/useEnergyStore";
import { usePowerBreakdown } from "@/features/energy/usePowerBreakdown";
import { useNovaUiStore } from "@/store/useNovaUiStore";

export function EnergyWidget() {
  const setActiveApp = useNovaUiStore((state) => state.setActiveApp);
  const ledger = useEnergyStore((state) => state.ledger);
  const power = usePowerBreakdown();
  const now = new Date();
  const change = compareWithYesterday(ledger, now);
  const TrendIcon = change <= 0 ? ArrowDownRight : ArrowUpRight;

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
        <strong>{ledger.todayKwh.toFixed(1)} <small>kWh</small></strong>
      </div>
      <div className="energy-chart" aria-label="Hourly energy use trend">
        {recentHourBars(ledger, now, 9).map((bar) => <i key={bar.hour} style={{ height: `${bar.heightPercent}%` }} />)}
      </div>
      <span className="trend">
        <TrendIcon aria-hidden="true" /> {Math.abs(change)}% vs yesterday · <span data-testid="live-power">{formatWatts(power.total)}</span>
      </span>
    </GlassCard>
  );
}
