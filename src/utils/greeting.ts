import { USER_PROFILE } from "@/features/profile/userProfile";
import type { NovaEnvironment } from "@/types/nova";

interface GreetingCopy {
  greeting: string;
  message: string;
}

const ENVIRONMENT_MESSAGES: Record<NovaEnvironment, string> = {
  morning: "Soft light is filling the house. Everything is ready for your day.",
  day: "Your home is balanced, comfortable, and running efficiently.",
  sunset: "The evening light is in. Your home is settling into a slower rhythm.",
  night: "Your home is calm and ready for the night.",
  rain: "Rain mode is active. Your home is warm, quiet, and protected.",
};

export function getGreetingCopy(
  date: Date,
  environment: NovaEnvironment,
  name = USER_PROFILE.firstName,
): GreetingCopy {
  const hour = date.getHours();
  const period =
    hour >= 5 && hour < 12
      ? "morning"
      : hour >= 12 && hour < 18
        ? "afternoon"
        : "evening";

  return {
    greeting: `Good ${period}, ${name}`,
    message: ENVIRONMENT_MESSAGES[environment],
  };
}
