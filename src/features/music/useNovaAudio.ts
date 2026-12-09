import { useEffect, useRef } from "react";
import { useSmartHomeStore } from "@/store/useSmartHomeStore";
import type { NovaTrack } from "@/features/music/musicTracks";

export function useNovaAudio(track: NovaTrack) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const music = useSmartHomeStore((state) => state.music);
  const setMusicProgress = useSmartHomeStore((state) => state.setMusicProgress);
  const nextTrack = useSmartHomeStore((state) => state.autoAdvanceTrack);

  useEffect(() => {
    if (!track.audioSrc) return;
    const audio = new Audio(track.audioSrc);
    audioRef.current = audio;
    audio.volume = music.muted ? 0 : music.volume / 100;
    audio.currentTime = Math.min(music.progressSeconds, track.durationSeconds);
    const update = () => setMusicProgress(audio.currentTime);
    const ended = () => nextTrack();
    audio.addEventListener("timeupdate", update);
    audio.addEventListener("ended", ended);
    if (music.isPlaying) void audio.play().catch(() => undefined);
    return () => {
      audio.pause();
      audio.removeEventListener("timeupdate", update);
      audio.removeEventListener("ended", ended);
      audioRef.current = null;
    };
  }, [nextTrack, setMusicProgress, track.audioSrc, track.durationSeconds, track.id]);

  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.volume = music.muted ? 0 : music.volume / 100;
      if (music.isPlaying) void audio.play().catch(() => undefined);
      else audio.pause();
      return;
    }
    if (!music.isPlaying) return;
    const timer = window.setInterval(() => {
      const current = useSmartHomeStore.getState().music.progressSeconds;
      if (current >= track.durationSeconds - 1) nextTrack();
      else setMusicProgress(current + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [music.isPlaying, music.muted, music.volume, nextTrack, setMusicProgress, track.durationSeconds]);

  const seek = (seconds: number) => {
    if (audioRef.current) audioRef.current.currentTime = seconds;
    setMusicProgress(seconds);
  };

  return { seek, hasNativeAudio: Boolean(track.audioSrc) };
}
