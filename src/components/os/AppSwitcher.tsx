import { AnimatePresence, motion } from "motion/react";
import { NOVA_APP_META } from "@/features/apps/appMeta";
import { useNovaUiStore } from "@/store/useNovaUiStore";

const ALL_APPS = ["climate", "rooms", "music", "weather", "energy", "security", "automations"] as const;

export function AppSwitcher() {
  const isOpen = useNovaUiStore((state) => state.isSwitcherOpen);
  const recentApps = useNovaUiStore((state) => state.recentApps);
  const activeApp = useNovaUiStore((state) => state.activeApp);
  const openApp = useNovaUiStore((state) => state.openApp);
  const toggleSwitcher = useNovaUiStore((state) => state.toggleSwitcher);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="switcher-layer">
          <motion.button type="button" className="switcher-backdrop" aria-label="Close app switcher" onClick={() => toggleSwitcher(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.section className="glass-surface glass-overlay app-switcher" role="dialog" aria-label="Recent applications" initial={{ opacity: 0, y: 14, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10, scale: 0.98 }}>
            <span className="glass-refraction" aria-hidden="true" />
            <header><span className="eyebrow">Recent apps</span><small>Ctrl / Cmd + Shift + Space</small></header>
            <div className="switcher-cards">
              {recentApps.map((app, index) => {
                const meta = NOVA_APP_META[app];
                const Icon = meta.Icon;
                return (
                  <motion.button key={app} type="button" className={activeApp === app ? "is-active" : undefined} onClick={() => openApp(app)} whileHover={{ y: -5 }} whileTap={{ scale: 0.98 }}>
                    <span><Icon aria-hidden="true" /></span><small>{String(index + 1).padStart(2, "0")}</small><strong>{meta.label}</strong><i>{meta.eyebrow}</i>
                  </motion.button>
                );
              })}
            </div>
            <footer className="switcher-all-apps" aria-label="All applications">
              {ALL_APPS.map((app) => {
                const meta = NOVA_APP_META[app];
                const Icon = meta.Icon;
                return <button key={app} type="button" onClick={() => openApp(app)}><Icon aria-hidden="true" /><span>{meta.label}</span></button>;
              })}
            </footer>
          </motion.section>
        </div>
      )}
    </AnimatePresence>
  );
}
