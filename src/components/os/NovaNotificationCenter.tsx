import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, Info, TriangleAlert, X } from "lucide-react";
import { useNotificationStore, type NotificationTone } from "@/store/useNotificationStore";

const ICONS: Record<NotificationTone, typeof Info> = { info: Info, success: CheckCircle2, warning: TriangleAlert };

export function NovaNotificationCenter() {
  const notifications = useNotificationStore((state) => state.notifications);
  const dismiss = useNotificationStore((state) => state.dismiss);

  return (
    <aside className="notification-center" aria-label="NOVA notifications" aria-live="polite">
      <AnimatePresence initial={false}>
        {notifications.map((notification) => {
          const Icon = ICONS[notification.tone];
          return (
            <motion.div key={notification.id} className={`glass-surface glass-elevated nova-notification tone-${notification.tone}`} initial={{ opacity: 0, x: 24, scale: 0.96 }} animate={{ opacity: 1, x: 0, scale: 1 }} exit={{ opacity: 0, x: 16, scale: 0.97 }}>
              <Icon aria-hidden="true" />
              <span><strong>{notification.title}</strong><small>{notification.message}</small></span>
              <button type="button" onClick={() => dismiss(notification.id)} aria-label="Dismiss notification"><X aria-hidden="true" /></button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </aside>
  );
}
