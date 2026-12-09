import { AnimatePresence } from "motion/react";
import { useCallback, useEffect, useMemo } from "react";
import { AppProviders } from "@/app/providers/AppProviders";
import {
  EnvironmentBackdrop,
  ENVIRONMENT_IMAGES,
} from "@/components/layout/EnvironmentBackdrop";
import { SystemBar } from "@/components/navigation/SystemBar";
import { AppSwitcher } from "@/components/os/AppSwitcher";
import { NovaNotificationCenter } from "@/components/os/NovaNotificationCenter";
import { NovaAssistant } from "@/features/assistant/NovaAssistant";
import { ApplicationOverlay } from "@/features/home/ApplicationOverlay";
import { HomeDashboard } from "@/features/home/HomeDashboard";
import { useWakeLock } from "@/features/kiosk/useWakeLock";
import { useHomeSimulation } from "@/features/simulation/useHomeSimulation";
import { useCurrentTime } from "@/hooks/useCurrentTime";
import { useGeolocation } from "@/hooks/useGeolocation";
import { useWeather } from "@/hooks/useWeather";
import { useNovaUiStore } from "@/store/useNovaUiStore";
import { resolveNovaEnvironment } from "@/utils/environment";

export default function App() {
  const time = useCurrentTime();
  const { location, status: locationStatus } = useGeolocation();
  const weather = useWeather(location);
  useHomeSimulation(weather.data);
  useWakeLock();
  const activeApp = useNovaUiStore((state) => state.activeApp);
  const setActiveApp = useNovaUiStore((state) => state.setActiveApp);
  const toggleSwitcher = useNovaUiStore((state) => state.toggleSwitcher);
  const closeActiveApp = useCallback(() => setActiveApp(null), [setActiveApp]);
  const environment = useMemo(
    () => resolveNovaEnvironment({ now: time, weather: weather.data }),
    [time, weather.data],
  );

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.matches("input, textarea, select, [contenteditable='true']")) return;
      if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.code === "Space") {
        event.preventDefault();
        toggleSwitcher();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [toggleSwitcher]);

  return (
    <AppProviders>
      <div className="nova-root" data-environment={environment}>
        <EnvironmentBackdrop environment={environment} />
        <div className="nova-os-shell">
          <SystemBar
            time={time}
            location={location}
            locationStatus={locationStatus}
            weather={weather.data}
            weatherStatus={weather.status}
          />
          <HomeDashboard
            time={time}
            environment={environment}
            environmentImage={ENVIRONMENT_IMAGES[environment]}
            weather={weather.data}
          />
          <NovaAssistant />
          <NovaNotificationCenter />
          <AppSwitcher />
          <AnimatePresence>
            {activeApp ? (
              <ApplicationOverlay
                app={activeApp}
                onClose={closeActiveApp}
                environment={environment}
                environmentImage={ENVIRONMENT_IMAGES[environment]}
                location={location}
                weather={weather.data}
                now={time}
              />
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </AppProviders>
  );
}
