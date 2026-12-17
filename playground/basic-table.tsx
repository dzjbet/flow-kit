import { useState } from "react";
import { FlowSelector, FlowTable, type FlowColumn } from "../packages";

const songs = [
  { title: "Afterglow", plays: 92, artist: "Mira Lane", duration: "3:42" },
  { title: "Blue Hour", plays: 125, artist: "Theo Vale", duration: "4:08" },
  { title: "Tides", plays: 50, artist: "June Park", duration: "2:56" },
  { title: "Satellite", plays: 60, artist: "Sol Atlas", duration: "3:15" },
];
const peak = Math.max(...songs.map(song => song.plays));
const initial: FlowColumn<typeof songs[number]>[] = [
  { id: "title", title: "歌曲", cell: row => <strong>{row.title}</strong>,
    compare: (a, b) => a.title.localeCompare(b.title) },
  { id: "plays", title: "播放次数", numeric: true, compare: (a, b) => a.plays - b.plays,
    cell: row => <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
      <span aria-hidden style={{ width: 58, height: 5, borderRadius: 4, background: "var(--fk-edge)" }}>
        <span style={{ display: "block", height: "100%", borderRadius: 4, background: "var(--fk-color)",
          width: `${100 * row.plays / peak}%` }} />
      </span>
      <span style={{ minWidth: "3ch" }}>{row.plays}</span>
    </span> },
];

export function BasicTable() {
  const [ids, select] = useState<string[]>([]);
  const [density, setDensity] = useState(1);
  const [mode, setMode] = useState(0);
  const [columns, setColumns] = useState(initial);
  const [expanded, expand] = useState<string | null>(null);
  const advanced = mode === 1;
  return <div style={{ display: "grid", gap: 12, width: "min(100%, 460px)", minWidth: 0, gridTemplateColumns: "minmax(0, 1fr)" }}>
    <FlowSelector label="表格版本" items={["流动", "高级"]} indicator="stretch"
      value={mode} onChange={setMode} />
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 6 }}>
      <small aria-live="polite">模拟播放记录 · 已选 {ids.length}/{songs.length}</small>
      <div style={{ width: 140, fontSize: 13 }}>
        <FlowSelector label="表格密度" items={["舒展", "紧凑"]} indicator="stretch"
          value={density} onChange={setDensity} />
      </div>
    </div>
    <FlowTable label="播放记录" compact={density === 1} rows={songs} rowKey={row => row.title}
      columns={advanced ? columns : initial} onColumnsChange={advanced ? setColumns : undefined}
      detail={advanced ? { id: expanded, onChange: expand, label: row => `展开详情 ${row.title}`,
        render: row => <span>艺人 · {row.artist}　时长 · {row.duration}</span> } : undefined}
      selection={{ ids, onChange: select, selectAll: true, track: true, label: row => row.title }} />
    <small>{advanced ? "点 › 展开 · 拖动 ⠿ 换列 · 拖列边调整宽度，双击自适应" :
      "快速划过几行，再勾选 Tides，按播放次数排序。"}</small>
  </div>;
}
