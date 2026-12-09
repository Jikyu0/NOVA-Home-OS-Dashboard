import { NOVA_TRACKS } from "@/features/music/musicTracks";
import { allDoors, type HomeDeviceState } from "@/types/home";

export function createInitialHomeState(): HomeDeviceState {
  return {
    roomLights: {
      "living-room": { isOn: true, brightness: 68 },
      bedroom: { isOn: true, brightness: 36 },
      kitchen: { isOn: true, brightness: 54 },
      studio: { isOn: true, brightness: 62 },
      terrace: { isOn: false, brightness: 0 },
    },
    roomBlinds: {
      "living-room": { openPercent: 72 },
      bedroom: { openPercent: 40 },
      kitchen: { openPercent: 100 },
      studio: { openPercent: 68 },
      terrace: { openPercent: 100 },
    },
    climate: {
      mode: "auto",
      roomTargets: { "living-room": 22, bedroom: 21, kitchen: 22, studio: 20, terrace: 24 },
    },
    security: { armed: true, mode: "home", doors: allDoors(true), activeCameras: 3, windowsClosed: true },
    music: { isPlaying: true, volume: 58, muted: false, currentTrackId: NOVA_TRACKS[0].id, progressSeconds: 84 },
    activeScene: null,
  };
}
