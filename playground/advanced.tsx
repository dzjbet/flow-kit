import { useState } from "react";
import { GalleryHorizontal, ListTree } from "lucide-react";
import { FlowCard, SortableTree, type TreeItem } from "../packages";

function Playlists() {
  const [items, set] = useState<TreeItem[]>([
    { id: "a", label: "通勤", children: [{ id: "1", label: "Afterglow" }, { id: "2", label: "Blue Hour" }] },
    { id: "b", label: "夜晚", children: [{ id: "3", label: "Night Drive" }] },
    { id: "4", label: "Soft Focus" },
  ]);
  return <div className="demo-card"><SortableTree items={items} onChange={set} /></div>;
}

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
  {
    id: "tree", name: "嵌套拖拽", api: "SortableTree", icon: ListTree, example: Playlists,
    detail: "把歌曲移入另一张歌单，也可以连同歌单里的内容一起移动。",
    hint: "拖手柄到分组中央移入 · ↑ ↓ 排序 · ← 移出 · → 移入上一组",
    code: `const [items, set] = useState<import("@flow-kit/react").TreeItem[]>([
    { id: "a", label: "通勤", children: [] }, { id: "b", label: "Afterglow" }
  ]);
  return <SortableTree items={items} onChange={set} />;`,
  },
];
