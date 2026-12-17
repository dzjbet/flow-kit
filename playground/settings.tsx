import { useState } from "react";
import { FlowInput, FlowSelect, FlowSelector, FlowSwitch, materials, palettes, themeStyle as localTheme, type Palette } from "../packages";

export function Settings() {
  const [section, navigate] = useState(0);
  const [text, search] = useState("");
  const [dark, toggle] = useState(false);
  const [color, choose] = useState(0);
  const [material, change] = useState(0);
  const [notify, enable] = useState(true);
  const colors = Object.keys(palettes) as Palette[];
  const matches = (group: number, name: string) => text.trim() ? name.includes(text.trim()) : section === group;
  const settings = [
    matches(0, "外观 深色模式") && <label key="dark">深色模式　<FlowSwitch draggable label="深色模式" checked={dark} onChange={toggle} /></label>,
    matches(0, "外观 主题色") && <div key="theme">主题色<FlowSelect label="主题色" floating="reveal"
      items={colors.map(id => palettes[id][0])} value={color} onChange={choose} /></div>,
    matches(0, "外观 材质") && <div key="finish">材质<FlowSelect label="局部材质" floating="reveal"
      items={materials.map(m => m[1])} value={material} onChange={change} /></div>,
    matches(1, "通知 发行提醒") && <label key="notify">发行提醒　<FlowSwitch draggable label="发行提醒" checked={notify} onChange={enable} /></label>,
  ];
  return <div data-flow-material={materials[material][0]} style={{ ...localTheme({ palette: colors[color], dark }),
    width: "100%", boxSizing: "border-box", padding: 16, display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 16, borderRadius: 18 }}>
    <FlowInput label="搜索设置" clearable value={text} onChange={search} />
    <FlowSelector label="设置分组" value={section} items={["外观", "通知"]} onChange={i => { navigate(i); search(""); }} />
    {settings.some(Boolean) ? settings : <p role="status">没有匹配的设置</p>}
  </div>;
}
