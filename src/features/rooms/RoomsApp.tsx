import { AnimatePresence, motion } from "motion/react";
import { Blinds, Lightbulb, Power, Speaker, Thermometer } from "lucide-react";
import { useState } from "react";
import { RangeControl } from "@/components/controls/RangeControl";
import { GlassButton } from "@/components/glass/glass";
import { ROOMS } from "@/features/rooms/roomsData";
import { useSmartHomeStore } from "@/store/useSmartHomeStore";
import type { NovaEnvironment, RoomId } from "@/types/nova";

interface RoomsAppProps { environment: NovaEnvironment; environmentImage: string; }

export function RoomsApp({ environment, environmentImage }: RoomsAppProps) {
  const [selectedRoom, setSelectedRoom] = useState<RoomId>("living-room");
  const room = ROOMS.find((item) => item.id === selectedRoom) ?? ROOMS[0];
  const roomLights = useSmartHomeStore((state) => state.roomLights);
  const roomBlinds = useSmartHomeStore((state) => state.roomBlinds);
  const climate = useSmartHomeStore((state) => state.climate);
  const music = useSmartHomeStore((state) => state.music);
  const setRoomBrightness = useSmartHomeStore((state) => state.setRoomBrightness);
  const setRoomLightsPower = useSmartHomeStore((state) => state.setRoomLightsPower);
  const setRoomBlinds = useSmartHomeStore((state) => state.setRoomBlinds);
  const lights = roomLights[selectedRoom];
  const blinds = roomBlinds[selectedRoom];

  return (
    <div className="rooms-app">
      <nav className="room-tabs" aria-label="Choose a room">
        {ROOMS.map((item) => <GlassButton key={item.id} active={selectedRoom === item.id} onClick={() => setSelectedRoom(item.id)}>{item.name}</GlassButton>)}
      </nav>
      <AnimatePresence mode="wait">
        <motion.div key={selectedRoom} className="room-workspace" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }}>
          <section className={`room-visual room-visual--${selectedRoom}`} style={selectedRoom === "living-room" ? { backgroundImage: `linear-gradient(180deg, transparent, rgba(10,18,29,.52)), url(${environmentImage})` } : undefined}>
            <span className="eyebrow">{environment}</span><div><h3>{room.name}</h3><p>{room.subtitle}</p><small>{room.devices} devices connected</small></div>
          </section>
          <section className="room-device-grid">
            <article className={lights.isOn ? "is-on" : undefined}>
              <header><span><Lightbulb aria-hidden="true" /> Lighting</span><button type="button" onClick={() => setRoomLightsPower(selectedRoom, !lights.isOn)} aria-label={`Turn ${room.name} lights ${lights.isOn ? "off" : "on"}`}><Power /></button></header>
              <strong>{lights.brightness}%</strong><RangeControl label={`${room.name} brightness`} value={lights.brightness} onChange={(value) => setRoomBrightness(selectedRoom, value)} />
            </article>
            <article><header><span><Blinds aria-hidden="true" /> Blinds</span><small>{blinds.openPercent === 0 ? "Closed" : "Open"}</small></header><strong>{blinds.openPercent}%</strong><RangeControl label={`${room.name} blinds`} value={blinds.openPercent} onChange={(value) => setRoomBlinds(selectedRoom, value)} /></article>
            <article><header><span><Thermometer aria-hidden="true" /> Climate</span><small>{climate.mode}</small></header><strong>{climate.roomTargets[selectedRoom]}°</strong><p>Target temperature</p></article>
            <article><header><span><Speaker aria-hidden="true" /> Audio</span><small>{selectedRoom === "living-room" && music.isPlaying ? "Playing" : "Ready"}</small></header><strong>{selectedRoom === "living-room" ? `${music.volume}%` : "—"}</strong><p>{selectedRoom === "living-room" ? "Living Room speaker" : "No active session"}</p></article>
          </section>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
