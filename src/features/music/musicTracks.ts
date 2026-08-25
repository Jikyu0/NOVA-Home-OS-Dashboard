export interface NovaTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  durationSeconds: number;
  palette: [string, string, string];
  audioSrc: string | null;
}

export const NOVA_TRACKS: NovaTrack[] = [
  { id: "midnight-city", title: "Midnight City", artist: "M83", album: "Hurry Up, We're Dreaming", durationSeconds: 243, palette: ["#f3a8a3", "#8582d4", "#213b66"], audioSrc: null },
  { id: "soft-focus", title: "Soft Focus", artist: "NOVA Sessions", album: "Ambient Rooms", durationSeconds: 218, palette: ["#b8d9d3", "#6fa7aa", "#425f76"], audioSrc: null },
  { id: "golden-hour", title: "Golden Hour", artist: "Lumen", album: "Slow Architecture", durationSeconds: 276, palette: ["#f4c48a", "#c47d7c", "#6b668e"], audioSrc: null },
  { id: "after-rain", title: "After Rain", artist: "Nacre", album: "Still Weather", durationSeconds: 232, palette: ["#b4c7db", "#727da5", "#343f61"], audioSrc: null },
];
