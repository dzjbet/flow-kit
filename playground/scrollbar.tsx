import { useState } from "react";
import { FlowScrollbar, FlowSelector } from "../packages";

const tracks = ["Afterglow", "Blue Hour", "Night Drive", "Soft Focus", "Underwater", "Satellite",
  "Daybreak", "Late Summer", "Second Wind", "Moonlight", "Echoes", "Home"];

export function ScrollbarDemo() {
  const [mode, setMode] = useState(0);
  const horizontal = mode === 1;
  return <div style={{ width: "min(100%, 440px)", display: "grid", gap: 16, minWidth: 0 }}>
    <FlowSelector label="滚动方向" items={["纵向", "横向", "双向"]} value={mode} onChange={setMode} />
    <FlowScrollbar>
      <div key={mode} role="region" aria-label="试听曲目" tabIndex={0}
        style={{ height: 238, fontSize: "var(--fk-control-font, 14px)", borderRadius: 16, background: "var(--flow-surface)", boxShadow: "var(--fk-recessed)" }}>
        <div style={{ display: "flex", flexDirection: horizontal ? "row" : "column", gap: "var(--fk-control-pad, 12px)",
          padding: "calc(var(--fk-control-height, 36px) / 2)", minWidth: mode === 2 ? 580 : undefined }}>
          {tracks.map((name, i) => <div key={name} style={{ display: "flex", flex: "none",
            flexDirection: horizontal ? "column" : "row", alignItems: "center", gap: 12 }}>
            <span aria-hidden style={{ width: horizontal ? "calc(var(--fk-control-height, 36px) + 104px)" : "calc(var(--fk-control-height, 36px) + 4px)", aspectRatio: "1", borderRadius: "var(--fk-control-radius, 10px)",
              background: `radial-gradient(circle at 68% 68%, #ffdaaa, transparent 36%),
                linear-gradient(135deg, hsl(${235 + i * 39} 58% 38%), hsl(${305 + i * 39} 76% 74%))` }} />
            <strong style={{ flex: 1 }}>{name}</strong>
            {mode === 2 && <span style={{ flex: 1 }}>Studio Session · Take {i + 1}</span>}
            <small style={{ fontVariantNumeric: "tabular-nums" }}>{3 + i % 3}:{12 + i * 3}</small>
          </div>)}
        </div>
      </div>
    </FlowScrollbar>
  </div>;
}
