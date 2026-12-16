import { useEffect, useRef, useState } from "react";
import { Palette as Paint } from "lucide-react";
import { palettes, type FlowTheme, type Palette, type ThemeEffect } from "../packages";

export function Appearance({ theme, change, effect, setEffect }: {
  theme: FlowTheme;
  change: (theme: FlowTheme, event?: React.MouseEvent) => void;
  effect: ThemeEffect;
  setEffect: (effect: ThemeEffect) => void;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  const current = palettes[theme.palette];
  return <div ref={root} className="appearance" onKeyDown={e => {
    if (e.key === "Escape") { setOpen(false); button.current?.focus(); }
  }}>
    <button className="theme" ref={button} aria-label="主题设置" title="主题设置"
      aria-expanded={open} onClick={() => setOpen(!open)}><Paint /></button>
    {open && <section className="theme-menu panel" aria-label="外观">
      <strong>色彩主题</strong>
      <div className="swatches">
        {(Object.keys(palettes) as Palette[]).map(key => {
          const [name, light, night] = palettes[key];
          return <button key={key} aria-pressed={theme.palette === key && !theme.accent}
            onClick={e => change({ palette: key, dark: key === "oled" || theme.dark }, e)}>
            <i style={{ background: theme.dark || key === "oled" ? night : light }} />{name}
          </button>;
        })}
      </div>
      <label>自定义强调色
        <input type="color" value={theme.accent ?? current[theme.dark ? 2 : 1]}
          onChange={e => change({ ...theme, accent: e.target.value })} />
      </label>
      <strong>换肤动效</strong>
      <div className="presets">
        {(["reveal", "fade", "instant"] as const).map((mode, i) =>
          <button key={mode} aria-pressed={effect === mode} onClick={() => setEffect(mode)}>
            {["圆形扩散", "柔和渐变", "即时"][i]}
          </button>)}
      </div>
      <button className="copy" onClick={e => change({ palette: "aurora", dark: false }, e)}>恢复默认外观</button>
    </section>}
  </div>;
}
