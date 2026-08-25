import { Expand, Pause, Play, SkipBack, SkipForward } from "lucide-react";
import { GlassButton, GlassCard } from "@/components/glass/glass";
import { useNovaUiStore } from "@/store/useNovaUiStore";
import { useSmartHomeStore } from "@/store/useSmartHomeStore";
import { NOVA_TRACKS } from "@/features/music/musicTracks";

export function MusicWidget() {
  const music = useSmartHomeStore((state) => state.music);
  const toggleMusic = useSmartHomeStore((state) => state.toggleMusic);
  const nextTrack = useSmartHomeStore((state) => state.nextTrack);
  const previousTrack = useSmartHomeStore((state) => state.previousTrack);
  const setActiveApp = useNovaUiStore((state) => state.setActiveApp);
  const track = NOVA_TRACKS.find((item) => item.id === music.currentTrackId) ?? NOVA_TRACKS[0];
  const progress = Math.min(100, (music.progressSeconds / track.durationSeconds) * 100);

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
        <strong>{track.title}</strong>
        <small>{track.artist} · {track.album}</small>
        <div className="music-progress" aria-label={`${Math.round(progress)}% played`}>
          <i style={{ width: `${progress}%` }} />
        </div>
      </div>
      <div className="music-controls">
        <GlassButton onClick={previousTrack} aria-label="Previous track"><SkipBack aria-hidden="true" /></GlassButton>
        <button type="button" className="play-button" onClick={toggleMusic} aria-label={music.isPlaying ? "Pause" : "Play"}>
          {music.isPlaying ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
        </button>
        <GlassButton onClick={nextTrack} aria-label="Next track"><SkipForward aria-hidden="true" /></GlassButton>
      </div>
    </GlassCard>
  );
}
