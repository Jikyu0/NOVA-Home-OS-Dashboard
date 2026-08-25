import { lazy, Suspense } from "react";
import { NovaAppWindow } from "@/components/os/NovaAppWindow";
import type { NovaApp, NovaEnvironment, NovaLocation, NovaWeather } from "@/types/nova";

const ClimateApp = lazy(() => import("@/features/climate/ClimateApp").then((module) => ({ default: module.ClimateApp })));
const RoomsApp = lazy(() => import("@/features/rooms/RoomsApp").then((module) => ({ default: module.RoomsApp })));
const MusicApp = lazy(() => import("@/features/music/MusicApp").then((module) => ({ default: module.MusicApp })));
const WeatherApp = lazy(() => import("@/features/weather/WeatherApp").then((module) => ({ default: module.WeatherApp })));
const EnergyApp = lazy(() => import("@/features/energy/EnergyApp").then((module) => ({ default: module.EnergyApp })));
const SecurityApp = lazy(() => import("@/features/security/SecurityApp").then((module) => ({ default: module.SecurityApp })));
const AutomationsApp = lazy(() => import("@/features/automations/AutomationsApp").then((module) => ({ default: module.AutomationsApp })));

interface ApplicationOverlayProps {
  app: NovaApp;
  onClose: () => void;
  environment: NovaEnvironment;
  environmentImage: string;
  location: NovaLocation;
  weather: NovaWeather | null;
  now: Date;
}

function AppContent({ app, environment, environmentImage, location, weather, now }: Omit<ApplicationOverlayProps, "onClose">) {
  if (app === "climate") return <ClimateApp />;
  if (app === "rooms") return <RoomsApp environment={environment} environmentImage={environmentImage} />;
  if (app === "music") return <MusicApp />;
  if (app === "weather") return <WeatherApp weather={weather} location={location} environment={environment} now={now} />;
  if (app === "energy") return <EnergyApp />;
  if (app === "security") return <SecurityApp />;
  return <AutomationsApp />;
}

export function ApplicationOverlay(props: ApplicationOverlayProps) {
  return (
    <NovaAppWindow app={props.app} onClose={props.onClose}>
      <Suspense fallback={<div className="app-loading-state"><i /><span>Opening {props.app}…</span></div>}>
        <AppContent {...props} />
      </Suspense>
    </NovaAppWindow>
  );
}
