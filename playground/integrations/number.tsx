import { useState } from "react";
import { FlowNumberField } from "../../packages";

export function Integration({ enabled }: { enabled: boolean }) {
  const [price, set] = useState<number | null>(1.235);
  return <div>
    <FlowNumberField label="单价" prefix="¥" suffix="/ 件" min={0} max={100} step={0.001}
      precision={enabled ? 2 : 3} allowEmpty value={price} onChange={set} />
    <output>原值：{price ?? "未填"}</output>
  </div>;
}
