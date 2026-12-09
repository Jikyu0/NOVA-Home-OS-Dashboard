import { motion } from "motion/react";
import { Lightbulb, Power } from "lucide-react";
import { GlassButton, GlassCard } from "@/components/glass/glass";
import { RangeControl } from "@/components/controls/RangeControl";
import { selectLivingRoomLights, useSmartHomeStore } from "@/store/useSmartHomeStore";

export function LightsWidget() {
  const lights = useSmartHomeStore(selectLivingRoomLights);
  const setBrightness = useSmartHomeStore((state) => state.setBrightness);
  const setLightsPower = useSmartHomeStore((state) => state.setLightsPower);

  return (
    <GlassCard className={`widget compact-widget lights-widget ${lights.isOn ? "device-on" : ""}`}>
      <div className="compact-header">
        <span className="device-icon"><Lightbulb aria-hidden="true" /></span>
        <GlassButton
          className="power-button"
          active={lights.isOn}
          onClick={() => setLightsPower(!lights.isOn, "living-room")}
          aria-label={`Turn lights ${lights.isOn ? "off" : "on"}`}
        >
          <Power aria-hidden="true" />
        </GlassButton>
      </div>
      <div className="compact-value">
        <span>Lights</span>
        <motion.strong key={lights.brightness} initial={{ opacity: 0.6 }} animate={{ opacity: 1 }}>
          {lights.brightness}%
        </motion.strong>
      </div>
      <RangeControl label="Living Room light brightness" value={lights.brightness} onChange={(value) => setBrightness(value, "living-room")} />
    </GlassCard>
  );
}

