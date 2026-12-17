"use client";
import { useState, type MouseEvent, type ReactNode } from "react";
import { FlowButton, FlowSelector } from "./index.js";
import { useFlowAppearance, useFlowSettings } from "./provider.js";
import { palettes, type FlowTheme, type Palette } from "./theme.js";
import { changeTheme } from "./reveal.js";

function useThemeControl() {
  const { value: { theme, effect }, update } = useFlowAppearance();
  const en = useFlowSettings().locale === "en-US";
  function paint(next: FlowTheme, event?: MouseEvent) {
    const point = event?.detail ? { x: event.clientX, y: event.clientY } : undefined;
    changeTheme(() => update({ theme: next }), event ? effect : "instant", point);
  }
  return { theme, effect, paint, update, en };
}

export function FlowThemeToggle({ children }: { children?: ReactNode }) {
  const { theme, paint, en } = useThemeControl();
  const label = theme.dark ? (en ? "Switch to light" : "切换浅色") : (en ? "Switch to dark" : "切换深色");
  return <FlowButton variant="ghost" size="small" aria-label={label}
    onClick={e => paint({ ...theme, dark: !theme.dark,
      palette: theme.palette === "oled" && theme.dark ? "mono" : theme.palette }, e)}>
    {children ?? label}
  </FlowButton>;
}
