import type { NovaAutomation } from "@/types/nova";

/** How long after its scheduled minute an automation may still fire (covers throttled tabs). */
export const DUE_WINDOW_MS = 5 * 60_000;
const FALLBACK_SUNSET = { hours: 18, minutes: 30 };

type Trigger = NovaAutomation["trigger"];

function sunsetOffsetMinutes(value: string): number {
  const match = value.match(/([+-])\s*(\d{1,3})\s*min/iu);
  if (!match) return 0;
  return (match[1] === "-" ? -1 : 1) * Number(match[2]);
}

/** The moment today when a time-based trigger should fire, or null for event triggers. */
export function scheduledTimeToday(trigger: Trigger, now: Date, sunset: Date | null): Date | null {
  if (trigger.type === "time") {
    const match = trigger.value.trim().match(/^(\d{1,2}):(\d{2})$/u);
    if (!match) return null;
    const hours = Number(match[1]);
    const minutes = Number(match[2]);
    if (hours > 23 || minutes > 59) return null;
    return new Date(now.getFullYear(), now.getMonth(), now.getDate(), hours, minutes);
  }
  if (trigger.type === "sunset") {
    const base = sunset
      ? new Date(now.getFullYear(), now.getMonth(), now.getDate(), sunset.getHours(), sunset.getMinutes())
      : new Date(now.getFullYear(), now.getMonth(), now.getDate(), FALLBACK_SUNSET.hours, FALLBACK_SUNSET.minutes);
    return new Date(base.getTime() + sunsetOffsetMinutes(trigger.value) * 60_000);
  }
  return null;
}

/** Enabled automations whose schedule has arrived and that have not run for this occurrence. */
export function findDueAutomations(automations: NovaAutomation[], now: Date, sunset: Date | null): NovaAutomation[] {
  return automations.filter((automation) => {
    if (!automation.enabled) return false;
    const scheduled = scheduledTimeToday(automation.trigger, now, sunset);
    if (!scheduled) return false;
    const sinceScheduled = now.getTime() - scheduled.getTime();
    if (sinceScheduled < 0 || sinceScheduled >= DUE_WINDOW_MS) return false;
    const lastRun = automation.lastRun ? Date.parse(automation.lastRun) : Number.NaN;
    return Number.isNaN(lastRun) || lastRun < scheduled.getTime();
  });
}

export function describeSchedule(trigger: Trigger): string {
  if (trigger.type === "time") return `Every day at ${trigger.value}`;
  if (trigger.type === "sunset") {
    const offset = sunsetOffsetMinutes(trigger.value);
    if (offset === 0) return "At sunset";
    return `${Math.abs(offset)} min ${offset < 0 ? "before" : "after"} sunset`;
  }
  const who = trigger.value.trim() ? trigger.value.trim().toLowerCase() : "someone";
  return `When ${who} ${trigger.type === "arrival" ? "arrives" : "leaves"} · run manually in this demo`;
}
