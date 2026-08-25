import { AnimatePresence } from "motion/react";
import { useCallback, useMemo } from "react";
import { AppProviders } from "@/app/providers/AppProviders";
import {
  EnvironmentBackdrop,
  ENVIRONMENT_IMAGES,
} from "@/components/layout/EnvironmentBackdrop";
import { SystemBar } from "@/components/navigation/SystemBar";
import { NovaAssistant } from "@/features/assistant/NovaAssistant";
import { ApplicationOverlay } from "@/features/home/ApplicationOverlay";
import { HomeDashboard } from "@/features/home/HomeDashboard";
import { useCurrentTime } from "@/hooks/useCurrentTime";
import { useGeolocation } from "@/hooks/useGeolocation";
import { useWeather } from "@/hooks/useWeather";
import { useNovaUiStore } from "@/store/useNovaUiStore";
import { resolveNovaEnvironment } from "@/utils/environment";

export default function App() {
  const time = useCurrentTime();
  const { location, status: locationStatus } = useGeolocation();
  const weather = useWeather(location);
  const activeApp = useNovaUiStore((state) => state.activeApp);
  const setActiveApp = useNovaUiStore((state) => state.setActiveApp);
  const closeActiveApp = useCallback(() => setActiveApp(null), [setActiveApp]);
  const environment = useMemo(
    () => resolveNovaEnvironment({ now: time, weather: weather.data }),
    [time, weather.data],
  );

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
          <AnimatePresence>
            {activeApp ? <ApplicationOverlay app={activeApp} onClose={closeActiveApp} /> : null}
          </AnimatePresence>
        </div>
      </div>
    </AppProviders>
  );
}
