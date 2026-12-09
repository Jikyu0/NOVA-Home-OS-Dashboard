import { AnimatePresence, motion } from "motion/react";
import { Blinds, Lightbulb, Minus, Plus, Power, Speaker, Thermometer } from "lucide-react";
import { useState } from "react";
import { RangeControl } from "@/components/controls/RangeControl";
import { GlassButton } from "@/components/glass/glass";
import { ROOMS } from "@/features/rooms/roomsData";
import { ROOM_INVENTORY } from "@/features/rooms/roomDevices";
import { formatActiveDevices, useRoomDeviceStatus } from "@/features/rooms/useRoomDeviceStatus";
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
  const setBrightness = useSmartHomeStore((state) => state.setBrightness);
  const setLightsPower = useSmartHomeStore((state) => state.setLightsPower);
  const setBlinds = useSmartHomeStore((state) => state.setBlinds);
  const setTemperature = useSmartHomeStore((state) => state.setTemperature);
  const status = useRoomDeviceStatus(selectedRoom);
  const hasSpeaker = ROOM_INVENTORY[selectedRoom].includes("speaker");
  const target = climate.roomTargets[selectedRoom];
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
            <span className="eyebrow">{environment}</span><div><h3>{room.name}</h3><p>{room.subtitle}</p><small>{formatActiveDevices(status)}</small></div>
          </section>
          <section className="room-device-grid">
            <article className={lights.isOn ? "is-on" : undefined}>
              <header><span><Lightbulb aria-hidden="true" /> Lighting</span><button type="button" onClick={() => setLightsPower(!lights.isOn, selectedRoom)} aria-label={`Turn ${room.name} lights ${lights.isOn ? "off" : "on"}`}><Power aria-hidden="true" /></button></header>
              <strong>{lights.brightness}%</strong><RangeControl label={`${room.name} brightness`} value={lights.brightness} onChange={(value) => setBrightness(value, selectedRoom)} />
            </article>
            <article><header><span><Blinds aria-hidden="true" /> Blinds</span><small>{blinds.openPercent === 0 ? "Closed" : "Open"}</small></header><strong>{blinds.openPercent}%</strong><RangeControl label={`${room.name} blinds`} value={blinds.openPercent} onChange={(value) => setBlinds(value, selectedRoom)} /></article>
            <article><header><span><Thermometer aria-hidden="true" /> Climate</span><span className="room-stepper"><button type="button" onClick={() => setTemperature(target - 1, selectedRoom)} aria-label={`Lower ${room.name} temperature`}><Minus aria-hidden="true" /></button><button type="button" onClick={() => setTemperature(target + 1, selectedRoom)} aria-label={`Raise ${room.name} temperature`}><Plus aria-hidden="true" /></button></span></header><strong>{target}°</strong><p>Target temperature · {climate.mode}</p></article>
            <article><header><span><Speaker aria-hidden="true" /> Audio</span><small>{hasSpeaker ? (music.isPlaying ? "Playing" : "Paused") : "No speaker"}</small></header><strong>{hasSpeaker ? `${music.muted ? 0 : music.volume}%` : "—"}</strong><p>{hasSpeaker ? "Living Room speaker" : "No speaker in this room"}</p></article>
          </section>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
