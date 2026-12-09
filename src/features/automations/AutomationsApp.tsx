import { AnimatePresence, motion } from "motion/react";
import { Clock3, MapPin, Pencil, Play, Plus, Sparkles, Sun, Trash2, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { GlassButton } from "@/components/glass/glass";
import { executeAutomation } from "@/features/automations/automationRuntime";
import { describeSchedule } from "@/features/automations/automationScheduler";
import { useAutomationStore } from "@/features/automations/useAutomationStore";
import { useNotificationStore } from "@/store/useNotificationStore";
import { useSmartHomeStore } from "@/store/useSmartHomeStore";
import type { AutomationActionType, AutomationTriggerType, NovaAutomation } from "@/types/nova";

const TRIGGER_ICONS: Record<AutomationTriggerType, typeof Clock3> = { time: Clock3, sunset: Sun, arrival: MapPin, departure: MapPin };

function formatLastRun(iso: string): string {
  return new Intl.DateTimeFormat("en-US", { weekday: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
}

function newAutomation(): NovaAutomation {
  return { id: crypto.randomUUID(), name: "New automation", enabled: true, trigger: { type: "time", value: "08:00" }, action: { type: "scene", value: "relax" }, lastRun: null };
}

interface AutomationEditorProps { automation: NovaAutomation; onCancel: () => void; onSave: (automation: NovaAutomation) => void; }

function AutomationEditor({ automation, onCancel, onSave }: AutomationEditorProps) {
  const [draft, setDraft] = useState(automation);
  const handleSubmit = (event: FormEvent) => { event.preventDefault(); onSave(draft); };
  const actionOptions: Record<AutomationActionType, Array<{ value: string; label: string }>> = {
    scene: ["morning", "relax", "movie", "sleep"].map((value) => ({ value, label: `${value[0].toUpperCase()}${value.slice(1)} scene` })),
    lights: ["0", "15", "45", "80", "100"].map((value) => ({ value, label: `${value}% brightness` })),
    blinds: ["0", "50", "100"].map((value) => ({ value, label: `${value}% open` })),
    temperature: ["18", "20", "21", "22", "24"].map((value) => ({ value, label: `${value}°` })),
    security: ["home", "away", "night"].map((value) => ({ value, label: `${value[0].toUpperCase()}${value.slice(1)} mode` })),
  };

  return (
    <motion.form className="automation-editor" onSubmit={handleSubmit} initial={{ opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0 }}>
      <header><div><span className="eyebrow">Routine builder</span><h3>Shape a quiet response.</h3></div><GlassButton onClick={onCancel} aria-label="Close editor"><X /></GlassButton></header>
      <label><span>Name</span><input required value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.currentTarget.value })} /></label>
      <div className="form-pair">
        <label><span>Trigger</span><select value={draft.trigger.type} onChange={(event) => setDraft({ ...draft, trigger: { ...draft.trigger, type: event.currentTarget.value as AutomationTriggerType } })}><option value="time">At a time</option><option value="sunset">Around sunset</option><option value="arrival">On arrival</option><option value="departure">On departure</option></select></label>
        <label><span>Trigger detail</span><input required value={draft.trigger.value} onChange={(event) => setDraft({ ...draft, trigger: { ...draft.trigger, value: event.currentTarget.value } })} /></label>
      </div>
      <div className="form-pair">
        <label><span>Action</span><select value={draft.action.type} onChange={(event) => { const type = event.currentTarget.value as AutomationActionType; setDraft({ ...draft, action: { type, value: actionOptions[type][0].value } }); }}><option value="scene">Activate scene</option><option value="lights">Set lights</option><option value="blinds">Set blinds</option><option value="temperature">Set temperature</option><option value="security">Security mode</option></select></label>
        <label><span>Action value</span><select value={String(draft.action.value)} onChange={(event) => setDraft({ ...draft, action: { ...draft.action, value: event.currentTarget.value } })}>{actionOptions[draft.action.type].map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
      </div>
      <label className="enabled-row"><input type="checkbox" checked={draft.enabled} onChange={(event) => setDraft({ ...draft, enabled: event.currentTarget.checked })} /><span>Automation enabled</span></label>
      <button type="submit" className="primary-action"><Sparkles /> Save automation</button>
    </motion.form>
  );
}

export function AutomationsApp() {
  const [editing, setEditing] = useState<NovaAutomation | null>(null);
  const automations = useAutomationStore((state) => state.automations);
  const saveAutomation = useAutomationStore((state) => state.saveAutomation);
  const deleteAutomation = useAutomationStore((state) => state.deleteAutomation);
  const toggleAutomation = useAutomationStore((state) => state.toggleAutomation);
  const markRun = useAutomationStore((state) => state.markRun);
  const notify = useNotificationStore((state) => state.notify);

  const run = (automation: NovaAutomation) => {
    const message = executeAutomation(automation, useSmartHomeStore.getState());
    markRun(automation.id);
    notify({ title: automation.name, message, tone: "success" });
  };

  return (
    <div className="automations-app">
      <section className="automation-list-panel">
        <header><div><span className="eyebrow">Your routines</span><h3>The home moves with you.</h3></div><button type="button" className="primary-action" onClick={() => setEditing(newAutomation())}><Plus /> New automation</button></header>
        <div className="automation-list">
          {automations.map((automation) => { const TriggerIcon = TRIGGER_ICONS[automation.trigger.type]; return (
            <article key={automation.id} className={automation.enabled ? "is-enabled" : undefined}>
              <button type="button" className="automation-toggle" aria-label={`${automation.enabled ? "Disable" : "Enable"} ${automation.name}`} aria-pressed={automation.enabled} onClick={() => toggleAutomation(automation.id)}><i /></button>
              <span className="automation-icon"><TriggerIcon /></span>
              <div><strong>{automation.name}</strong><small>{describeSchedule(automation.trigger)}{automation.lastRun ? ` · Last run ${formatLastRun(automation.lastRun)}` : ""}</small><p>{automation.action.type} → {automation.action.value}</p></div>
              <span className="automation-actions"><GlassButton onClick={() => run(automation)} aria-label={`Run ${automation.name} now`}><Play /></GlassButton><GlassButton onClick={() => setEditing(automation)} aria-label={`Edit ${automation.name}`}><Pencil /></GlassButton><GlassButton onClick={() => { deleteAutomation(automation.id); notify({ title: "Automation removed", message: `${automation.name} was deleted.`, tone: "info" }); }} aria-label={`Delete ${automation.name}`}><Trash2 /></GlassButton></span>
            </article>
          ); })}
        </div>
      </section>
      <AnimatePresence mode="wait">{editing ? <AutomationEditor key={editing.id} automation={editing} onCancel={() => setEditing(null)} onSave={(automation) => { saveAutomation(automation); setEditing(null); notify({ title: "Automation saved", message: `${automation.name} is ready.`, tone: "success" }); }} /> : <aside className="automation-insight"><Sparkles /><span className="eyebrow">Ambient orchestration</span><h3>{automations.filter((item) => item.enabled).length} routines are listening.</h3><p>Timed and sunset routines run on their own while NOVA is open, through the same controls you use. Everything stays on this device.</p></aside>}</AnimatePresence>
    </div>
  );
}
