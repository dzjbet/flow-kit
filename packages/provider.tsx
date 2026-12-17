"use client";
import { createContext, useContext, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { componentPhysics, defaults as physics, type FlowConfig } from "./motion.js";
import type { FlowMaterial } from "./theme.js";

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
export type FlowDefaults = {
  select?: { searchable?: boolean; floating?: boolean | "reveal" };
  multiSelect?: { searchable?: boolean; selectAll?: boolean };
  numberField?: { wheel?: boolean };
  timePicker?: { precision?: "minute" | "second"; loop?: boolean };
};
export type FlowLocale = "zh-CN" | "en-US";
export type FlowSize = "small" | "medium" | "large";

const Flow = createContext<{
  reduced: boolean;
  config: FlowConfig;
  locale: FlowLocale;
  size: FlowSize;
  defaults: FlowDefaults;
} | null>(
  null,
);

export function FlowProvider({
  config, locale, size, material, defaults,
  children,
}: {
  config?: FlowConfig;
  locale?: FlowLocale;
  size?: FlowSize;
  material?: FlowMaterial;
  defaults?: FlowDefaults;
  children: ReactNode;
}) {
  const reduced = useReducedMotion();
  const parent = useContext(Flow);
  const settings = useMemo(() => ({
    config: config ?? parent?.config ?? physics, reduced,
    locale: locale ?? parent?.locale ?? "zh-CN",
    size: size ?? parent?.size ?? "medium",
    defaults: {
      select: { ...parent?.defaults.select, ...defaults?.select },
      multiSelect: { ...parent?.defaults.multiSelect, ...defaults?.multiSelect },
      numberField: { ...parent?.defaults.numberField, ...defaults?.numberField },
      timePicker: { ...parent?.defaults.timePicker, ...defaults?.timePicker },
    },
  }), [parent, config, reduced, locale, size, defaults]);
  return <Flow.Provider value={settings}>
    {material || size ? <div style={{ display: "contents" }} data-flow-material={material}
      data-flow-size={size}>{children}</div> : children}
  </Flow.Provider>;
}

export function useFlowSettings() {
  const context = useContext(Flow);
  if (!context)
    throw new Error(
      "Place FlowKit components inside <FlowProvider config={defaults}>.",
    );
  return context;
}

export function useFlow(name = "") {
  const { config, reduced, locale, size, defaults } = useFlowSettings();
  const transition = useMemo(() => reduced ? { duration: 0 as const }
    : { type: "spring" as const, ...componentPhysics(config, name) }, [config, name, reduced]);
  return { reduced, transition, en: locale === "en-US", size, defaults };
}
