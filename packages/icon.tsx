"use client";
import { motion } from "motion/react";
import { useFlow } from "./provider.js";

const shapes = {
  menu: [
    "M4 6L20 6 M4 12L20 12 M4 18L20 18",
    "M5 5L19 19 M12 12L12 12 M5 19L19 5",
  ],
  add: [
    "M4 12L12 12L20 12 M12 4L12 20",
    "M4 12L10 18L21 6 M10 18L10 18",
  ],
  play: [
    "M5 3L12 7L12 17L5 21Z M12 7L21 12L21 12L12 17Z",
    "M5 4L10 4L10 20L5 20Z M14 4L19 4L19 20L14 20Z",
  ],
};

/** Decorative icon; the parent control owns the accessible name and action. */
export function FlowIconMorph({ kind, active, size = 24 }: {
  kind: keyof typeof shapes;
  active: boolean;
  size?: number;
}) {
  const { transition } = useFlow("FlowIconMorph");
  return <svg aria-hidden viewBox="0 0 24 24" style={{ width: size, height: size }}
    fill={kind === "play" ? "currentColor" : "none"}
    stroke={kind === "play" ? "none" : "currentColor"} strokeWidth={2}
    strokeLinecap="round" strokeLinejoin="round">
    <motion.path key={kind} initial={false} animate={{ d: shapes[kind][active ? 1 : 0] }}
      transition={transition} />
  </svg>;
}
