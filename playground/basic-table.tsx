import { useState } from "react";
import { FlowSelector, FlowTable } from "../packages";

const songs = [
  { title: "Afterglow", plays: 92 },
  { title: "Blue Hour", plays: 125 },
  { title: "Tides", plays: 50 },
];

export function BasicTable({ track }: { track: boolean }) {
  const [ids, select] = useState<string[]>([]);
  const [density, setDensity] = useState(1);
  return <div style={{ display: "grid", gap: 12, width: "min(100%, 380px)", minWidth: 0 }}>
    <FlowSelector label="表格密度" items={["舒展", "紧凑"]} indicator="stretch"
      value={density} onChange={setDensity} />
    <FlowTable label="播放记录" compact={density === 1} rows={songs} rowKey={row => row.title}
      selection={{ ids, onChange: select, selectAll: true, track, label: row => row.title }}
      columns={[
        { id: "title", title: "歌曲", cell: row => row.title },
        { id: "plays", title: "播放次数", numeric: true, cell: row => row.plays,
          compare: (a, b) => a.plays - b.plays },
      ]} />
  </div>;
}
