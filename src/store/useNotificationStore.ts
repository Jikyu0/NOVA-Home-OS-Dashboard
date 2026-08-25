import { create } from "zustand";

export type NotificationTone = "info" | "success" | "warning";

export interface NovaNotification {
  id: string;
  title: string;
  message: string;
  tone: NotificationTone;
}

interface NotificationStore {
  notifications: NovaNotification[];
  notify: (notification: Omit<NovaNotification, "id">) => void;
  dismiss: (id: string) => void;
}

export const useNotificationStore = create<NotificationStore>((set) => ({
  notifications: [],
  notify: (notification) => {
    const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    set((state) => ({ notifications: [...state.notifications.slice(-2), { ...notification, id }] }));
    window.setTimeout(() => set((state) => ({ notifications: state.notifications.filter((item) => item.id !== id) })), 4200);
  },
  dismiss: (id) => set((state) => ({ notifications: state.notifications.filter((item) => item.id !== id) })),
}));
