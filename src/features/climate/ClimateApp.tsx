import { motion } from "motion/react";
import { Minus, Plus, Thermometer, Wind } from "lucide-react";
import { GlassButton } from "@/components/glass/glass";
import { ROOMS } from "@/features/rooms/roomsData";
import { useSmartHomeStore } from "@/store/useSmartHomeStore";
import type { ClimateMode, RoomId } from "@/types/nova";
import { getComfortLabel } from "@/utils/climate";
import { useState } from "react";

const MODES: ClimateMode[] = ["heat", "cool", "auto", "eco"];

export function ClimateApp() {
  const [selectedRoom, setSelectedRoom] = useState<RoomId>("living-room");
  const climate = useSmartHomeStore((state) => state.climate);
  const setTemperature = useSmartHomeStore((state) => state.setTemperature);
  const setClimateMode = useSmartHomeStore((state) => state.setClimateMode);
  const temperature = climate.roomTargets[selectedRoom];

  return (
    <div className="climate-app app-two-column">
      <section className="climate-stage">
        <motion.div className="expanded-dial" animate={{ rotate: temperature - 22 }} transition={{ type: "spring", stiffness: 120, damping: 22 }}>
          <span>{ROOMS.find((room) => room.id === selectedRoom)?.name}</span>
          <strong>{temperature}°</strong>
          <small>{getComfortLabel(temperature)}</small>
          <GlassButton onClick={() => setTemperature(temperature - 1, selectedRoom)} aria-label="Decrease temperature"><Minus aria-hidden="true" /></GlassButton>
          <GlassButton onClick={() => setTemperature(temperature + 1, selectedRoom)} aria-label="Increase temperature"><Plus aria-hidden="true" /></GlassButton>
        </motion.div>
        <div className="climate-modes" aria-label="Climate mode">
          {MODES.map((mode) => <GlassButton key={mode} active={climate.mode === mode} aria-pressed={climate.mode === mode} onClick={() => setClimateMode(mode)}>{mode}</GlassButton>)}
        </div>
      </section>
      <aside className="app-side-panel">
        <header><span className="eyebrow">Room balance</span><h3>Comfort, room by room.</h3></header>
        <div className="room-temperature-list">
          {ROOMS.map((room) => (
            <button type="button" key={room.id} className={selectedRoom === room.id ? "is-active" : undefined} onClick={() => setSelectedRoom(room.id)}>
              <span><Thermometer aria-hidden="true" /></span><strong>{room.name}</strong><small>{climate.roomTargets[room.id]}° · {getComfortLabel(climate.roomTargets[room.id])}</small><Wind aria-hidden="true" />
            </button>
          ))}
        </div>
      </aside>
    </div>
  );
}
