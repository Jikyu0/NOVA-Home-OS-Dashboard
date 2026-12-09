
# NOVA Home OS

NOVA is a near-future Smart Home Operating System built as a UX/UI and frontend portfolio project. Phase 1 delivers the responsive Home Dashboard foundation, real time and weather, dynamic environmental imagery, persistent device controls, interactive scenes, and a reusable Liquid Glass material system.

## Run locally

```bash
npm install
npm run dev
```

Quality checks:

```bash
npm run typecheck
npm test
npm run build
```

Open-Meteo requires no API key. Browser geolocation is optional; the app uses Cali, Colombia while location is resolving and whenever permission is unavailable.

## A simulated home that behaves for real

There are no physical devices: every control drives one shared, persisted home state, and every view reads from it.

- **Scenes** (Morning, Relax, Movie, Sleep) apply a full preset in one step: lights per room, blinds, climate target and mode, music, and security (Sleep arms night mode and locks every door). Any manual change afterwards clears the active scene.
- **Energy** is derived, not drawn: live power comes from what is on (lights × brightness, climate effort against the outdoor temperature, media, always-on load). A 5-second simulation tick integrates it into today's kWh, so turning lights off lowers the widget and the Energy app immediately.
- **Automations** run on their own while the app is open: timed and sunset routines fire once per occurrence through the same store actions as the UI and post to the notification center. Arrival/departure routines can be run manually.
- **Security**: arm/disarm, per-door lock/unlock and "lock all". "All secure" means armed and every door locked.
- **Rooms** report "X of Y devices active" from real device state.
- **Persistence**: device state, automations and the energy ledger survive reloads (versioned `zustand/persist`; old or corrupt saved data is migrated or reset field by field).

## NOVA Assistant commands

Type into the assistant (bottom right). Examples:

| Ask | Result |
| --- | --- |
| "Turn off the lights", "Turn on the kitchen lights" | Lights on/off, whole home or one room |
| "Set lights to 40%", "Dim the lights" | Brightness |
| "Set temperature to 21", "It's too cold" | Climate target |
| "Switch climate to eco mode" | Climate mode |
| "Open the blinds", "Close the bedroom blinds" | Blinds |
| "Movie mode", "Activate sleep", "Good night" | Scenes |
| "Lock the doors", "Arm the alarm", "Disarm the alarm" | Security (unlocking stays in the Security app) |
| "Play music", "Pause", "Next song", "Set volume to 30" | Music |
| "How much energy today?", "Are the doors locked?" | Answers from live state |

Anything else gets a list of suggestions.

## Install on a wall tablet

NOVA is an installable PWA that works offline (app shell and environment images are precached by a service worker).

1. Open https://jikyu0.github.io/NOVA-Home-OS-Dashboard/ on the tablet.
2. Android/Chrome: menu → **Install app**. iPad/Safari: Share → **Add to Home Screen**.
3. Launch it from the home screen: it opens full screen in landscape and keeps the screen awake while visible (Screen Wake Lock API, where supported).

Controls are sized for touch (44 px minimum targets), and pull-to-refresh and text selection on controls are disabled.
