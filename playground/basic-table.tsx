import { useState } from "react";
import { FlowTable } from "../packages";

const songs = [
  { title: "Afterglow", plays: 92 },
  { title: "Blue Hour", plays: 125 },
  { title: "Tides", plays: 50 },
];

export function BasicTable({ compact }: { compact: boolean }) {
  const [ids, select] = useState<string[]>([]);
  return <FlowTable label="播放记录" compact={compact} rows={songs} rowKey={row => row.title}
    selection={{ ids, onChange: select, selectAll: true, label: row => row.title }}
    columns={[
      { id: "title", title: "歌曲", cell: row => row.title },
      { id: "plays", title: "播放次数", numeric: true, cell: row => row.plays,
        compare: (a, b) => a.plays - b.plays },
    ]} />;
}
