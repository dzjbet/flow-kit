import { useState } from "react";
import { FlowProvider as Scope, FlowButton, FlowPagination, FlowSelect, FlowSelector } from "../packages";

const sizes = ["mini", "small", "medium", "large"] as const;
const options = [10, 20, 50, 100].map(n => ({ id: String(n), label: `${n} 条 / 页` }));

export function Pages() {
  const [size, resize] = useState(1);
  const [page, set] = useState(1);
  const [limit, change] = useState(10);
  const count = Math.ceil(236 / limit);
  return <div className="demo-card">
    <h3>收听历史</h3>
    <FlowSelector label="控件尺寸" items={["24", "28", "36", "44"]} value={size} onChange={resize} />
    <p className="data-summary" aria-live="polite">第 {(page - 1) * limit + 1}–{Math.min(page * limit, 236)} 条 · 共 236 条</p>
    <Scope size={sizes[size]}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
        <div style={{ width: size < 2 ? 120 : 148 }}>
          <FlowSelect label="每页条数" floating="reveal" options={options} value={String(limit)}
            onChange={id => { change(Number(id)); set(1); }} />
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          <FlowButton iconOnly variant="secondary" aria-label="首页" disabled={page === 1} onClick={() => set(1)}>
            <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 5v14M18 5l-7 7 7 7" /></svg>
          </FlowButton>
          <FlowButton iconOnly variant="secondary" aria-label="末页" disabled={page === count} onClick={() => set(count)}>
            <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 5v14M6 5l7 7-7 7" /></svg>
          </FlowButton>
        </div>
      </div>
      <FlowPagination sliding total={236} pageSize={limit} page={page} onChange={set} />
    </Scope>
  </div>;
}
