import { useState } from "react";
import { Table2, TextCursorInput } from "lucide-react";
import { FlowInput, FlowTable } from "../packages";

function PlaylistName() {
  const [text, set] = useState("");
  const [checked, check] = useState(false);
  const error = checked && !text.trim() ? "请填写歌单名称" : undefined;
  return <div className="demo-card">
    <h3>新建歌单</h3>
    <FlowInput label="歌单名称" clearable value={text} onChange={set}
      onBlur={() => check(true)} maxLength={24}
      error={error} hint="最多 24 个字符" />
  </div>;
}

const tracks = [
  { title: "Afterglow", artist: "Mira Lane", count: 92 },
  { title: "Blue Hour", artist: "Theo Vale", count: 125 },
  { title: "Soft Focus", artist: "June Park", count: 8 },
  { title: "Night Drive", artist: "Sol Atlas", count: 46 },
];

function Library() {
  const [query, search] = useState("");
  const [ids, select] = useState<string[]>([]);
  return <div className="library-demo">
    <FlowInput label="搜索歌曲或艺人" value={query} onChange={search} clearable />
    <FlowTable label="播放记录" rowKey={row => row.title}
      rows={tracks.filter(t => `${t.title} ${t.artist}`.toLowerCase().includes(query.trim().toLowerCase()))}
      selection={{ ids, onChange: select, label: row => `选择 ${row.title}` }}
      empty="没有匹配的歌曲"
      columns={[
        { id: "title", title: "曲名", cell: t => <strong>{t.title}</strong>,
          compare: (a, b) => a.title.localeCompare(b.title) },
        { id: "artist", title: "艺人", cell: t => t.artist },
        { id: "plays", title: "播放次数", numeric: true, cell: t => t.count,
          compare: (a, b) => a.count - b.count },
      ]} />
    <small>共 {tracks.length} 首 · 已选 {ids.length} 首</small>
  </div>;
}

export const common = [
  {
    id: "input", name: "浮动输入框", api: "FlowInput", icon: TextCursorInput,
    example: PlaylistName, detail: "聚焦时标签上移，清空后保留输入焦点。",
    hint: "输入中文或英文 · 点击 × 清空 · 留空后按 Tab 查看校验",
    code: `const [value, set] = useState("");
  const [checked, check] = useState(false);
  return <FlowInput label="歌单名称" clearable value={value} onChange={set}
    onBlur={() => check(true)} maxLength={24} hint="最多 24 个字符"
    error={checked && !value.trim() ? "请填写歌单名称" : undefined} />;`,
  },
  {
    id: "table", name: "数据表格", api: "FlowTable", icon: Table2,
    example: Library, detail: "点击列标题排序，勾选状态跟随歌曲，搜索时保留选择。",
    hint: "勾选一首歌，再按播放次数升降序切换 · 窄屏可横滑",
    code: `const [ids, set] = useState<string[]>([]);
  const rows = [{ name: "Afterglow", plays: 92 }, { name: "Blue Hour", plays: 125 }];
  return <FlowTable label="播放记录" rows={rows} rowKey={r => r.name}
    selection={{ ids, onChange: set, label: r => r.name }}
    columns={[
      { id: "name", title: "歌曲", cell: r => r.name },
      { id: "plays", title: "播放次数", cell: r => r.plays,
        numeric: true, compare: (a, b) => a.plays - b.plays }
    ]} />;`,
  },
];
