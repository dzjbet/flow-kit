import { useRef, useState } from "react";
import { Table2, TextCursorInput, SlidersHorizontal } from "lucide-react";
import { Preferences } from "./preferences";
import preferencesSource from "./preferences.tsx?raw";
import { FlowInput, FlowTable } from "../packages";

function PlaylistName({ enhanced }: { enhanced: boolean }) {
  const field = useRef<HTMLInputElement>(null);
  const [text, set] = useState("");
  const [checked, check] = useState(false);
  const [failures, reject] = useState(0);
  const [valid, confirm] = useState(false);
  const error = checked && !text.trim() ? "请填写歌单名称" : undefined;
  return <form className="demo-card" onSubmit={e => {
    e.preventDefault();
    check(true);
    if (text.trim()) confirm(true);
    else {
      field.current?.focus();
      if (enhanced) reject(n => n + 1);
    }
  }}>
    <h3>新建歌单</h3>
    <FlowInput ref={field} name="title" label="歌单名称" showCount clearable value={text} onChange={v => { set(v); confirm(false); }}
      rejection={failures} success={valid ? "名称校验通过" : undefined}
      onBlur={() => check(true)} maxLength={24}
      error={error} hint="最多 24 个字符" />
    <button className="validate" type="submit">检查名称</button>
  </form>;
}

const tracks = [
  { title: "Afterglow", artist: "Mira Lane", count: 92 },
  { title: "Blue Hour", artist: "Theo Vale", count: 125 },
  { title: "Soft Focus", artist: "June Park", count: 8 },
  { title: "Night Drive", artist: "Sol Atlas", count: 46 },
  { title: "Daybreak", artist: "Theo Vale", count: 26 },
  { title: "Tides", artist: "June Park", count: 50 },
  { title: "Satellite", artist: "Sol Atlas", count: 60 },
  { title: "Echo", artist: "Mira Lane", count: 87 },
  { title: "Drift", artist: "June Park", count: 17 },
  { title: "Slow Light", artist: "Theo Vale", count: 85 },
  { title: "Dusk", artist: "Sol Atlas", count: 29 },
  { title: "Moonrise", artist: "Mira Lane", count: 53 },
];

function Library({ enhanced }: { enhanced: boolean }) {
  const [query, search] = useState("");
  const [page, turn] = useState(1);
  const [ids, select] = useState<string[]>([]);
  const rows = tracks.filter(t => `${t.title} ${t.artist}`.toLowerCase().includes(query.trim().toLowerCase()));
  return <div className="library-demo">
    <FlowInput label="搜索歌曲或艺人" value={query} onChange={v => { search(v); turn(1); }} clearable />
    <FlowTable label="播放记录" rowKey={row => row.title}
      rows={rows} compact={enhanced} pagination={{ page, pageSize: 4, onChange: turn }}
      selection={{ ids, onChange: select, selectAll: true, label: row => `选择 ${row.title}` }}
      empty="没有匹配的歌曲"
      columns={[
        { id: "title", title: "曲名", cell: t => <strong>{t.title}</strong>,
          compare: (a, b) => a.title.localeCompare(b.title) },
        { id: "artist", title: "艺人", cell: t => t.artist },
        { id: "plays", title: "播放次数", numeric: true, cell: t => t.count,
          compare: (a, b) => a.count - b.count },
      ]} />
    <div className="table-summary"><span>匹配 {rows.length} 首 · 跨页已选 {ids.length} 首</span>
      <button disabled={!ids.length} onClick={() => select([])}>清空选择</button></div>
  </div>;
}

export const common = [
  {
    id: "form", name: "组合表单", api: "Preferences", icon: SlidersHorizontal,
    example: () => <div className="demo-card"><Preferences /></div>,
    detail: "五个控件组成一份播放方案。提交时读取原生表单值，失败后保留草稿。",
    hint: "勾选失败模拟 → 保存 → 重试 · 在下拉框输入 A 或 F 定位",
    component: preferencesSource.replace('"../packages"', '"@flow-kit/react"'),
    code: "return <Preferences />;",
  },
  {
    id: "input", name: "浮动输入框", api: "FlowInput", icon: TextCursorInput,
    example: PlaylistName, detail: "聚焦时标签上移，清空后保留输入焦点。",
    hint: "留空按 Enter 试试错误反馈 · 输入后再次检查",
    compare: ["文字提示", "轻抖反馈"],
    code: (enhanced: boolean) => `const [value, set] = useState("");
  const [checked, check] = useState(false);
  ${enhanced ? "const [failures, reject] = useState(0);" : ""}
  const [valid, confirm] = useState(false);
  return <form onSubmit={e => {
    e.preventDefault();
    check(true);
    if (value.trim()) confirm(true);
    ${enhanced ? "else reject(n => n + 1);" : ""}
  }}>
    <FlowInput label="歌单名称" name="title" showCount clearable value={value} onChange={v => { set(v); confirm(false); }}
      rejection={${enhanced ? "failures" : "undefined"}} onBlur={() => check(true)} maxLength={24}
      success={valid ? "名称校验通过" : undefined} hint="最多 24 个字符"
      error={checked && !value.trim() ? "请填写歌单名称" : undefined} />
    <button type="submit">检查名称</button>
  </form>;`,
  },
  {
    id: "table", name: "数据表格", api: "FlowTable", icon: Table2,
    compare: ["舒展", "紧凑"],
    example: Library, detail: "点击列标题排序，勾选状态跟随歌曲，搜索时保留选择。",
    hint: "勾选一首歌，再按播放次数升降序切换 · 窄屏可横滑",
    code: (enhanced: boolean) => `const [ids, set] = useState<string[]>([]);
  const [page, turn] = useState(1);
  const rows = [{ name: "Afterglow", plays: 92 }, { name: "Blue Hour", plays: 125 }];
  return <FlowTable label="播放记录" rows={rows} rowKey={r => r.name}
    compact={${enhanced}} pagination={{ page, pageSize: 4, onChange: turn }}
    selection={{ ids, onChange: set, selectAll: true, label: r => r.name }}
    columns={[
      { id: "name", title: "歌曲", cell: r => r.name },
      { id: "plays", title: "播放次数", cell: r => r.plays,
        numeric: true, compare: (a, b) => a.plays - b.plays }
    ]} />;`,
  },
];
