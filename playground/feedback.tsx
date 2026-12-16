import { useEffect, useRef, useState } from "react";
import { Shapes, Loader } from "lucide-react";
import { FlowIconMorph, FlowSkeleton } from "../packages";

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
        error={status === "failed" ? "加载失败，请重试" : undefined}>
        <div className="playlist-heading">
          <div className="cover art-1"><i /><b /></div>
          <div className="track"><strong>Blue Hour</strong><small>Theo Vale</small></div>
        </div>
        <small>为你推荐 · 夜间旋律</small>
      </FlowSkeleton>
    </div>
    <div className="presets">
      <button onClick={() => load(60)}>快 · 60ms</button>
      <button onClick={() => load(1100)}>慢 · 1.1s</button>
      <button onClick={() => load(250, true)}>失败</button>
    </div>
  </div>;
}

function Icons() {
  const [on, set] = useState([false, false, false]);
  return <div className="demo-card">
    <h3>播放器图标</h3>
    <div className="icon-demo">
      {(["menu", "play", "add"] as const).map((kind, i) =>
        <button key={kind} aria-pressed={on[i]}
          onClick={() => set(old => old.map((v, index) => index === i ? !v : v))}>
          <FlowIconMorph kind={kind} active={on[i]} size={32} />
          {on[i] ? ["关闭", "暂停", "已添加"][i] : ["菜单", "播放", "添加"][i]}
        </button>)}
    </div>
  </div>;
}

export const feedback = [
  {
    id: "icon", name: "图标变形", api: "FlowIconMorph", icon: Shapes, example: Icons,
    detail: "同一条路径在两种形态之间连续变化，按钮状态立即更新。",
    hint: "连续点按菜单、播放或添加，试试途中反向",
    code: `const [playing, set] = useState(false);
  return <button aria-label={playing ? "暂停" : "播放"} onClick={() => set(!playing)}>
    <FlowIconMorph kind="play" active={playing} />
  </button>;`,
  },
  {
    id: "skeleton", name: "智能骨架屏", api: "FlowSkeleton", icon: Loader, example: Loading,
    detail: "超过 120ms 才显示占位，出现后至少保留 380ms，失败立即提示。",
    hint: "分别模拟快、慢和失败响应 · 可以中途重试",
    code: `const [loading, set] = useState(false);
  return <>
    <button onClick={() => set(!loading)}>切换加载</button>
    <FlowSkeleton loading={loading}>Blue Hour · Theo Vale</FlowSkeleton>
  </>;`,
  },
];
