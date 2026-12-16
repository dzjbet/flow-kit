"use client";
import { createContext, useContext, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { componentPhysics, type FlowConfig } from "./motion.js";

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
  config: FlowConfig;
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
  return <Flow.Provider value={{ config, reduced }}>{children}</Flow.Provider>;
}

export function useFlow(name = "") {
  const context = useContext(Flow);
  if (!context)
    throw new Error(
      "Place FlowKit components inside <FlowProvider config={defaults}>.",
    );
  const { config, reduced } = context;
  const transition = useMemo(() => reduced ? { duration: 0 as const }
    : { type: "spring" as const, ...componentPhysics(config, name) }, [config, name, reduced]);
  return { reduced, transition };
}
