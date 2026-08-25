import { Expand, Pause, Play, SkipBack, SkipForward } from "lucide-react";
import { GlassButton, GlassCard } from "@/components/glass/glass";
import { useNovaUiStore } from "@/store/useNovaUiStore";
import { useSmartHomeStore } from "@/store/useSmartHomeStore";

export function MusicWidget() {
  const music = useSmartHomeStore((state) => state.music);
  const toggleMusic = useSmartHomeStore((state) => state.toggleMusic);
  const setActiveApp = useNovaUiStore((state) => state.setActiveApp);

  return (
    <GlassCard elevation="elevated" className="widget music-widget" layoutId="nova-app-music">
      <div className="album-art" aria-label="Abstract album artwork">
        <span />
        <i />
      </div>
      <div className="music-copy">
        <div className="music-label">
          <span>Now playing</span>
          <GlassButton className="expand-button" onClick={() => setActiveApp("music")} aria-label="Expand music player">
            <Expand aria-hidden="true" />
          </GlassButton>
        </div>
        <strong>{music.track}</strong>
        <small>{music.artist} · Hurry Up, We&apos;re Dreaming</small>
        <div className="music-progress" aria-label={`${music.progress}% played`}>
          <i style={{ width: `${music.progress}%` }} />
        </div>
      </div>
      <div className="music-controls">
        <GlassButton aria-label="Previous track"><SkipBack aria-hidden="true" /></GlassButton>
        <button type="button" className="play-button" onClick={toggleMusic} aria-label={music.isPlaying ? "Pause" : "Play"}>
          {music.isPlaying ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
        </button>
        <GlassButton aria-label="Next track"><SkipForward aria-hidden="true" /></GlassButton>
      </div>
    </GlassCard>
  );
}

