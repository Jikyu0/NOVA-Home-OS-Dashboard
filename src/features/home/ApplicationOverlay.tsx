import { useEffect } from "react";
import { motion } from "motion/react";
import {
  Activity,
  Camera,
  ChevronDown,
  Fan,
  LayoutGrid,
  LockKeyhole,
  Minus,
  Music2,
  Pause,
  Play,
  Plus,
  ShieldCheck,
  SkipBack,
  SkipForward,
  Sparkles,
  Volume2,
  Wind,
  X,
  Zap,
} from "lucide-react";
import { GlassButton } from "@/components/glass/glass";
import { RangeControl } from "@/components/controls/RangeControl";
import { useSmartHomeStore } from "@/store/useSmartHomeStore";
import type { ClimateMode, NovaApp } from "@/types/nova";

interface ApplicationOverlayProps {
  app: NovaApp;
  onClose: () => void;
}

const APP_COPY: Record<NovaApp, { label: string; eyebrow: string; Icon: typeof Wind }> = {
  climate: { label: "Climate", eyebrow: "Whole-home comfort", Icon: Wind },
  music: { label: "Now Playing", eyebrow: "Living Room audio", Icon: Music2 },
  rooms: { label: "Rooms", eyebrow: "Six connected spaces", Icon: LayoutGrid },
  energy: { label: "Energy", eyebrow: "Live home performance", Icon: Zap },
  security: { label: "Security", eyebrow: "Protected perimeter", Icon: ShieldCheck },
  automations: { label: "Automations", eyebrow: "Ambient routines", Icon: Sparkles },
};

function ClimatePanel() {
  const climate = useSmartHomeStore((state) => state.climate);
  const setTemperature = useSmartHomeStore((state) => state.setTemperature);
  const setClimateMode = useSmartHomeStore((state) => state.setClimateMode);
  const modes: ClimateMode[] = ["heat", "cool", "auto", "eco"];

  return (
    <div className="expanded-climate">
      <div className="expanded-dial">
        <span>Living Room</span>
        <strong>{climate.targetTemperature}°</strong>
        <small>Comfort</small>
        <GlassButton onClick={() => setTemperature(climate.targetTemperature - 1)} aria-label="Decrease temperature">
          <Minus aria-hidden="true" />
        </GlassButton>
        <GlassButton onClick={() => setTemperature(climate.targetTemperature + 1)} aria-label="Increase temperature">
          <Plus aria-hidden="true" />
        </GlassButton>
      </div>
      <div className="climate-modes" aria-label="Climate mode">
        {modes.map((mode) => (
          <GlassButton
            key={mode}
            active={climate.mode === mode}
            aria-pressed={climate.mode === mode}
            onClick={() => setClimateMode(mode)}
          >
            {mode}
          </GlassButton>
        ))}
      </div>
      <div className="room-temperatures">
        <span><i><Wind /></i><strong>Living Room</strong><small>{climate.targetTemperature}° · Active</small></span>
        <span><i><Fan /></i><strong>Bedroom</strong><small>21° · Balanced</small></span>
        <span><i><Activity /></i><strong>Studio</strong><small>20° · Eco</small></span>
      </div>
    </div>
  );
}

function MusicPanel() {
  const music = useSmartHomeStore((state) => state.music);
  const toggleMusic = useSmartHomeStore((state) => state.toggleMusic);
  const setVolume = useSmartHomeStore((state) => state.setVolume);

  return (
    <div className="expanded-music">
      <div className="album-art album-art-large"><span /><i /></div>
      <div className="expanded-track">
        <span>Playing in Living Room</span>
        <h3>{music.track}</h3>
        <p>{music.artist} · Hurry Up, We&apos;re Dreaming</p>
        <div className="music-progress expanded-progress"><i style={{ width: `${music.progress}%` }} /></div>
        <div className="track-time"><span>1:24</span><span>4:03</span></div>
        <div className="expanded-player-controls">
          <GlassButton aria-label="Previous track"><SkipBack /></GlassButton>
          <button type="button" className="play-button play-button-large" onClick={toggleMusic} aria-label={music.isPlaying ? "Pause" : "Play"}>
            {music.isPlaying ? <Pause /> : <Play />}
          </button>
          <GlassButton aria-label="Next track"><SkipForward /></GlassButton>
        </div>
        <div className="volume-row">
          <Volume2 aria-hidden="true" />
          <RangeControl label="Music volume" value={music.volume} onChange={setVolume} />
          <strong>{music.volume}%</strong>
        </div>
      </div>
    </div>
  );
}

