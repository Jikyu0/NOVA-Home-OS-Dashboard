import { motion, type HTMLMotionProps } from "motion/react";
import type { HTMLAttributes, ReactNode } from "react";

type GlassElevation = "base" | "elevated" | "overlay";

function classes(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(" ");
}

interface GlassSurfaceProps extends HTMLAttributes<HTMLDivElement> {
  elevation?: GlassElevation;
}

export function GlassSurface({
  elevation = "base",
  className,
  children,
  ...props
}: GlassSurfaceProps) {
  return (
    <div className={classes("glass-surface", `glass-${elevation}`, className)} {...props}>
      <span className="glass-refraction" aria-hidden="true" />
      {children}
    </div>
  );
}

interface GlassCardProps extends Omit<HTMLMotionProps<"section">, "children"> {
  elevation?: Exclude<GlassElevation, "overlay">;
  children?: ReactNode;
}

export function GlassCard({
  elevation = "base",
  className,
  children,
  ...props
}: GlassCardProps) {
  return (
    <motion.section
      className={classes("glass-surface glass-card", `glass-${elevation}`, className)}
      {...props}
    >
      <span className="glass-refraction" aria-hidden="true" />
      {children}
    </motion.section>
  );
}

interface GlassButtonProps extends Omit<HTMLMotionProps<"button">, "children"> {
  active?: boolean;
  children?: ReactNode;
}

export function GlassButton({
  active = false,
  className,
  type = "button",
  children,
  ...props
}: GlassButtonProps) {
  return (
    <motion.button
      type={type}
      whileHover={{ scale: 1.025 }}
      whileTap={{ scale: 0.975 }}
      className={classes("glass-button", active && "is-active", className)}
      {...props}
    >
      {children}
    </motion.button>
  );
}
