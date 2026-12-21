import { useState } from "react";
import { FlowButton, FlowNumber, FlowProvider as NumberDefaults, FlowSlider } from "../../packages";

export function Integration({ enabled }: { enabled: boolean }) {
  const [value, set] = useState(999.95);
  const [duration, change] = useState(600);
  return <NumberDefaults defaults={{ number: { mode: enabled ? "roll" : "count", duration, precision: 2 } }}>
    <div style={{ display: "grid", gap: 16, width: "100%", fontVariantNumeric: "tabular-nums" }}>
      <FlowNumber value={value} prefix="¥" style={{
        fontSize: "calc(2 * var(--fk-control-font, 14px))", fontWeight: 700,
        fontFamily: "ui-monospace, monospace", color: "var(--flow-accent, currentColor)",
      }} />
      <span>递增对照　<FlowNumber value={value} mode="count" signed /></span>
      <span>即时读数　<FlowNumber value={value} mode="instant" /></span>
      <FlowSlider label="时长（毫秒）" min={0} max={1200} step={100} value={duration} onChange={change} />
      <FlowButton onClick={() => set(value === 999.95 ? 1000.05 : value > 0 ? -12.34 : 999.95)}>模拟更新</FlowButton>
    </div>
  </NumberDefaults>;
}
