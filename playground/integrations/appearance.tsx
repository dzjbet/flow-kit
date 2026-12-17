import { useState } from "react";
import { FlowProvider as Scope, defaultAppearance, FlowAppearance, FlowButton, FlowDialog } from "../../packages";

export function Integration({ enabled }: { enabled: boolean }) {
  const [saved, save] = useState(defaultAppearance);
  const [draft, edit] = useState(saved);
  const [open, show] = useState(false);
  return <div>
    <p>已保存：{saved.theme.palette} · {saved.material}</p>
    <FlowDialog label="编辑外观" trigger="编辑外观" open={open}
      onChange={next => { if (next) edit(saved); show(next); }}
      footer={<>
        <FlowButton variant="secondary" onClick={() => show(false)}>取消</FlowButton>
        <FlowButton disabled={!enabled} onClick={() => { save(draft); show(false); }}>保存</FlowButton>
      </>}>
      <Scope appearance={draft} onAppearanceChange={edit}>
        <FlowAppearance inline />
      </Scope>
    </FlowDialog>
  </div>;
}
