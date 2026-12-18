"use client";
import { createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { componentPhysics, defaults as physics, type FlowConfig } from "./motion.js";
import { materials, palettes, themeStyle, type FlowMaterial, type FlowTheme } from "./theme.js";
import type { ThemeEffect } from "./reveal.js";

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
  number?: import("./number-display.js").FlowNumberOptions;
  select?: { searchable?: boolean; floating?: boolean | "reveal" };
  multiSelect?: { searchable?: boolean; selectAll?: boolean };
  numberField?: { wheel?: boolean };
  timePicker?: { precision?: "minute" | "second"; loop?: boolean };
};
export type FlowLocale = "zh-CN" | "en-US";
export const sizes = ["mini", "small", "medium", "large"] as const;
export type FlowSize = typeof sizes[number];

const Flow = createContext<{
  reduced: boolean;
  config: FlowConfig;
  locale: FlowLocale;
  size: FlowSize;
  defaults: FlowDefaults;
} | null>(
  null,
);

type ProviderProps = {
  config?: FlowConfig;
  locale?: FlowLocale;
  /** Inherits the nearest provider. Default medium. mini/small/medium/large: 24/28/36/44px. */
  size?: FlowSize;
  material?: FlowMaterial;
  defaults?: FlowDefaults;
  children: ReactNode;
};

export type FlowAppearanceValue = {
  /** Optional for saved preferences and controlled values created before sizing. */
  size?: FlowSize;
  theme: FlowTheme;
  material: FlowMaterial;
  config: FlowConfig;
  effect: ThemeEffect;
};
export const defaultAppearance: FlowAppearanceValue = {
  theme: { palette: "aurora", dark: false }, material: "solid", config: physics, effect: "reveal",
};
type AppearanceProps = {
  /** Host-controlled value, e.g. an unconfirmed draft. */
  appearance: FlowAppearanceValue;
  onAppearanceChange: (next: FlowAppearanceValue) => void;
  defaultAppearance?: never;
  storageKey?: never;
} | {
  appearance?: never;
  defaultAppearance?: Partial<FlowAppearanceValue>;
  /** Opt in to local storage. Choose a key unique to the app and account. */
  storageKey?: string;
  onAppearanceChange?: (next: FlowAppearanceValue) => void;
};
const Appearance = createContext<{
  value: FlowAppearanceValue;
  size: FlowSize;
  page: boolean;
  update: (patch: Partial<FlowAppearanceValue>) => void;
} | null>(null);

export function useFlowAppearance() {
  const context = useContext(Appearance);
  if (!context) throw new Error("Enable appearance with <FlowProvider defaultAppearance={{}}> or a controlled appearance.");
  return context;
}

function restore(key: string): FlowAppearanceValue | undefined {
  try {
    const { theme, config, effect, material, size } = JSON.parse(localStorage.getItem(key) ?? "null");
    if (typeof theme.palette !== "string" || !Object.hasOwn(palettes, theme.palette) ||
      typeof theme.dark !== "boolean" || (theme.accent !== undefined && !/^#[\da-f]{6}$/i.test(theme.accent)) ||
      !materials.some(([id]) => id === material) || !["reveal", "fade", "instant"].includes(effect) ||
      ![config.stiffness, config.damping, config.mass].every(n => Number.isFinite(n) && n > 0) ||
      (config.adaptive !== undefined && typeof config.adaptive !== "boolean")) return;
    return { theme, config, effect, material, size: sizes.includes(size) ? size : undefined };
  } catch { return; }
}

export function FlowProvider(props: ProviderProps & AppearanceProps) {
  if (props.appearance || props.defaultAppearance || props.storageKey)
    return <AppearanceScope {...props} />;
  return <BaseProvider {...props} />;
}

function AppearanceScope(props: ProviderProps & AppearanceProps) {
  const parent = useContext(Flow);
  const { storageKey, appearance, onAppearanceChange } = props;
  const [initial] = useState(() => ({
    ...defaultAppearance, ...props.defaultAppearance,
    config: props.defaultAppearance?.config ?? props.config ?? physics,
    material: props.defaultAppearance?.material ?? props.material ?? "solid",
  }));
  const [local, setLocal] = useState({ key: storageKey, value: initial });
  useEffect(() => {
    if (storageKey) setLocal({ key: storageKey, value: restore(storageKey) ?? initial });
  }, [storageKey, initial]);
  const value = appearance ?? (local.key === storageKey ? local.value : initial);
  function update(patch: Partial<FlowAppearanceValue>) {
    const next = { ...value, ...patch };
    if (!appearance) {
      setLocal({ key: storageKey, value: next });
      if (storageKey) {
        try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch { /* session only */ }
      }
    }
    onAppearanceChange?.(next);
  }
  const size = value.size ?? props.defaultAppearance?.size ?? props.size ?? parent?.size ?? "medium";
  return <Appearance.Provider value={{ value, size, update, page: !parent }}>
    <BaseProvider {...props} config={value.config} size={size} material={value.material} theme={value.theme} />
  </Appearance.Provider>;
}

function BaseProvider({ config, locale, size, material, defaults, children, theme }: ProviderProps & { theme?: FlowTheme }) {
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
      number: { ...parent?.defaults.number, ...defaults?.number },
      timePicker: { ...parent?.defaults.timePicker, ...defaults?.timePicker },
    },
  }), [parent, config, reduced, locale, size, defaults]);
  return <Flow.Provider value={settings}>
    {theme || material || size ? <div data-flow-material={material} data-flow-size={size}
      data-palette={theme?.palette} data-theme={theme && (theme.dark ? "dark" : "light")}
      style={theme ? themeStyle(theme) : { display: "contents" }}>{children}</div> : children}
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
