import { useState } from "react";
import { PanelsTopLeft, Search, SlidersHorizontal, ListChecks } from "lucide-react";
import { FlowButton, FlowPagination, FlowSearch, FlowFilters, FlowMultiSelect } from "../packages";

function Artists() {
  const [ids, set] = useState(["mira"]);
  return <div className="demo-card">
    <h3>关注艺人</h3>
    <FlowMultiSelect tags label="艺人" value={ids} onChange={set} options={[
      { id: "mira", label: "Mira Lane" }, { id: "theo", label: "Theo Vale" },
      { id: "june", label: "June Park" }, { id: "sol", label: "Sol Atlas" },
      { id: "guest", label: "Guest · 暂不可选", disabled: true },
    ]} />
    <p className="data-summary">已关注 {ids.length} 位艺人</p>
  </div>;
}

function Filters() {
  const [ids, set] = useState<string[]>([]);
  const options = [
    { id: "ambient", label: "氛围", count: 14 }, { id: "pop", label: "流行", count: 25 },
    { id: "jazz", label: "爵士", count: 8 }, { id: "rock", label: "摇滚", count: 0, disabled: true },
  ];
  const total = options.reduce((n, item) => n + (!ids.length || ids.includes(item.id) ? item.count : 0), 0);
  return <div className="demo-card">
    <h3>按风格筛选</h3>
    <FlowFilters ink label="音乐风格" options={options} value={ids} onChange={set} />
    <p role="status" className="data-summary">匹配 {total} 首 · {ids.length ? `已选 ${ids.length} 种` : "全部风格"}</p>
    <FlowButton size="small" variant="ghost" disabled={!ids.length} onClick={() => set([])}>清除筛选</FlowButton>
  </div>;
}

function SearchDemo() {
  const [value, set] = useState("");
  const [request, update] = useState({ text: "", count: 0 });
  const results = ["月光 · Blue Hour", "夜航 · Night Drive", "黄昏 · Afterglow"]
    .filter(row => row.toLowerCase().includes(request.text.trim().toLowerCase()));
  return <div className="demo-card">
    <FlowSearch label="搜索曲目" value={value} onChange={set}
      onSearch={text => update(prev => ({ text, count: prev.count + 1 }))} />
    <p className="data-summary" role="status">已查询 {request.count} 次 · {results.length} 条结果</p>
    <div className="search-results">{results.map(row => <div key={row}>{row}</div>)}
      {!results.length && "没有匹配的歌曲"}</div>
  </div>;
}

function Pages() {
  const [page, set] = useState(1);
  return <div className="demo-card">
    <h3>收听历史</h3>
    <p className="data-summary" aria-live="polite">第 {(page - 1) * 10 + 1}–{Math.min(page * 10, 236)} 条 · 共 236 条</p>
    <FlowPagination sliding total={236} pageSize={10} page={page} onChange={set} />
  </div>;
}

export const data = [
  {
    id: "multi", name: "搜索多选", api: "FlowMultiSelect", icon: ListChecks, example: Artists,
    detail: "先选三位艺人，再取消第一位。标签自动补位，更多选择折成数量，输入框保持单行。",
    hint: "输入 Theo → 全选匹配项 · ↑ ↓ 移动 · 空格勾选 · Esc 收起",
    code: `const [ids, set] = useState<string[]>(["mira"]);
  return <FlowMultiSelect tags name="artist" label="艺人" value={ids} onChange={set}
    options={[{id:"mira", label:"Mira Lane"}, {id:"theo", label:"Theo Vale"}, {id:"june", label:"June Park"}]} />;`,
  },
  {
    id: "filters", name: "筛选器", api: "FlowFilters", icon: SlidersHorizontal, example: Filters,
    detail: "连续点选风格，看勾线和底色一起展开。按钮位置固定，匹配数量立即更新。",
    hint: "重复点按取消 · 空格切换 · 清除筛选恢复全部",
    code: `const [ids, set] = useState<string[]>([]);
  return <>
    <FlowFilters ink label="音乐风格" options={[
      { id:"pop", label:"流行", count:25 }, { id:"jazz", label:"爵士", count:8 }
    ]} value={ids} onChange={set} />
    <FlowButton size="small" variant="ghost" disabled={!ids.length} onClick={() => set([])}>清除筛选</FlowButton>
  </>;`,
  },
  {
    id: "search", name: "即时搜索", api: "FlowSearch", icon: Search, example: SearchDemo,
    detail: "输入立即显示，停顿 250ms 后查询。中文组词期间等待选词完成。",
    hint: "连续输入 Blue · Enter 立即查询 · Esc 清空",
    code: `const [value, set] = useState("");
  const [query, search] = useState("");
  return <>
    <FlowSearch label="搜索曲目" value={value} onChange={set} onSearch={search} />
    <p>当前查询：{query}</p>
  </>;`,
  },
  {
    id: "pagination", name: "分页", api: "FlowPagination", icon: PanelsTopLeft, example: Pages,
    detail: "翻到第 4 页以后连续前进，再往回翻。页码沿窗口滑动，选中块指向当前页。",
    hint: "连续翻页 · ← → 切换 · Home / End 直达首尾",
    code: `const [page, set] = useState(1);
  return <FlowPagination sliding total={236} pageSize={10} page={page} onChange={set} />;`,
  },
];
