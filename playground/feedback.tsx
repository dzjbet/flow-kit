import { useEffect, useRef, useState } from "react";
import { Shapes, Loader, LayoutDashboard } from "lucide-react";
import { FlowButton, FlowIconMorph, FlowSkeleton, FlowDashboard, type Widget } from "../packages";

const widgets: Widget[] = [
  { id: "plays", title: "播放", wide: true },
  { id: "likes", title: "收藏" },
  { id: "time", title: "时长" },
];
const totals: Record<string, string> = { plays: "1,284 次", likes: "86 首", time: "42 小时" };
const storage = "flowkit.dashboard";
function savedLayout(): Widget[] {
  try {
    const rows: Widget[] = JSON.parse(localStorage.getItem(storage) || "[]");
    if (Array.isArray(rows) && rows.length === widgets.length &&
        widgets.every(w => rows.some(row => row.id === w.id))) {
      return rows.map(row => ({ ...widgets.find(w => w.id === row.id)!, wide: row.wide === true }));
    }
  } catch { /* invalid or unavailable */ }
  return widgets;
}
function Dashboard() {
  const [layout, set] = useState(savedLayout);
  const [draft, edit] = useState<Widget[] | null>(null);
  const [error, report] = useState(false);
  return <div className="board-demo">
    <div className="board-tools">
      <strong>本周收听</strong>
      {draft ? <>
        <FlowButton size="small" variant="ghost" onClick={() => edit(widgets)}>还原</FlowButton>
        <FlowButton size="small" variant="ghost" onClick={() => { edit(null); report(false); }}>取消</FlowButton>
        <FlowButton size="small" onClick={() => {
          try {
            localStorage.setItem(storage, JSON.stringify(draft));
            set(draft);
            edit(null);
            report(false);
          } catch { report(true); }
        }}>保存</FlowButton>
      </> : <FlowButton size="small" variant="secondary" onClick={() => edit(layout)}>编辑布局</FlowButton>}
    </div>
    {error && <p role="alert">保存失败，草稿已保留</p>}
    <FlowDashboard items={draft ?? layout} editing={!!draft} onChange={edit}
      render={item => <strong>{totals[item.id]}</strong>} />
  </div>;
}

function Loading() {
  const [status, set] = useState<"ready" | "waiting" | "failed">("ready");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  function load(ms: number, fail = false) {
    clearTimeout(timer.current);
    set("waiting");
    timer.current = setTimeout(() => set(fail ? "failed" : "ready"), ms);
  }
  return <div className="demo-card">
    <h3>模拟加载 · 推荐专辑</h3>
    <div style={{ minHeight: 108 }}>
      <FlowSkeleton retain loading={status === "waiting"}
        placeholder={<div className="album-placeholder"><i /><i /><i /><i /></div>}
        error={status === "failed" ? "加载失败，请重试" : undefined}>
        <div className="playlist-heading">
          <div className="cover art-1"><i /><b /></div>
          <div className="track"><strong>Blue Hour</strong><small>Theo Vale</small></div>
        </div>
        <small>为你推荐 · 夜间旋律</small>
      </FlowSkeleton>
    </div>
    <div className="presets">
      <FlowButton size="small" variant="secondary" onClick={() => load(60)}>快 · 60ms</FlowButton>
      <FlowButton size="small" variant="secondary" onClick={() => load(1100)}>慢 · 1.1s</FlowButton>
      <FlowButton size="small" variant="secondary" onClick={() => load(250, true)}>失败</FlowButton>
    </div>
  </div>;
}

function Icons() {
  const [on, set] = useState([false, false, false]);
  return <div className="demo-card">
    <h3>播放器图标</h3>
    <div className="icon-demo">
      {(["menu", "play", "add"] as const).map((kind, i) =>
        <FlowButton variant="secondary" key={kind} aria-pressed={on[i]}
          onClick={() => set(old => old.map((v, index) => index === i ? !v : v))}>
          <FlowIconMorph kind={kind} active={on[i]} size={32} />
          {on[i] ? ["关闭", "暂停", "已添加"][i] : ["菜单", "播放", "添加"][i]}
        </FlowButton>)}
    </div>
  </div>;
}

export const feedback = [
  {
    id: "icon", name: "图标变形", api: "FlowIconMorph", icon: Shapes, example: Icons,
    detail: "同一条路径在两种形态之间连续变化，按钮状态立即更新。",
    hint: "连续点按菜单、播放或添加，试试途中反向",
    code: `const [playing, set] = useState(false);
  return <FlowButton variant="secondary" aria-label={playing ? "暂停" : "播放"} onClick={() => set(!playing)}>
    <FlowIconMorph kind="play" active={playing} />
  </FlowButton>;`,
  },
  {
    id: "skeleton", name: "骨架屏", api: "FlowSkeleton", icon: Loader, example: Loading,
    detail: "超过 120ms 才显示占位，出现后至少保留 380ms，失败立即提示。",
    hint: "分别模拟快、慢和失败响应 · 可以中途重试",
    code: `const [loading, set] = useState(false);
  return <>
    <FlowButton size="small" variant="secondary" onClick={() => set(!loading)}>切换加载</FlowButton>
    <FlowSkeleton retain loading={loading}>Blue Hour · Theo Vale</FlowSkeleton>
  </>;`,
  },
  {
    id: "dashboard", name: "可编辑仪表盘", api: "FlowDashboard", icon: LayoutDashboard,
    example: Dashboard, detail: "拖动卡片标题调整顺序，切换单列与双列。保存后本机记住布局。",
    hint: "编辑布局 → 拖动或按方向键 → ↔ 调宽 → 保存或取消",
    code: `const [items, set] = useState([
    {id:"a", title:"收藏", total:86}, {id:"b", title:"播放", total:1284}
  ]);
  return <FlowDashboard items={items} editing onChange={set}
    render={item => <strong>{item.total}</strong>} />;`,
  },
];
