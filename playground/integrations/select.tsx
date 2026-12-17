import { useState } from "react";
import { FlowButton, FlowSelect } from "../../packages";

export function Integration({ enabled }: { enabled: boolean }) {
  const [value, setValue] = useState<string | null>("sh");
  const [reverse, flip] = useState(false);
  const cities = [{ code: "sh", name: "上海", area: "华东" }, { code: "hz", name: "杭州", area: "华东" },
    { code: "bj", name: "北京", area: "华北" }];
  return <div style={{ display: "grid", gap: 12, width: 240 }}>
    <FlowSelect label="站点" name="city" options={reverse ? cities.reverse() : cities}
      getValue={city => city.code} getLabel={city => city.name} getGroup={city => city.area}
      renderOption={city => `${city.name} · ${city.code}`} searchable={enabled} clearable
      floating="reveal" value={value} onChange={setValue} />
    <output>站点 ID：{value ?? "未选"}</output>
    <FlowButton onClick={() => flip(!reverse)}>反转顺序</FlowButton>
  </div>;
}
