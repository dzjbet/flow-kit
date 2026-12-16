import { useState } from "react";
import { FlowButton, FlowCommand, FlowNumberField, FlowRangeSlider, FlowTabs, SplitPane } from "../packages";

const songs = [
  { id: "glow", label: "余晖", title: "Afterglow", artist: "Mira Lane", seconds: 222 },
  { id: "blue", label: "蓝调", title: "Blue Hour", artist: "Theo Vale", seconds: 258 },
  { id: "night", label: "夜行", title: "Night Drive", artist: "Sol Atlas", seconds: 204 },
  { id: "echo", label: "回声", title: "Echo", artist: "June Park", seconds: 171 },
];
type Clip = { range: [number, number]; speed: number };
const defaults: Clip = { range: [15, 75], speed: 1 };
const clock = (seconds: number) => [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, "0")).join(":");

export function ClipStudio() {
  const [tabs, setTabs] = useState(songs.slice(0, 2));
  const [active, select] = useState(tabs[0].id);
  const [clips, setClips] = useState<Record<string, Clip>>({});
  const [width, resize] = useState(28);
  const [open, show] = useState(false);
  const song = tabs.find(item => item.id === active)!;
  const clip = clips[active] ?? defaults;
  const [from, to] = clip.range;
  function visit(id: string) {
    if (!tabs.some(item => item.id === id)) setTabs([...tabs, songs.find(item => item.id === id)!]);
    select(id);
  }
  function close(id: string) {
    const i = tabs.findIndex(item => item.id === id);
    if (id === active) select((tabs[i + 1] ?? tabs[i - 1]).id);
    setTabs(tabs.filter(item => item.id !== id));
  }
  function update(next: Clip) {
    setClips(previous => ({ ...previous, [active]: next }));
  }
  return <div style={{ width: "100%", minWidth: 0, display: "grid", gap: 16, gridTemplateColumns: "minmax(0, 1fr)" }}>
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
      <FlowButton variant="ghost" size="small" aria-expanded={width !== 0} onClick={() => resize(width ? 0 : 28)}>
        {width ? "收起曲目" : "展开曲目"}
      </FlowButton>
      <FlowCommand label="打开曲目" trigger="打开曲目" open={open} onChange={show}
        items={songs.map(s => ({ id: s.id, label: `${s.label} · ${s.title}`, keywords: s.artist }))} onSelect={visit} />
    </div>
    <SplitPane label="曲目栏宽度" value={width} onChange={resize}
      first={<div style={{ display: "grid", gap: 6, padding: 4 }}>
        {songs.map(s => <button key={s.id} type="button" aria-pressed={active === s.id} onClick={() => visit(s.id)}
          style={{ padding: "12px 4px", color: active === s.id ? "var(--flow-accent, #6850ed)" : "inherit",
            font: "inherit", fontWeight: active === s.id ? 600 : 400, border: 0, borderRadius: 10, cursor: "pointer",
            background: active === s.id ? "var(--flow-soft, #f1efff)" : "transparent" }}>{s.label}</button>)}
      </div>}
      second={<div style={{ minWidth: 152, padding: 10, boxSizing: "border-box" }}>
        <FlowTabs label="剪辑页签" items={tabs} value={active} onReorder={setTabs}
          onChange={select} onClose={tabs.length > 1 ? close : undefined}>
          <div key={active} style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 16, marginTop: 12 }}>
            <strong>{song.title} · {song.artist}</strong>
            <svg aria-hidden="true" viewBox="0 0 360 52" preserveAspectRatio="none" style={{ width: "100%", height: 52 }}>
              {Array.from({ length: 90 }, (_, i) => {
                const t = (i + .5) / 90 * song.seconds;
                const h = 4 + Math.abs(Math.sin(t * 2) * Math.cos(t / 13)) * 21;
                return <rect key={i} x={i * 4} y={26 - h} width={3} height={2 * h} rx={1.5}
                  fill={t >= from && t < to ? "var(--flow-accent, #6850ed)" : "var(--flow-border, #dedee9)"} />;
              })}
            </svg>
            <FlowRangeSlider label="选段（秒）" max={song.seconds} value={clip.range}
              onChange={range => update({ ...clip, range })} />
            <FlowNumberField label="倍速" min={.5} max={2} step={.05} value={clip.speed}
              onChange={speed => update({ ...clip, speed })} />
            <div role="status" style={{ fontVariantNumeric: "tabular-nums", fontSize: 13, lineHeight: 1.6, color: "var(--flow-muted, inherit)" }}>
              {clock(from)} – {clock(to)} · <span style={{ whiteSpace: "nowrap" }}>预计 {((to - from) / clip.speed).toFixed(1)} 秒</span>
            </div>
            <FlowButton variant="secondary" size="small" onClick={() => update(defaults)}>还原当前选段与倍速</FlowButton>
          </div>
        </FlowTabs>
      </div>} />
  </div>;
}
