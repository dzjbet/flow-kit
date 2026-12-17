import { useState } from "react";
import { GalleryHorizontal, ListTree, Move, Columns2, ArrowLeftRight, Layers } from "lucide-react";
import { FlowButton, FlowCard, FlowSelector, SortableTree, FloatingPanel, SplitPane, SwipeActions, FlowPages, type TreeItem } from "../packages";

function AlbumPages() {
  const [open, set] = useState(false);
  return <div className="disclosures">
    <FlowPages title="Night Drive" open={open} onChange={set}
      artwork={<span className="cover art-3"><i /><b /></span>}
      summary={<ol className="queue">
        {["Afterglow", "Blue Hour", "Soft Focus", "Night Drive"].map((title, i) =>
          <li key={title}>0{i + 1}　{title}</li>)}
      </ol>}>
      <p className="quality">Sol Atlas · 4 首曲目</p>
    </FlowPages>
  </div>;
}

function TrackActions() {
  const [liked, like] = useState(false);
  const [queued, queue] = useState(false);
  return <div className="disclosures">
    <SwipeActions elastic label="Afterglow 操作"
      left={{ label: liked ? "取消收藏" : "收藏", onClick: () => like(!liked) }}
      right={{ label: queued ? "移出队列" : "加入队列", onClick: () => queue(!queued) }}>
      <div className="playlist-heading">
        <div className="cover art-0"><i /><b /></div>
        <div className="track"><strong>Afterglow</strong><small>Mira Lane</small></div>
      </div>
    </SwipeActions>
    <p className="quality" role="status">{liked ? "已收藏" : "未收藏"} · {queued ? "在队列中" : "未入队"}</p>
  </div>;
}

function Studio() {
  const [value, set] = useState(42);
  const [section, select] = useState(0);
  const library = ["我的收藏", "最近播放", "本地音乐"];
  const tracks = [
    ["Afterglow", "Blue Hour", "Soft Focus"],
    ["Night Drive", "Afterglow", "Echo"],
    ["Blue Hour", "Echo", "Night Drive"],
  ];
  return <div className="split-demo">
    <SplitPane label="资料库宽度" value={value} onChange={set}
      first={<div><strong>资料库</strong>
        <FlowSelector vertical label="资料库" items={library} value={section} onChange={select} /></div>}
      second={<div><strong>{library[section]}</strong>{tracks[section].map((song, i) =>
        <p key={song}><span className={`cover art-${i + 1}`} /><span>{song}</span></p>)}</div>} />
    <div className="split-status">
      <span>{value ? `左栏 ${value}% · 右栏 ${100 - value}%` : "左栏已折叠"}</span>
      <FlowButton size="small" variant="ghost" onClick={() => set(value ? 0 : 50)}>{value ? "折叠左栏" : "展开左栏"}</FlowButton>
    </div>
  </div>;
}

function MiniPlayer() {
  return <div style={{ position: "relative", height: 316, width: "100%" }}>
    <FloatingPanel resizable title="迷你播放器">
      <div className="playlist-heading">
        <div className="cover art-2"><i /><b /></div>
        <div className="track"><strong>Soft Focus</strong><small>June Park</small></div>
      </div>
    </FloatingPanel>
  </div>;
}

function Playlists() {
  const [collapsed, fold] = useState<string[]>([]);
  const [items, set] = useState<TreeItem[]>([
    { id: "a", label: "通勤", children: [{ id: "1", label: "Afterglow" }, { id: "2", label: "Blue Hour" }] },
    { id: "b", label: "夜晚", children: [{ id: "3", label: "Night Drive" }] },
    { id: "4", label: "Soft Focus" },
  ]);
  return <div className="demo-card tree-demo"><SortableTree magnetic items={items} onChange={set}
    collapse={{ ids: collapsed, onChange: fold }} /></div>;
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
    detail: "展开和收起「通勤」，观察连线和相邻分组如何移动。拖一首歌停在折叠组上，可临时展开。",
    hint: "向右移入上组 · 向左移出 · 方向键调整 · Esc 取消并还原折叠状态",
    code: `const [items, set] = useState<import("@flowkit-ui/react").TreeItem[]>([
    { id: "a", label: "通勤", children: [{ id: "1", label: "Afterglow" }, { id: "2", label: "Blue Hour" }] },
    { id: "b", label: "夜晚", children: [{ id: "3", label: "Night Drive" }] },
    { id: "4", label: "Soft Focus" }
  ]);
  const [ids, fold] = useState<string[]>([]);
  return <SortableTree magnetic items={items} onChange={set} collapse={{ ids, onChange: fold }} />;`,
  },
  {
    id: "panel", name: "磁吸浮动面板", api: "FloatingPanel", icon: Move, example: MiniPlayer,
    detail: "拖动迷你播放器，松手后沿移动方向吸附到左右边缘。",
    hint: "拖标题停靠 · 横拖底柄调宽 · 右上角收起 · Esc 取消拖动",
    code: `return <div style={{position: "relative", height: 320}}>
    <FloatingPanel resizable title="迷你播放器">Soft Focus · June Park</FloatingPanel>
  </div>;`,
  },
  {
    id: "split", name: "分栏", api: "SplitPane", icon: Columns2, example: Studio,
    detail: "拖动中间的把手，靠近中线感受吸附。看到「等分」或「松手折叠」后松开。",
    hint: "← → 微调 · Enter 折叠或展开 · Esc 放弃拖动",
    code: `const [value, set] = useState(42);
  const [section, select] = useState(0);
  const library = ["我的收藏", "最近播放", "本地音乐"];
  return <>
    <SplitPane label="资料库宽度" value={value} onChange={set}
      first={<FlowSelector vertical label="资料库" items={library} value={section} onChange={select} />}
      second={<p>{library[section]}</p>} />
    <FlowButton size="small" variant="ghost" onClick={() => set(value ? 0 : 50)}>{value ? "折叠左栏" : "展开左栏"}</FlowButton>
  </>;`,
  },
  {
    id: "actions", name: "滑动操作", api: "SwipeActions", icon: ArrowLeftRight, example: TrackActions,
    detail: "慢拉到按钮完全露出，再往外拉一点感受阻力。试试短促快甩，回弹途中可以重新抓住。",
    hint: "右滑收藏 · 左滑入队 · 点按才执行 · ← → 展开，Tab 进入操作",
    code: `const [liked, like] = useState(false);
  const [queued, queue] = useState(false);
  return <SwipeActions elastic label="Afterglow 操作"
    left={{ label: liked ? "取消收藏" : "收藏", onClick: () => like(!liked) }}
    right={{ label: queued ? "移出队列" : "加入队列", onClick: () => queue(!queued) }}>
    Afterglow · {liked ? "已收藏" : "未收藏"} · {queued ? "在队列中" : "未入队"}
  </SwipeActions>;`,
  },
  {
    id: "pages", name: "共享元素转场", api: "FlowPages", icon: Layers, example: AlbumPages,
    detail: "从专辑列表进入详情，封面在两个页面间连续移动。",
    hint: "点按专辑标题进入 · Esc 或返回键回到原位置",
    code: `const [open, set] = useState(false);
  return <FlowPages title="Night Drive" open={open} onChange={set}
    artwork={<span style={{background: "teal"}} />} summary={<p>专辑列表</p>}>
    <p>Sol Atlas · 4 首曲目</p>
  </FlowPages>;`,
  },
];
