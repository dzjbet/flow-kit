import { useState } from "react";
import { PanelsTopLeft } from "lucide-react";
import { FlowPagination } from "../packages";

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
    id: "pagination", name: "弹性分页", api: "FlowPagination", icon: PanelsTopLeft, example: Pages,
    detail: "始终只显示最多五个连续页码，选中块跟随当前页拉伸。",
    hint: "连续翻页 · ← → 切换 · Home / End 直达首尾",
    code: `const [page, set] = useState(1);
  return <FlowPagination total={236} pageSize={10} page={page} onChange={set} />;`,
  },
];
