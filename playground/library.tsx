import { useMemo, useState } from "react";
import {
  FlowButton, FlowFilters, FlowMultiSelect, FlowSearch, FlowTable,
  SortableTree, type FlowColumn, type TreeItem,
} from "../packages";

const tracks = [
  { id: "01", title: "Afterglow", artist: "Mira Lane", count: 92, genre: "流行" },
  { id: "02", title: "Blue Hour", artist: "Theo Vale", count: 125, genre: "氛围" },
  { id: "03", title: "Soft Focus", artist: "June Park", count: 8, genre: "爵士" },
  { id: "04", title: "Night Drive", artist: "Sol Atlas", count: 46, genre: "氛围" },
  { id: "05", title: "Daybreak", artist: "Theo Vale", count: 26, genre: "流行" },
  { id: "06", title: "Tides", artist: "June Park", count: 50, genre: "爵士" },
  { id: "07", title: "Satellite", artist: "Sol Atlas", count: 60, genre: "流行" },
  { id: "08", title: "Echo", artist: "Mira Lane", count: 87, genre: "氛围" },
  { id: "09", title: "Drift", artist: "June Park", count: 17, genre: "氛围" },
  { id: "10", title: "Slow Light", artist: "Theo Vale", count: 85, genre: "爵士" },
  { id: "11", title: "Dusk", artist: "Sol Atlas", count: 29, genre: "爵士" },
  { id: "12", title: "Moonrise", artist: "Mira Lane", count: 53, genre: "流行" },
];
const artists = [...new Set(tracks.map(t => t.artist))].map(label => ({ id: label, label }));
const genres = [...new Set(tracks.map(t => t.genre))].map(label => ({ id: label, label }));
const columns: FlowColumn<typeof tracks[number]>[] = [
  { id: "title", title: "曲名", cell: t => <strong>{t.title}</strong>,
    compare: (a, b) => a.title.localeCompare(b.title) },
  { id: "artist", title: "艺人", cell: t => t.artist },
  { id: "genre", title: "风格", cell: t => t.genre },
  { id: "plays", title: "播放次数", numeric: true, cell: t => t.count, compare: (a, b) => a.count - b.count },
];

export function Library({ compact }: { compact: boolean }) {
  const [text, type] = useState("");
  const [query, search] = useState("");
  const [page, turn] = useState(1);
  const [ids, select] = useState<string[]>([]);
  const [artist, pick] = useState<string[]>([]);
  const [genre, filter] = useState<string[]>([]);
  const [queue, setQueue] = useState<TreeItem[]>([]);
  const [collapsed, fold] = useState<string[]>([]);
  const rows = useMemo(() => tracks.filter(t =>
    (!genre.length || genre.includes(t.genre)) && (!artist.length || artist.includes(t.artist))
    && `${t.title} ${t.artist}`.toLowerCase().includes(query)), [genre, artist, query]);
  function reset() {
    type(""); search(""); filter([]); pick([]); turn(1);
  }
  function arrange() {
    const chosen = tracks.filter(t => ids.includes(t.id));
    setQueue(genres.map(group => ({
      ...group, children: chosen.filter(t => t.genre === group.id).map(t => ({ id: t.id, label: t.title })),
    })));
    fold([]);
  }
  return <div style={{ display: "grid", gap: 12, gridTemplateColumns: "minmax(0, 1fr)", alignContent: "start" }}>
    <FlowSearch label="搜索歌曲或艺人" value={text} onChange={type}
      onSearch={q => { search(q.trim().toLowerCase()); turn(1); }} />
    <FlowMultiSelect tags label="艺人" options={artists} value={artist} onChange={next => { pick(next); turn(1); }} />
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
      <FlowFilters ink label="曲库风格" options={genres} value={genre} onChange={next => { filter(next); turn(1); }} />
      <FlowButton variant="ghost" size="small" onClick={reset}>重置筛选</FlowButton>
    </div>
    <FlowTable label="播放记录" rowKey={row => row.id} columns={columns}
      rows={rows} compact={compact} pagination={{ page, pageSize: 4, onChange: turn }}
      selection={{ ids, onChange: select, selectAll: true, track: true, label: row => `选择 ${row.title}` }}
      empty="没有匹配的歌曲" />
    <div className="table-summary" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
      <small aria-live="polite">匹配 {rows.length} 首 · 跨页已选 {ids.length} 首</small>
      <FlowButton variant="secondary" size="small" disabled={!ids.length} onClick={() => select([])}>清空选择</FlowButton>
      <FlowButton size="small" disabled={!ids.length || !!queue.length} onClick={arrange}>生成歌单</FlowButton>
    </div>
    {!!queue.length && <div>
      <small>歌单快照 · 后续筛选和勾选不会改动这里的顺序</small>
      <SortableTree items={queue} onChange={setQueue} collapse={{ ids: collapsed, onChange: fold }} />
      <FlowButton size="small" variant="ghost" onClick={() => setQueue([])}>移除歌单</FlowButton>
    </div>}
  </div>;
}
