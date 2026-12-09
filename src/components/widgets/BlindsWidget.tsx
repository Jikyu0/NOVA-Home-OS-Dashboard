import { motion } from "motion/react";
import { PanelTopOpen } from "lucide-react";
import { GlassCard } from "@/components/glass/glass";
import { RangeControl } from "@/components/controls/RangeControl";
import { selectLivingRoomBlinds, useSmartHomeStore } from "@/store/useSmartHomeStore";

export function BlindsWidget() {
  const openPercent = useSmartHomeStore(selectLivingRoomBlinds).openPercent;
  const setBlinds = useSmartHomeStore((state) => state.setBlinds);

  return (
    <GlassCard className="widget compact-widget blinds-widget">
      <div className="compact-header">
        <span className="device-icon"><PanelTopOpen aria-hidden="true" /></span>
        <span className="mini-status">{openPercent === 0 ? "Closed" : "Open"}</span>
      </div>
      <div className="compact-value">
        <span>Blinds</span>
        <motion.strong key={openPercent} initial={{ opacity: 0.6 }} animate={{ opacity: 1 }}>
          {openPercent}%
        </motion.strong>
      </div>
      <RangeControl label="Living Room blinds openness" value={openPercent} onChange={(value) => setBlinds(value, "living-room")} />
    </GlassCard>
  );
}

