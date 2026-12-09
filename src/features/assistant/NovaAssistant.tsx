import { AnimatePresence, motion } from "motion/react";
import { ArrowUp, Sparkles, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { GlassButton } from "@/components/glass/glass";
import {
  getAssistantSuggestions,
  runAssistantCommand,
  type AssistantResult,
} from "@/features/assistant/assistantCommands";
import { computePowerBreakdown } from "@/features/energy/energyModel";
import { useEnergyStore } from "@/features/energy/useEnergyStore";
import { getSecuritySummary } from "@/features/security/securitySummary";
import { useSmartHomeStore } from "@/store/useSmartHomeStore";
import { useNotificationStore } from "@/store/useNotificationStore";

export function NovaAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [result, setResult] = useState<AssistantResult | null>(null);
  const activeScene = useSmartHomeStore((state) => state.activeScene);
  const allSecure = useSmartHomeStore((state) => getSecuritySummary(state.security).allSecure);
  const notify = useNotificationStore((state) => state.notify);
  // Skip quick actions that the current reply already lists as examples.
  const suggestions = getAssistantSuggestions(activeScene, allSecure).filter(
    (suggestion) => !result?.details.includes(suggestion),
  );

  const submitCommand = (command: string) => {
    if (!command.trim()) return;
    const nextResult = runAssistantCommand(command, {
      actions: useSmartHomeStore.getState(),
      read: () => {
        const home = useSmartHomeStore.getState();
        return {
          home,
          energy: { todayKwh: useEnergyStore.getState().ledger.todayKwh, watts: computePowerBreakdown(home, home.outsideTemperature).total },
        };
      },
    });
    setResult(nextResult);
    notify({ title: "NOVA Assistant", message: nextResult.message, tone: nextResult.tone });
    setInput("");
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    submitCommand(input);
  };

  return (
    <div className="assistant-layer">
      <AnimatePresence>
        {open && (
          <motion.section
            className="glass-surface glass-overlay assistant-panel"
            role="dialog"
            aria-label="NOVA Assistant"
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
          >
            <span className="glass-refraction" aria-hidden="true" />
            <header>
              <span><Sparkles aria-hidden="true" /> NOVA Assistant</span>
              <GlassButton onClick={() => setOpen(false)} aria-label="Close NOVA Assistant"><X /></GlassButton>
            </header>
            <div className="assistant-copy">
              <span className="eyebrow">Ambient intelligence</span>
              <h2>{result ? result.message : "What can I do for you?"}</h2>
              {result && <div className="assistant-result">{result.details.map((detail) => <span key={detail}>{detail}</span>)}</div>}
            </div>
            <div className="assistant-suggestions">
              {suggestions.map((suggestion) => (
                <button type="button" key={suggestion} onClick={() => submitCommand(suggestion)}>{suggestion}</button>
              ))}
            </div>
            <form onSubmit={handleSubmit}>
              <label htmlFor="nova-command">Ask NOVA</label>
              <input
                id="nova-command"
                value={input}
                onChange={(event) => setInput(event.currentTarget.value)}
                placeholder="Try “set lights to 40%” or “movie mode”…"
                autoComplete="off"
              />
              <button type="submit" aria-label="Send command"><ArrowUp /></button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
      <motion.button
        type="button"
        className={`assistant-orb ${open ? "is-open" : ""}`}
        onClick={() => setOpen((current) => !current)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.96 }}
        aria-label={open ? "Close NOVA Assistant" : "Open NOVA Assistant"}
        aria-expanded={open}
      >
        <span aria-hidden="true"><i /><Sparkles /></span>
      </motion.button>
    </div>
  );
}
