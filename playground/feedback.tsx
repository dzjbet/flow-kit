import { useState } from "react";
import { Shapes } from "lucide-react";
import { FlowIconMorph } from "../packages";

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
];
