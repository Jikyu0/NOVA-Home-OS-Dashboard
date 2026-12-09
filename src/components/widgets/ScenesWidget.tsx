import { Coffee, Film, MoonStar, Sunrise } from "lucide-react";
import { motion } from "motion/react";
import { useSmartHomeStore } from "@/store/useSmartHomeStore";
import type { SceneId } from "@/types/nova";
import { useNotificationStore } from "@/store/useNotificationStore";
import { describeScene } from "@/features/scenes/scenePresets";

const SCENES = [
  { id: "morning", label: "Morning", detail: "Bright start", Icon: Sunrise },
  { id: "relax", label: "Relax", detail: "Soft & warm", Icon: Coffee },
  { id: "movie", label: "Movie", detail: "Cinema ready", Icon: Film },
  { id: "sleep", label: "Sleep", detail: "Good night", Icon: MoonStar },
] satisfies Array<{ id: SceneId; label: string; detail: string; Icon: typeof Sunrise }>;

export function ScenesWidget() {
  const activeScene = useSmartHomeStore((state) => state.activeScene);
  const activateScene = useSmartHomeStore((state) => state.activateScene);
  const notify = useNotificationStore((state) => state.notify);

  return (
    <section className="scenes-widget" aria-labelledby="scenes-title">
      <div className="scenes-heading">
        <span className="eyebrow" id="scenes-title">Scenes</span>
        <span>{activeScene ? `${SCENES.find((scene) => scene.id === activeScene)?.label} active` : "Shape the atmosphere"}</span>
      </div>
      <div className="scene-buttons">
        {SCENES.map(({ id, label, detail, Icon }) => {
          const active = activeScene === id;
          return (
            <motion.button
              type="button"
              key={id}
              className={`scene-button glass-surface glass-base ${active ? "is-active" : ""}`}
              onClick={() => {
                activateScene(id);
                notify({ title: `${label} scene`, message: describeScene(id).join(" · "), tone: "success" });
              }}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              aria-pressed={active}
            >
              <span className="scene-icon"><Icon aria-hidden="true" /></span>
              <span><strong>{label}</strong><small>{detail}</small></span>
              {active && <motion.i layoutId="active-scene-dot" />}
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}
