import { CloudSun, LayoutGrid, Music2, ShieldCheck, Sparkles, Wind, Zap, type LucideIcon } from "lucide-react";
import type { NovaApp } from "@/types/nova";

export interface NovaAppMeta { label: string; eyebrow: string; Icon: LucideIcon; }

export const NOVA_APP_META: Record<NovaApp, NovaAppMeta> = {
  climate: { label: "Climate", eyebrow: "Whole-home comfort", Icon: Wind },
  music: { label: "Music", eyebrow: "Living Room audio", Icon: Music2 },
  rooms: { label: "Rooms", eyebrow: "Five connected spaces", Icon: LayoutGrid },
  weather: { label: "Weather", eyebrow: "Local environment", Icon: CloudSun },
  energy: { label: "Energy", eyebrow: "Live home performance", Icon: Zap },
  security: { label: "Security", eyebrow: "Protected perimeter", Icon: ShieldCheck },
  automations: { label: "Automations", eyebrow: "Ambient routines", Icon: Sparkles },
};
