import { useState } from "react";
import { Palette as Paint } from "lucide-react";
import { FlowButton, FlowPopover, FlowSelector, palettes, type FlowTheme, type Palette, type ThemeEffect, type SidebarMode } from "../packages";

const effects = ["reveal", "fade", "instant"] as const;
const modes = ["fixed", "push", "overlay"] as const;

export function Appearance({ theme, change, effect, setEffect, mode, setMode }: {
  mode: SidebarMode;
  setMode: (mode: SidebarMode) => void;
  theme: FlowTheme;
  change: (theme: FlowTheme, event?: React.MouseEvent) => void;
  effect: ThemeEffect;
  setEffect: (effect: ThemeEffect) => void;
}) {
  const [open, setOpen] = useState(false);
  const current = palettes[theme.palette];
  return <div className="appearance">
    <FlowPopover label="外观" open={open} onChange={setOpen}
      trigger={<span title="主题设置"><Paint aria-label="主题设置" /></span>}>
      <strong>色彩主题</strong>
      <div className="swatches">
        {(Object.keys(palettes) as Palette[]).map(key => {
          const [name, light, night] = palettes[key];
          return <FlowButton variant="ghost" size="small" key={key} aria-pressed={theme.palette === key && !theme.accent}
            onClick={e => change({ palette: key, dark: key === "oled" || theme.dark }, e)}>
            <i style={{ background: theme.dark || key === "oled" ? night : light }} />{name}
          </FlowButton>;
        })}
      </div>
      <label>自定义强调色
        <input type="color" value={theme.accent ?? current[theme.dark ? 2 : 1]}
          onChange={e => change({ ...theme, accent: e.target.value })} />
      </label>
      <strong>换肤动效</strong>
      <FlowSelector label="换肤动效" indicator="stretch" items={["圆形扩散", "柔和渐变", "即时"]}
        value={effects.indexOf(effect)} onChange={i => setEffect(effects[i])} />
      <strong>桌面侧栏</strong>
      <FlowSelector label="桌面侧栏" indicator="stretch" items={["固定", "推移", "悬浮"]}
        value={modes.indexOf(mode)} onChange={i => setMode(modes[i])} />
      <FlowButton size="small" variant="secondary" className="copy"
        onClick={e => change({ palette: "aurora", dark: false }, e)}>恢复默认配色</FlowButton>
    </FlowPopover>
  </div>;
}
