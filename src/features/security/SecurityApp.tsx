import { AnimatePresence, motion } from "motion/react";
import { Camera, Check, LockKeyhole, ShieldAlert, ShieldCheck, ShieldOff, UnlockKeyhole, X } from "lucide-react";
import { useState } from "react";
import { GlassButton } from "@/components/glass/glass";
import { getSecuritySummary } from "@/features/security/securitySummary";
import { useNotificationStore } from "@/store/useNotificationStore";
import { useSmartHomeStore } from "@/store/useSmartHomeStore";
import type { DoorId, SecurityMode } from "@/types/nova";

const DOORS: Array<{ id: DoorId; label: string; location: string }> = [
  { id: "front", label: "Front door", location: "Main entrance" }, { id: "garage", label: "Garage", location: "West entry" },
  { id: "terrace", label: "Terrace door", location: "Living Room" }, { id: "studio", label: "Studio door", location: "North wing" },
];
const MODES: SecurityMode[] = ["home", "away", "night"];

export function SecurityApp() {
  const [pendingUnlock, setPendingUnlock] = useState<DoorId | null>(null);
  const security = useSmartHomeStore((state) => state.security);
  const setSecurityMode = useSmartHomeStore((state) => state.setSecurityMode);
  const setDoorLocked = useSmartHomeStore((state) => state.setDoorLocked);
  const lockAllDoors = useSmartHomeStore((state) => state.lockAllDoors);
  const disarmSecurity = useSmartHomeStore((state) => state.disarmSecurity);
  const armSecurity = useSmartHomeStore((state) => state.armSecurity);
  const notify = useNotificationStore((state) => state.notify);
  const summary = getSecuritySummary(security);
  const ShieldIcon = summary.allSecure ? ShieldCheck : ShieldAlert;
  const toggleAlarm = () => {
    if (security.armed) {
      disarmSecurity();
      notify({ title: "Alarm disarmed", message: "Motion and entry sensors are paused.", tone: "warning" });
    } else {
      armSecurity();
      notify({ title: "Alarm armed", message: `Armed in ${security.mode} mode.`, tone: "success" });
    }
  };

  const confirmUnlock = () => {
    if (!pendingUnlock) return;
    const label = DOORS.find((door) => door.id === pendingUnlock)?.label ?? "Door";
    setDoorLocked(pendingUnlock, false);
    notify({ title: `${label} unlocked`, message: "Security status has been updated across NOVA.", tone: "warning" });
    setPendingUnlock(null);
  };

  return (
    <div className="security-app app-two-column">
      <section className="security-stage">
        <div className={`security-orbit ${summary.allSecure ? "is-secure" : "needs-attention"}`}><ShieldIcon aria-hidden="true" /><strong>{summary.headline}</strong><span>{summary.alarmLabel} · {summary.lockedDoors} of {summary.totalDoors} doors locked</span></div>
        <div className="security-modes" aria-label="Security mode">{MODES.map((mode) => <GlassButton key={mode} active={security.armed && security.mode === mode} aria-pressed={security.armed && security.mode === mode} onClick={() => { setSecurityMode(mode); notify({ title: `${mode[0].toUpperCase()}${mode.slice(1)} mode`, message: "Alarm armed with this profile.", tone: "success" }); }}>{mode}</GlassButton>)}<GlassButton onClick={toggleAlarm}>{security.armed ? <><ShieldOff aria-hidden="true" /> Disarm</> : <><ShieldCheck aria-hidden="true" /> Arm</>}</GlassButton></div>
        {summary.unlockedDoors.length > 0 && <button type="button" className="primary-action" onClick={() => { lockAllDoors(); notify({ title: "Home secured", message: "All four doors are now locked.", tone: "success" }); }}><LockKeyhole /> Lock all doors</button>}
      </section>
      <aside className="app-side-panel security-side">
        <header><span className="eyebrow">Entry points</span><h3>Every threshold, visible.</h3></header>
        <div className="door-list">{DOORS.map((door) => { const locked = security.doors[door.id]; return <div key={door.id}><span className={locked ? "is-locked" : "is-unlocked"}>{locked ? <LockKeyhole /> : <UnlockKeyhole />}</span><strong>{door.label}</strong><small>{door.location} · {locked ? "Locked" : "Unlocked"}</small><button type="button" onClick={() => locked ? setPendingUnlock(door.id) : setDoorLocked(door.id, true)}>{locked ? "Unlock" : "Lock"}</button></div>; })}</div>
        <div className="camera-grid">{["Front", "Living Room", "Garden"].map((camera) => <span key={camera}><Camera /><i /><strong>{camera}</strong><small>Live · Privacy-safe preview</small></span>)}</div>
      </aside>
      <AnimatePresence>{pendingUnlock && <motion.div className="confirmation-layer" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><section className="glass-surface glass-overlay confirmation-dialog" role="alertdialog" aria-modal="true" aria-labelledby="unlock-title"><UnlockKeyhole /><h3 id="unlock-title">Unlock this door?</h3><p>This changes your home&apos;s secure status immediately.</p><div><GlassButton onClick={() => setPendingUnlock(null)}><X /> Cancel</GlassButton><button type="button" className="danger-action" onClick={confirmUnlock}><Check /> Confirm unlock</button></div></section></motion.div>}</AnimatePresence>
    </div>
  );
}
