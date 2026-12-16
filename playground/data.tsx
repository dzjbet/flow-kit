import { useState } from "react";
import { PanelsTopLeft, Search } from "lucide-react";
import { FlowPagination, FlowSearch } from "../packages";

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
    <FlowPagination total={236} pageSize={10} page={page} onChange={set} />
  </div>;
}

export const data = [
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
    id: "pagination", name: "弹性分页", api: "FlowPagination", icon: PanelsTopLeft, example: Pages,
    detail: "始终只显示最多五个连续页码，选中块跟随当前页拉伸。",
    hint: "连续翻页 · ← → 切换 · Home / End 直达首尾",
    code: `const [page, set] = useState(1);
  return <FlowPagination total={236} pageSize={10} page={page} onChange={set} />;`,
  },
];
