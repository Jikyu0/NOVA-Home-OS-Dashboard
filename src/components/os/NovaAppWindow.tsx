import { useEffect, type ReactNode } from "react";
import { motion } from "motion/react";
import { Minus, X } from "lucide-react";
import { GlassButton } from "@/components/glass/glass";
import { NOVA_APP_META } from "@/features/apps/appMeta";
import type { NovaApp } from "@/types/nova";

interface NovaAppWindowProps {
  app: NovaApp;
  onClose: () => void;
  children: ReactNode;
}

export function NovaAppWindow({ app, onClose, children }: NovaAppWindowProps) {
  const meta = NOVA_APP_META[app];
  const Icon = meta.Icon;

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div className="app-overlay-layer">
      <motion.button type="button" className="app-overlay-backdrop" aria-label={`Close ${meta.label}`} onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
      <motion.section
        className={`glass-surface glass-overlay expanded-app expanded-app--${app}`}
        layoutId={`nova-app-${app}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="expanded-app-title"
        initial={{ opacity: 0, y: 18, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 10, scale: 0.985 }}
        transition={{ type: "spring", stiffness: 270, damping: 30 }}
      >
        <span className="glass-refraction" aria-hidden="true" />
        <header className="expanded-header">
          <div><span className="expanded-app-icon"><Icon aria-hidden="true" /></span><span><small>{meta.eyebrow}</small><h2 id="expanded-app-title">{meta.label}</h2></span></div>
          <div className="window-controls">
            <GlassButton onClick={onClose} aria-label={`Minimize ${meta.label}`}><Minus aria-hidden="true" /></GlassButton>
            <GlassButton autoFocus onClick={onClose} aria-label={`Close ${meta.label}`}><X aria-hidden="true" /></GlassButton>
          </div>
        </header>
        <div className="nova-app-content">{children}</div>
      </motion.section>
    </div>
  );
}
