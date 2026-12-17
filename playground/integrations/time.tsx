import { useState } from "react";
import { FlowProvider as LocalProvider, FlowTimePicker, FlowSelect, FlowButton } from "../../packages";

export function Integration({ enabled }: { enabled: boolean }) {
  const [alarm, set] = useState("08:00:00");
  const [time, edit] = useState("09:30");
  const [city, choose] = useState("sh");
  const [glass, change] = useState(false);
  return <LocalProvider locale={enabled ? "en-US" : "zh-CN"} size="small" material={glass ? "glass" : "solid"}
    defaults={{ select: { searchable: true, floating: "reveal" }, timePicker: { precision: "second", loop: true } }}>
    <div style={{ display: "grid", gap: 12, width: 246 }}>
      <FlowSelect label="City" options={[{ id: "sh", label: "Shanghai" }, { id: "bj", label: "Beijing" }]}
        value={city} onChange={choose} />
      <FlowTimePicker label="Reminder" value={alarm} onChange={set} />
      <FlowTimePicker label="Meeting" precision="minute" loop={false} value={time} onChange={edit} />
      <FlowButton aria-pressed={glass} onClick={() => change(!glass)}>Glass</FlowButton>
    </div>
  </LocalProvider>;
}
