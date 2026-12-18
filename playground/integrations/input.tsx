import { useState } from "react";
import { FlowProvider as Scope, FlowButton, FlowInput, FlowMultiSelect, FlowDialog } from "../../packages";

const artists = [{ id: "a", label: "Mira" }, { id: "b", label: "Theo" }];

export function Integration({ enabled }: { enabled: boolean }) {
  const [name, edit] = useState("夜航");
  const [ids, select] = useState(["a"]);
  const [open, show] = useState(false);
  return <Scope size={enabled ? "small" : "large"}>
    <div style={{ display: "grid", gap: 12, width: 230, maxWidth: "100%" }}>
      <FlowInput label="歌单" size={24} value={name} onChange={edit} clearable />
      <FlowMultiSelect label="艺人" tags options={artists} value={ids} onChange={select} />
      <FlowDialog label="歌单预览" trigger="预览" triggerSize="medium" open={open} onChange={show}>
        <h3>{name || "未命名"}</h3>
        <p>{artists.filter(item => ids.includes(item.id)).map(item => item.label).join("、") || "未选艺人"}</p>
        <FlowButton onClick={() => show(false)}>返回编辑</FlowButton>
      </FlowDialog>
    </div>
  </Scope>;
}
