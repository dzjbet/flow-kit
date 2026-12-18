"use client";
import { useState, type MouseEvent, type ReactNode } from "react";
import { FlowButton, FlowSelector } from "./index.js";
import { sizes, useFlowAppearance, useFlowSettings, type FlowSize } from "./provider.js";
import { materials, palettes, type FlowTheme, type Palette } from "./theme.js";
import { FlowPopover } from "./popover.js";
import { presets } from "./motion.js";
import { changeTheme } from "./reveal.js";

const effects = ["reveal", "fade", "instant"] as const;
const modes = ["A", "B", "C"] as const;

/** Immediate edits in the nearest appearance scope. For drafts, control that scope. */
export function FlowAppearance({ inline = false, trigger, triggerSize }: {
  triggerSize?: FlowSize;
  /** Embed in a settings page or dialog instead of opening a popover. */
  inline?: boolean;
  /** Non-interactive content for the built-in button. */
  trigger?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const en = useFlowSettings().locale === "en-US";
  const label = en ? "Appearance" : "外观设置";
  const editor = <FlowThemePicker>
    <FlowThemeToggle />
    <FlowSizePicker />
    <FlowMotionPicker />
    <strong>{en ? "Material" : "材质"}</strong>
    <FlowMaterialPicker inline />
  </FlowThemePicker>;
  if (inline) return editor;
  return <div className="fk-appearance">
    <FlowPopover triggerSize={triggerSize} label={label} trigger={trigger ?? label} open={open} onChange={setOpen}>
      {editor}
    </FlowPopover>
  </div>;
}

/** Edits the nearest appearance size, even inside a locally sized toolbar. */
export function FlowSizePicker({ label, size }: { label?: string; size?: FlowSize }) {
  const { size: selected, update } = useFlowAppearance();
  const en = useFlowSettings().locale === "en-US";
  const title = label ?? (en ? "Control size" : "控件尺寸");
  return <div className="fk-size-picker">
    <h3>{title}</h3>
    <FlowSelector size={size} label={title} indicator="stretch" value={sizes.indexOf(selected)}
      items={en ? ["Mini", "Small", "Medium", "Large"] : ["迷你", "小", "中", "大"]}
      onChange={i => { if (selected !== sizes[i]) update({ size: sizes[i] }); }} />
  </div>;
}

export function FlowMotionPicker({ label, size }: { label?: string; size?: FlowSize }) {
  const { value: { config }, update } = useFlowAppearance();
  const en = useFlowSettings().locale === "en-US";
  const active = modes.findIndex(id => presets[id].stiffness === config.stiffness &&
    presets[id].damping === config.damping && presets[id].mass === config.mass);
  const title = label ?? (en ? "Motion preset" : "手感预设");
  const names = en ? ["Calm", "Smooth", "Springy"] : ["克制", "丝滑", "弹性"];
  return <div className="fk-motion-picker">
    <h3>{title}{active < 0 && <small>{en ? "Custom" : "自定义"}</small>}</h3>
    <FlowSelector size={size} label={title} indicator="stretch" value={active}
      items={modes.map((id, i) => <span key={id}><b>{id}</b> {names[i]}</span>)}
      onChange={i => update({ config: { ...config, ...presets[modes[i]] } })} />
  </div>;
}

export function FlowMaterialPicker({ inline = false, size }: {
  size?: FlowSize;
  /** Render the choices inside an existing panel. */
  inline?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const { value: { material }, update } = useFlowAppearance();
  const en = useFlowSettings().locale === "en-US";
  const active = materials.findIndex(([id]) => id === material);
  const label = en ? "Choose material" : "选择材质";
  const list = <FlowSelector size={size} label={en ? "Material" : "控件材质"} vertical value={active}
    onChange={i => update({ material: materials[i][0] })}
    items={materials.map(([id, name, english]) => <span key={id} className="fk-material-option">
      <i className="fk-sample" data-flow-material={id} />
      {en ? english : name}{!en && <small>{english}</small>}
      {id === material && <b aria-hidden>✓</b>}
    </span>)} />;
  return <div className="fk-materials">
    {inline ? list : <FlowPopover triggerSize={size} label={label} open={open} onChange={setOpen}
      trigger={<span title={materials[active][en ? 2 : 1]}><i className="fk-sample" data-flow-material={material} />{en ? "Material" : "材质"}</span>}>
      <strong>{label}</strong>{list}
    </FlowPopover>}
  </div>;
}

function useThemeControl() {
  const { value: { theme, effect }, update, page } = useFlowAppearance();
  const en = useFlowSettings().locale === "en-US";
  function paint(next: FlowTheme, event?: MouseEvent) {
    if (!page) return update({ theme: next });
    const point = event?.detail ? { x: event.clientX, y: event.clientY } : undefined;
    changeTheme(() => update({ theme: next }), event ? effect : "instant", point);
  }
  return { theme, effect, paint, update, en };
}

export function FlowThemeToggle({ children, size }: { children?: ReactNode; size?: FlowSize }) {
  const { theme, paint, en } = useThemeControl();
  const label = theme.dark ? (en ? "Switch to light" : "切换浅色") : (en ? "Switch to dark" : "切换深色");
  return <FlowButton variant="ghost" size={size} aria-label={label}
    onClick={e => paint({ ...theme, dark: !theme.dark,
      palette: theme.palette === "oled" && theme.dark ? "mono" : theme.palette }, e)}>
    {children ?? label}
  </FlowButton>;
}

export function FlowThemePicker({ children, size }: {
  size?: FlowSize;
  /** Extra settings before the palette reset button. */
  children?: ReactNode;
}) {
  const { theme, effect, paint, update, en } = useThemeControl();
  const inherited = useFlowSettings().size;
  const current = palettes[theme.palette];
  const effectLabel = en ? "Transition" : "换肤动效";
  return <div className="fk-theme-picker" data-flow-size={size ?? inherited}>
    <strong>{en ? "Color theme" : "色彩主题"}</strong>
    <div className="fk-swatches">
      {(Object.keys(palettes) as Palette[]).map(key => {
        const [name, light, night] = palettes[key];
        return <FlowButton variant="ghost" size={size} key={key} aria-pressed={theme.palette === key && !theme.accent}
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
    <FlowSelector size={size} label={effectLabel} indicator="stretch" items={en ? ["Reveal", "Fade", "Instant"] : ["圆形扩散", "柔和渐变", "即时"]}
      value={effects.indexOf(effect)} onChange={i => update({ effect: effects[i] })} />
    {children}
    <FlowButton size={size} variant="secondary" className="fk-reset-theme"
      onClick={e => paint({ palette: "aurora", dark: false }, e)}>{en ? "Reset colors" : "恢复默认配色"}</FlowButton>
  </div>;
}
