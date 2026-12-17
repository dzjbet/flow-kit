import { useState } from "react";
import { FlowMultiSelect } from "../../packages";

export function Integration({ enabled }: { enabled: boolean }) {
  const [ids, set] = useState(["a"]);
  return <FlowMultiSelect label="收件人" options={[{ id: "a", label: "安" }, { id: "b", label: "白" },
    { id: "c", label: "陈" }]} value={ids} onChange={set} maxSelected={enabled ? 2 : undefined}
    renderTag={item => `@${item.label}`} />;
}
