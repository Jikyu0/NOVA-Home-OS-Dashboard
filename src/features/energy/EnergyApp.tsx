import { BatteryCharging, Leaf, SunMedium, TrendingDown, TrendingUp, Zap } from "lucide-react";
import { batteryReserveHours, compareWithYesterday, estimateSolarKwh } from "@/features/energy/energyModel";
import { formatWatts, recentHourBars } from "@/features/energy/energyView";
import { useEnergyStore } from "@/features/energy/useEnergyStore";
import { usePowerBreakdown } from "@/features/energy/usePowerBreakdown";
import { ROOM_NAMES } from "@/features/rooms/roomsData";
import { ROOM_IDS } from "@/types/home";

const BATTERY_CHARGE_PERCENT = 74;

export function EnergyApp() {
  const ledger = useEnergyStore((state) => state.ledger);
  const power = usePowerBreakdown();
  const now = new Date();
  const change = compareWithYesterday(ledger, now);
  const bars = recentHourBars(ledger, now, 12);
  const solarKwh = estimateSolarKwh(now);
  const solarShare = ledger.todayKwh > 0 ? Math.min(100, Math.round((solarKwh / ledger.todayKwh) * 100)) : 0;
  const reserve = batteryReserveHours(BATTERY_CHARGE_PERCENT, power.total);
  const systems = [
    { label: "Lighting", value: power.lights, color: "var(--accent)" },
    { label: "Climate", value: power.climate, color: "#7eb5a5" },
    { label: "Media", value: power.media, color: "#d4a27f" },
    { label: "Always on", value: power.alwaysOn, color: "#8d91b9" },
  ];
  const devices = [
    ...ROOM_IDS.map((room) => ({ label: `${ROOM_NAMES[room]} climate`, value: power.climateByRoom[room] })),
    ...ROOM_IDS.map((room) => ({ label: `${ROOM_NAMES[room]} lights`, value: power.lightsByRoom[room] })),
    { label: "Living Room speaker", value: power.media },
  ].filter((device) => device.value > 0).sort((a, b) => b.value - a.value).slice(0, 4);
  const TrendIcon = change <= 0 ? TrendingDown : TrendingUp;
  const efficient = change <= 0;

  return (
    <div className="energy-app">
      <section className="energy-summary">
        <div>
          <span className="eyebrow">Today</span>
          <h3>{ledger.todayKwh.toFixed(1)}<small> kWh</small></h3>
          <p><TrendIcon aria-hidden="true" /> {Math.abs(change)}% {efficient ? "less" : "more"} than yesterday at this time</p>
        </div>
        <div className="energy-status">
          {efficient ? <Leaf aria-hidden="true" /> : <Zap aria-hidden="true" />}
          <strong>{formatWatts(power.total)} right now</strong>
          <small>{efficient ? "Your home is running below yesterday's pace." : "Lighting and climate are pushing usage above yesterday."}</small>
        </div>
      </section>
      <section className="energy-chart-card">
        <header><div><span className="eyebrow">Live rhythm</span><h4>Consumption through the day</h4></div><small>Last {bars.length} hours</small></header>
        <div className="phase2-energy-bars" aria-label="Hourly consumption chart">
          {bars.map((bar, index) => <span key={bar.hour} title={`${bar.hour}:00 · ${bar.kwh.toFixed(2)} kWh`}><i style={{ height: `${bar.heightPercent}%` }} /><small>{index % 2 === 0 ? `${bar.hour}:00` : ""}</small></span>)}
        </div>
      </section>
      <section className="energy-detail-grid">
        <article className="room-energy-card">
          <header><Zap aria-hidden="true" /><strong>By system · live</strong></header>
          <div>{systems.map((system) => <span key={system.label}><i style={{ background: system.color, width: `${power.total > 0 ? (system.value / power.total) * 100 : 0}%` }} /><strong>{system.label}</strong><small>{formatWatts(system.value)}</small></span>)}</div>
        </article>
        <article className="top-devices">
          <header><strong>Top devices</strong><small>Now</small></header>
          {devices.map((device, index) => <span key={device.label}><i>{index + 1}</i><strong>{device.label}</strong><small>{formatWatts(device.value)}</small></span>)}
        </article>
        <article className="renewable-card"><SunMedium aria-hidden="true" /><span><strong>{solarKwh.toFixed(1)} kWh</strong><small>Solar generated · {solarShare}% of today&apos;s use</small></span></article>
        <article className="renewable-card"><BatteryCharging aria-hidden="true" /><span><strong>{BATTERY_CHARGE_PERCENT}%</strong><small>Home battery · {Number.isFinite(reserve) ? `${reserve}h` : "∞"} reserve at this load</small></span></article>
      </section>
    </div>
  );
}
