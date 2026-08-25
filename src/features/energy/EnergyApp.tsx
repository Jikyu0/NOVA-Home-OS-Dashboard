import { BatteryCharging, Leaf, SunMedium, TrendingDown, Zap } from "lucide-react";
import { ENERGY_DATA } from "@/features/energy/energyData";

export function EnergyApp() {
  const maxHourly = Math.max(...ENERGY_DATA.hourly);
  return (
    <div className="energy-app">
      <section className="energy-summary">
        <div><span className="eyebrow">Today</span><h3>{ENERGY_DATA.todayKwh}<small> kWh</small></h3><p><TrendingDown /> {Math.abs(ENERGY_DATA.changePercent)}% less than yesterday</p></div>
        <div className="energy-status"><Leaf /><strong>Efficient range</strong><small>Your home is using less energy than its 7-day average.</small></div>
      </section>
      <section className="energy-chart-card">
        <header><div><span className="eyebrow">Live rhythm</span><h4>Consumption through the day</h4></div><small>12-hour view</small></header>
        <div className="phase2-energy-bars" aria-label="Hourly consumption chart">{ENERGY_DATA.hourly.map((value, index) => <span key={index}><i style={{ height: `${(value / maxHourly) * 100}%` }} /><small>{index % 2 === 0 ? `${index + 8}:00` : ""}</small></span>)}</div>
      </section>
      <section className="energy-detail-grid">
        <article className="room-energy-card"><header><Zap /><strong>By system</strong></header><div>{ENERGY_DATA.rooms.map((room) => <span key={room.label}><i style={{ background: room.color, width: `${(room.value / ENERGY_DATA.todayKwh) * 100}%` }} /><strong>{room.label}</strong><small>{room.value} kWh</small></span>)}</div></article>
        <article className="top-devices"><header><strong>Top devices</strong><small>Today</small></header>{ENERGY_DATA.devices.map((device, index) => <span key={device.label}><i>{index + 1}</i><strong>{device.label}</strong><small>{device.value} kWh</small></span>)}</article>
        <article className="renewable-card"><SunMedium /><span><strong>{ENERGY_DATA.solar.generatedKwh} kWh</strong><small>Solar generated · {ENERGY_DATA.solar.contributionPercent}% contribution</small></span></article>
        <article className="renewable-card"><BatteryCharging /><span><strong>{ENERGY_DATA.battery.chargePercent}%</strong><small>Home battery · {ENERGY_DATA.battery.reserveHours}h reserve</small></span></article>
      </section>
    </div>
  );
}
