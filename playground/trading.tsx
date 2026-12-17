import { useEffect, useState } from "react";
import { FlowButton, FlowDialog, FlowNumberField, FlowSelector, SplitPane } from "../packages";

export function Trading({ visible = true }: { visible?: boolean }) {
  const [width, resize] = useState(36);
  const [tick, update] = useState(0);
  const [price, quote] = useState(12.35);
  const [quantity, size] = useState(10);
  const [side, choose] = useState(0);
  const [snapshot, review] = useState<string | null>(null);
  const [records, record] = useState<string[]>([]);
  useEffect(() => {
    if (!visible) return;
    const timer = setInterval(() => update(n => (n + 1) % 6), 1500);
    return () => clearInterval(timer);
  }, [visible]);
  const cents = 1235 + [0, 2, 1, -2, -1, 1][tick];
  const sides = ["买入", "卖出"];
  const summary = `${sides[side]} ${quantity} × ${price.toFixed(2)} = ${(Math.round(price * 100) * quantity / 100).toFixed(2)}`;
  return <div style={{ width: "100%", fontVariantNumeric: "tabular-nums" }}>
    <p>DEMO · 模拟行情，仅本地记录，不发单</p>
    <SplitPane label="行情宽度" value={width} onChange={resize}
      first={<div style={{ padding: 8 }}>
        {[2, 1, 0, -1, -2].map(n => <p key={n}>{n > 0 ? "卖" : n < 0 ? "买" : "现"} {((cents + n) / 100).toFixed(2)}</p>)}
      </div>}
      second={<div style={{ padding: 8, minWidth: 176, display: "grid", gap: 12 }}>
        <FlowSelector label="方向" items={sides} value={side} onChange={choose} />
        <FlowNumberField label="限价" min={.01} max={999} step={.01} value={price} onChange={quote} />
        <FlowNumberField label="数量" min={1} max={1000} value={quantity} onChange={size} />
        <FlowDialog label="核对模拟委托" trigger="核对委托" open={snapshot !== null}
          onChange={open => review(open ? summary : null)} footer={<>
            <FlowButton variant="secondary" onClick={() => review(null)}>取消</FlowButton>
            <FlowButton disabled={!snapshot} onClick={() => {
              if (!snapshot) return;
              record([snapshot, ...records]);
              review(null);
            }}>确认记录模拟委托</FlowButton>
          </>}><p>DEMO · {snapshot ?? summary}</p></FlowDialog>
      </div>} />
    <p role="status">模拟委托 {records.length} 笔</p>
    {records.map((text, i) => <p key={records.length - i}>{text}</p>)}
  </div>;
}