function RoomsPanel() {
  const rooms = ["Living Room", "Bedroom", "Kitchen", "Studio", "Terrace"];
  const devices = [
    ["Main light", "68%"],
    ["Climate", "22°"],
    ["Speaker", "Playing"],
    ["Blinds", "72% open"],
  ];

  return (
    <div className="future-app-content rooms-panel">
      <div className="room-tabs">
        {rooms.map((room, index) => <GlassButton key={room} active={index === 0}>{room}</GlassButton>)}
      </div>
      <div className="future-app-lead">
        <span className="eyebrow">Living Room</span>
        <h3>Calm, connected, and ready.</h3>
        <p>Quick status is available now. Full room-by-room orchestration arrives in Phase 2.</p>
      </div>
      <div className="device-preview-grid">
        {devices.map(([name, value], index) => (
          <div key={name}><span>{String(index + 1).padStart(2, "0")}</span><strong>{name}</strong><small>{value}</small></div>
        ))}
      </div>
    </div>
  );
}

function EnergyPanel() {
  const bars = [28, 44, 38, 57, 76, 61, 89, 66, 52, 73, 48, 36];
  return (
    <div className="future-app-content energy-panel">
      <div className="future-app-lead">
        <span className="eyebrow">Today</span>
        <h3>7.4 <small>kWh</small></h3>
        <p>12% less energy than yesterday. The home is performing within its efficient range.</p>
      </div>
      <div className="expanded-energy-chart">
        {bars.map((value, index) => <i key={index} style={{ height: `${value}%` }} />)}
      </div>
      <div className="energy-breakdown">
        <span><strong>Climate</strong><small>42%</small></span>
        <span><strong>Lighting</strong><small>21%</small></span>
        <span><strong>Kitchen</strong><small>17%</small></span>
      </div>
    </div>
  );
}

function SecurityPanel() {
  return (
    <div className="future-app-content security-panel">
      <div className="security-orbit"><ShieldCheck /><strong>All secure</strong><span>Perimeter checked just now</span></div>
      <div className="security-preview-list">
        <span><LockKeyhole /><strong>4 doors locked</strong><small>All entry points secured</small></span>
        <span><Camera /><strong>3 cameras active</strong><small>Front, living room, garden</small></span>
        <span><ChevronDown /><strong>Windows closed</strong><small>12 sensors connected</small></span>
      </div>
    </div>
  );
}

function AutomationsPanel() {
  return (
    <div className="future-app-content automations-panel">
      <div className="future-app-lead">
        <span className="eyebrow">Coming in Phase 2</span>
        <h3>Routines that follow the rhythm of your home.</h3>
        <p>The architecture is ready for scheduled triggers, device actions, and scene-based automations.</p>
      </div>
      <div className="automation-preview">
        {['Morning routine · 7:00 AM', 'Leaving home · When everyone leaves', 'Good night · 10:30 PM'].map((item) => <span key={item}><Sparkles />{item}</span>)}
      </div>
    </div>
  );
}

function AppContent({ app }: { app: NovaApp }) {
  if (app === "climate") return <ClimatePanel />;
  if (app === "music") return <MusicPanel />;
  if (app === "rooms") return <RoomsPanel />;
  if (app === "energy") return <EnergyPanel />;
  if (app === "security") return <SecurityPanel />;
  return <AutomationsPanel />;
}

export function ApplicationOverlay({ app, onClose }: ApplicationOverlayProps) {
  const copy = APP_COPY[app];
  const Icon = copy.Icon;

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div className="app-overlay-layer">
      <motion.button
        type="button"
        className="app-overlay-backdrop"
        aria-label="Close expanded app"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      />
      <motion.section
        className={`glass-surface glass-overlay expanded-app expanded-app--${app}`}
        layoutId={`nova-app-${app}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="expanded-app-title"
      >
        <span className="glass-refraction" aria-hidden="true" />
        <header className="expanded-header">
          <div><span className="expanded-app-icon"><Icon /></span><span><small>{copy.eyebrow}</small><h2 id="expanded-app-title">{copy.label}</h2></span></div>
          <GlassButton autoFocus onClick={onClose} aria-label={`Close ${copy.label}`}><X /></GlassButton>
        </header>
        <AppContent app={app} />
      </motion.section>
    </div>
  );
}
