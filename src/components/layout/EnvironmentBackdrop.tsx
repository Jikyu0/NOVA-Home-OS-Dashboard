import { AnimatePresence, motion } from "motion/react";
import morningImage from "@/assets/environments/nova-morning.webp";
import dayImage from "@/assets/environments/nova-day.webp";
import sunsetImage from "@/assets/environments/nova-sunset.webp";
import nightImage from "@/assets/environments/nova-night.webp";
import rainImage from "@/assets/environments/nova-rain.webp";
import type { NovaEnvironment } from "@/types/nova";

export const ENVIRONMENT_IMAGES: Record<NovaEnvironment, string> = {
  morning: morningImage,
  day: dayImage,
  sunset: sunsetImage,
  night: nightImage,
  rain: rainImage,
};

interface EnvironmentBackdropProps {
  environment: NovaEnvironment;
}

export function EnvironmentBackdrop({ environment }: EnvironmentBackdropProps) {
  return (
    <div className="environment-backdrop" aria-hidden="true">
      <AnimatePresence initial={false}>
        <motion.img
          key={environment}
          src={ENVIRONMENT_IMAGES[environment]}
          alt=""
          className="environment-image"
          initial={{ opacity: 0, scale: 1.015 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
        />
      </AnimatePresence>
      <div className="environment-wash" />
      <div className="environment-vignette" />
      <div className="environment-grain" />
    </div>
  );
}

