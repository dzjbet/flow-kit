"use client";
import { useState, type MouseEvent, type ReactNode } from "react";
import { FlowButton, FlowSelector } from "./index.js";
import { useFlowAppearance, useFlowSettings } from "./provider.js";
import { palettes, type FlowTheme, type Palette } from "./theme.js";
import { changeTheme } from "./reveal.js";

const effects = ["reveal", "fade", "instant"] as const;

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

export function FlowThemePicker({ children }: {
  /** Extra settings before the palette reset button. */
  children?: ReactNode;
}) {
  const { theme, effect, paint, update, en } = useThemeControl();
  const current = palettes[theme.palette];
  const effectLabel = en ? "Transition" : "换肤动效";
  return <div className="fk-theme-picker">
    <strong>{en ? "Color theme" : "色彩主题"}</strong>
    <div className="fk-swatches">
      {(Object.keys(palettes) as Palette[]).map(key => {
        const [name, light, night] = palettes[key];
        return <FlowButton variant="ghost" size="small" key={key} aria-pressed={theme.palette === key && !theme.accent}
          onClick={e => paint({ palette: key, dark: key === "oled" || theme.dark }, e)}>
          <i style={{ background: theme.dark || key === "oled" ? night : light }} />
          {en ? (key === "oled" ? "OLED" : key[0].toUpperCase() + key.slice(1)) : name}
        </FlowButton>;
      })}
    </div>
    <label>{en ? "Custom accent" : "自定义强调色"}
      <input type="color" value={theme.accent ?? current[theme.dark ? 2 : 1]}
        onChange={e => paint({ ...theme, accent: e.target.value })} />
    </label>
    <strong>{effectLabel}</strong>
    <FlowSelector label={effectLabel} indicator="stretch" items={en ? ["Reveal", "Fade", "Instant"] : ["圆形扩散", "柔和渐变", "即时"]}
      value={effects.indexOf(effect)} onChange={i => update({ effect: effects[i] })} />
    {children}
    <FlowButton size="small" variant="secondary" className="fk-reset-theme"
      onClick={e => paint({ palette: "aurora", dark: false }, e)}>{en ? "Reset colors" : "恢复默认配色"}</FlowButton>
  </div>;
}
