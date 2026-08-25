import { Camera, ChevronRight, LockKeyhole, ShieldCheck } from "lucide-react";
import { GlassCard } from "@/components/glass/glass";
import { useNovaUiStore } from "@/store/useNovaUiStore";
import { useSmartHomeStore } from "@/store/useSmartHomeStore";

export function SecurityWidget() {
  const security = useSmartHomeStore((state) => state.security);
  const setActiveApp = useNovaUiStore((state) => state.setActiveApp);

  return (
    <GlassCard className="widget compact-widget security-widget" layoutId="nova-app-security">
      <button type="button" className="widget-open-area" onClick={() => setActiveApp("security")}>
        <span className="compact-header">
          <span className="device-icon security-icon"><ShieldCheck aria-hidden="true" /></span>
          <ChevronRight aria-hidden="true" />
        </span>
        <span className="security-copy">
          <span>Security</span>
          <strong>{security.allSecure ? "All secure" : "Attention needed"}</strong>
        </span>
        <span className="security-stats">
          <span><LockKeyhole aria-hidden="true" /> {security.lockedDoors} locked</span>
          <span><Camera aria-hidden="true" /> {security.activeCameras} active</span>
        </span>
      </button>
    </GlassCard>
  );
}

