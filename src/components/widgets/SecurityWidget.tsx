import { Camera, ChevronRight, LockKeyhole, ShieldAlert, ShieldCheck } from "lucide-react";
import { GlassCard } from "@/components/glass/glass";
import { getSecuritySummary } from "@/features/security/securitySummary";
import { useNovaUiStore } from "@/store/useNovaUiStore";
import { useSmartHomeStore } from "@/store/useSmartHomeStore";

export function SecurityWidget() {
  const security = useSmartHomeStore((state) => state.security);
  const setActiveApp = useNovaUiStore((state) => state.setActiveApp);
  const summary = getSecuritySummary(security);
  const ShieldIcon = summary.allSecure ? ShieldCheck : ShieldAlert;

  return (
    <GlassCard className="widget compact-widget security-widget" layoutId="nova-app-security">
      <button type="button" className="widget-open-area" onClick={() => setActiveApp("security")} aria-label={`Open Security, ${summary.headline}`}>
        <span className="compact-header">
          <span className="device-icon security-icon"><ShieldIcon aria-hidden="true" /></span>
          <ChevronRight aria-hidden="true" />
        </span>
        <span className="security-copy">
          <span>{summary.alarmLabel}</span>
          <strong>{summary.headline}</strong>
        </span>
        <span className="security-stats">
          <span><LockKeyhole aria-hidden="true" /> {summary.lockedDoors}/{summary.totalDoors} locked</span>
          <span><Camera aria-hidden="true" /> {security.activeCameras} active</span>
        </span>
      </button>
    </GlassCard>
  );
}
