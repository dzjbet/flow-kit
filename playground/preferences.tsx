import { useEffect, useRef, useState } from "react";
import { FlowButton, FlowInput, FlowSelect, FlowSlider, FlowSwitch } from "../packages";

const initial = { title: "夜间收听", quality: 1, fade: 4, autoplay: true };
const qualityIds = ["aac", "flac", "wav"];

export function Preferences() {
  const [draft, set] = useState(initial);
  const [phase, change] = useState<"edit" | "saving" | "failed" | "saved">("edit");
  const [fail, simulate] = useState(false);
  const [receipt, report] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const saving = phase === "saving";
  useEffect(() => () => clearTimeout(timer.current), []);

  function edit(fields: Partial<typeof initial>) {
    set(old => ({ ...old, ...fields }));
    change("edit");
  }
  return <form aria-label="播放方案" style={{ display: "grid", gap: 16 }} onSubmit={event => {
    event.preventDefault();
    if (saving || timer.current !== undefined) return;
    const data = new FormData(event.currentTarget);
    change("saving");
    // Demo only: replace this timer with the host's save request.
    timer.current = setTimeout(() => {
      timer.current = undefined;
      if (fail) {
        simulate(false);
        change("failed");
      } else {
        report(`${data.get("title")} · ${data.get("quality")} · ${data.get("fade")}s · ${data.has("autoplay") ? "连播" : "单曲"}`);
        change("saved");
      }
    }, 900);
  }}>
    <FlowInput label="方案名称" name="title" required clearable maxLength={18} showCount
      disabled={saving} value={draft.title} onChange={title => edit({ title })} />
    <FlowSelect label="音质编码" floating="reveal" name="quality" disabled={saving}
      items={["AAC · 标准", "FLAC · 无损", "WAV · 暂不可用"]} disabledIndices={[2]}
      value={draft.quality} formValue={qualityIds[draft.quality]} onChange={quality => edit({ quality })} />
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      自动连播
      <FlowSwitch label="自动连播" name="autoplay" draggable disabled={saving}
        checked={draft.autoplay} onChange={autoplay => edit({ autoplay })} />
    </div>
    <div>淡入时长
      <FlowSlider label="淡入时长" name="fade" min={0} max={20} step={2}
        marks={[0, 4, 10, 16, 20]} formatValue={n => `${n} 秒`} disabled={saving}
        value={draft.fade} onChange={fade => edit({ fade })} />
    </div>
    <label style={{ fontSize: 13 }}>
      <input type="checkbox" checked={fail} disabled={saving}
        onChange={e => simulate(e.target.checked)} /> 模拟下一次保存失败
    </label>
    <div style={{ display: "flex", gap: 10 }}>
      <FlowButton size="small" variant="secondary" disabled={saving}
        onClick={() => { edit(initial); simulate(false); }}>重置方案</FlowButton>
      <FlowButton size="small" type="submit" loading={saving}>
        {phase === "failed" ? "重试" : "保存方案"}
      </FlowButton>
    </div>
    <small role="status" style={{ overflowWrap: "anywhere" }}>
      {phase === "edit" && "模拟表单 · 仅本次演示有效"}
      {saving && "正在保存…"}
      {phase === "failed" && "保存失败，已保留修改，请重试"}
      {phase === "saved" && `模拟保存成功：${receipt}`}
    </small>
  </form>;
}
