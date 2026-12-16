import { useState } from "react";
import { GalleryHorizontal } from "lucide-react";
import { FlowCard } from "../packages";

function Albums() {
  const [active, set] = useState(-1);
  return <div className="disclosures">
    {["Afterglow", "Blue Hour"].map((name, i) =>
      <FlowCard key={name} title={name} open={active === i} onChange={open => set(open ? i : -1)}
        artwork={<span className={`cover art-${i}`}><i /><b /></span>}>
        {i ? "Theo Vale · 04:18 · 2025" : "Mira Lane · 03:42 · 2026"}
      </FlowCard>)}
  </div>;
}

export const advanced = [
  {
    id: "card", name: "卡片展开", api: "FlowCard", icon: GalleryHorizontal, example: Albums,
    detail: "小封面在原卡片里放大，展开曲目信息。",
    hint: "点击封面切换曲目 · 再次点击收起",
    code: `const [open, set] = useState(false);
  return <FlowCard title="Afterglow" open={open} onChange={set}
    artwork={<span style={{background: "coral"}} />}>Mira Lane · 03:42</FlowCard>;`,
  },
];
