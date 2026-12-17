import { useState } from "react";
import { FlowButton, FlowDialog, FlowTimeWheel } from "../../packages";

export function Integration({ enabled }: { enabled: boolean }) {
  const [open, show] = useState(false);
  const [time, save] = useState("08:00:00");
  const [draft, edit] = useState(time);
  return <FlowDialog label="编辑提醒" title={<>提醒时间 · {draft}</>} size={enabled ? "large" : "small"}
    trigger={`提醒 ${time}`} open={open} onChange={next => { if (next) edit(time); show(next); }}
    footer={<FlowButton onClick={() => { save(draft); show(false); }}>确认提醒</FlowButton>}>
    <FlowTimeWheel label="提醒" precision="second" loop value={draft} onChange={edit} />
  </FlowDialog>;
}
