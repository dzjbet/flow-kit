"use client";
import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react";
import type { FlowConfig } from "./motion.js";

const preference =
  typeof window !== "undefined"
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : null;
function subscribe(change: () => void) {
  preference?.addEventListener("change", change);
  return () => preference?.removeEventListener("change", change);
}
export function useReducedMotion() {
  return useSyncExternalStore(
    subscribe,
    () => preference?.matches ?? true,
    () => true,
  );
}
const Flow = createContext<{
  reduced: boolean;
  transition: { duration: 0 } | (FlowConfig & { type: "spring" });
} | null>(
  null,
);

export function FlowProvider({
  config,
  children,
}: {
  config: FlowConfig;
  children: ReactNode;
}) {
  const reduced = useReducedMotion();
  const transition = reduced
    ? { duration: 0 as const }
    : { type: "spring" as const, ...config };
  return <Flow.Provider value={{ transition, reduced }}>{children}</Flow.Provider>;
}

export function useFlow() {
  const context = useContext(Flow);
  if (!context)
    throw new Error(
      "Place FlowKit components inside <FlowProvider config={defaults}>.",
    );
  return context;
}
