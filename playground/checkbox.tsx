import { useState } from "react";
import { FlowCheckbox } from "../packages";

const options = ["新歌发布", "歌单更新", "演出提醒"];

export function Reminders() {
  const [selected, set] = useState([options[0]]);
  return <div style={{ display: "grid", gap: 14, width: "min(100%, 290px)" }}>
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <FlowCheckbox label="全部提醒" checked={selected.length === options.length}
        indeterminate={selected.length > 0 && selected.length < options.length}
        onChange={all => set(all ? options : [])} />
      <small aria-live="polite">已选 {selected.length} / {options.length}</small>
    </div>
    <div style={{ display: "grid", gap: 16, padding: "16px 0 0 22px", borderTop: "1px solid var(--flow-border)" }}>
      {options.map(option => <FlowCheckbox key={option} label={option} checked={selected.includes(option)}
        onChange={next => set(previous => next ? [...previous, option] : previous.filter(item => item !== option))} />)}
      <FlowCheckbox label="系统通知（必选）" checked disabled onChange={() => {}} />
    </div>
  </div>;
}
