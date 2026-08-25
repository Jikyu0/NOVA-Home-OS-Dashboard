import { motion } from "motion/react";
import { ListMusic, Pause, Play, SkipBack, SkipForward, Volume2, VolumeX } from "lucide-react";
import { RangeControl } from "@/components/controls/RangeControl";
import { GlassButton } from "@/components/glass/glass";
import { NOVA_TRACKS } from "@/features/music/musicTracks";
import { useNovaAudio } from "@/features/music/useNovaAudio";
import { useSmartHomeStore } from "@/store/useSmartHomeStore";

function formatDuration(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
}

export function MusicApp() {
  const music = useSmartHomeStore((state) => state.music);
  const toggleMusic = useSmartHomeStore((state) => state.toggleMusic);
  const setVolume = useSmartHomeStore((state) => state.setVolume);
  const toggleMute = useSmartHomeStore((state) => state.toggleMute);
  const nextTrack = useSmartHomeStore((state) => state.nextTrack);
  const previousTrack = useSmartHomeStore((state) => state.previousTrack);
  const selectTrack = useSmartHomeStore((state) => state.selectTrack);
  const track = NOVA_TRACKS.find((item) => item.id === music.currentTrackId) ?? NOVA_TRACKS[0];
  const { seek, hasNativeAudio } = useNovaAudio(track);
  const progress = Math.min(music.progressSeconds, track.durationSeconds);

  return (
    <div className="music-app app-two-column">
      <section className="music-stage">
        <motion.div className="album-art album-art-large" style={{ background: `radial-gradient(circle at 34% 28%, ${track.palette[0]}, transparent 33%), linear-gradient(145deg, ${track.palette[1]}, ${track.palette[2]})` }} key={track.id} initial={{ opacity: 0.65, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}><span /><i /></motion.div>
        <div className="expanded-track">
          <span>Playing in Living Room</span><h3>{track.title}</h3><p>{track.artist} · {track.album}</p>
          <RangeControl label="Track position" min={0} max={track.durationSeconds} value={progress} onChange={seek} />
          <div className="track-time"><span>{formatDuration(progress)}</span><span>{formatDuration(track.durationSeconds)}</span></div>
          <div className="expanded-player-controls">
            <GlassButton onClick={previousTrack} aria-label="Previous track"><SkipBack /></GlassButton>
            <button type="button" className="play-button play-button-large" onClick={toggleMusic} aria-label={music.isPlaying ? "Pause" : "Play"}>{music.isPlaying ? <Pause /> : <Play />}</button>
            <GlassButton onClick={nextTrack} aria-label="Next track"><SkipForward /></GlassButton>
          </div>
          <div className="volume-row">
            <button type="button" onClick={toggleMute} aria-label={music.muted ? "Unmute" : "Mute"}>{music.muted ? <VolumeX /> : <Volume2 />}</button>
            <RangeControl label="Music volume" value={music.muted ? 0 : music.volume} onChange={setVolume} /><strong>{music.muted ? 0 : music.volume}%</strong>
          </div>
          {!hasNativeAudio && <small className="demo-source-note">Demo transport · ready for a licensed audio source</small>}
        </div>
      </section>
      <aside className="app-side-panel queue-panel">
        <header><span className="eyebrow"><ListMusic /> Up next</span><h3>A soft sequence for home.</h3></header>
        <div className="queue-list">
          {NOVA_TRACKS.map((item, index) => <button type="button" key={item.id} className={item.id === track.id ? "is-active" : undefined} onClick={() => selectTrack(item.id)}><span style={{ background: `linear-gradient(145deg, ${item.palette[0]}, ${item.palette[2]})` }}>{String(index + 1).padStart(2, "0")}</span><strong>{item.title}</strong><small>{item.artist} · {formatDuration(item.durationSeconds)}</small>{item.id === track.id && <i>{music.isPlaying ? "Playing" : "Paused"}</i>}</button>)}
        </div>
      </aside>
    </div>
  );
}
