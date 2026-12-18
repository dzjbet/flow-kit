import { useState } from "react";
import { FlowButton, FlowNumber, FlowTimeline } from "../packages";

function Readout() {
  const [value, set] = useState(1);
  return <div className="workspace-demo">
    <strong><FlowNumber value={value} suffix=" 次" style={{ fontSize: "calc(2.5 * var(--fk-control-font, 14px))" }} /></strong>
    <FlowButton onClick={() => set(value === 1 ? 10 : 1)}>切换次数</FlowButton>
  </div>;
}

function Timeline() {
  const [cursor, seek] = useState(30);
  const [range, set] = useState<[number, number]>([20, 80]);
  return <FlowTimeline duration={120} cursor={cursor} onSeek={seek} range={range} onChange={set} />;
}
import { AudioLines, CodeXml, PanelsTopLeft, SlidersHorizontal, Timer } from "lucide-react";
import { FlowCommand, FlowNumberField, FlowPopover, FlowRangeSlider, FlowSelector, FlowTabs } from "../packages";

function Tempo() {
  const [value, set] = useState(1);
  return <div className="workspace-demo">
    <strong>播放速度 · {value}×</strong>
    <FlowNumberField label="倍速" min={.5} max={2} step={.05} value={value} onChange={set} wheel />
    <small>0.5× – 2× · 每步 0.05×</small>
  </div>;
}

function Loop() {
  const [value, set] = useState<[number, number]>([20, 80]);
  return <div className="workspace-demo">
    <FlowRangeSlider label="循环区间（秒）" value={value} onChange={set} max={120} />
    <small>已选 {value[1] - value[0]} 秒 · 全曲 2:00</small>
  </div>;
}

const tracks = [
  { id: "a", label: "收藏", song: "Afterglow · Mira Lane" },
  { id: "b", label: "最近", song: "Blue Hour · Theo Vale" },
  { id: "c", label: "电台", song: "Soft Focus · June Park" },
  { id: "d", label: "下载", song: "Night Drive · Sol Atlas" },
];
function Workspace() {
  const [items, set] = useState(tracks);
  const [value, select] = useState("a");
  function close(id: string) {
    const i = items.findIndex(item => item.id === id);
    if (id === value) select((items[i + 1] ?? items[i - 1]).id);
    set(items.filter(item => item.id !== id));
  }
  return <div className="workspace-demo">
    <FlowTabs label="音乐工作区" items={items} value={value} onChange={select}
      onReorder={set} onClose={items.length > 1 ? close : undefined}>
      <p>{items.find(item => item.id === value)?.song}</p>
    </FlowTabs>
    <small>已打开 {items.length} 个页签 · 重置示例可恢复</small>
  </div>;
}

const commands = [
  { id: "play", label: "播放当前歌曲", keywords: "play" },
  { id: "offline", label: "下载歌曲（不可用）", disabled: true },
  { id: "mode", label: "切换播放模式", keywords: "mode", children: [
    { id: "repeat", label: "单曲循环" }, { id: "shuffle", label: "随机播放" },
  ] },
  { id: "favorite", label: "加入收藏" },
];
function Palette({ visible }: { visible: boolean }) {
  const [open, set] = useState(false);
  const [last, select] = useState("");
  return <div className="workspace-demo">
    <FlowCommand label="音乐命令" trigger="查找命令　⌘ / Ctrl K" shortcut={visible} open={open} onChange={set}
      items={commands} onSelect={select} />
    <small role="status">{last ? `模拟执行：${commands.flatMap(c => c.children ?? [c]).find(c => c.id === last)?.label}` : "搜索歌曲操作，或进入播放模式"}</small>
  </div>;
}

function Options() {
  const [open, set] = useState(false);
  const [minutes, change] = useState(30);
  const times = [15, 30, 60];
  return <FlowPopover label="定时设置" trigger={`定时关闭 · ${minutes} 分钟`} open={open} onChange={set}>
    <div className="timer-options">
      <strong>定时关闭</strong>
      <small>模拟播放将在 {minutes} 分钟后停止</small>
      <FlowSelector vertical label="关闭时间" value={times.indexOf(minutes)}
        items={times.map(n => `${n} 分钟${n === minutes ? "　✓" : ""}`)}
        onChange={i => { change(times[i]); set(false); }} />
    </div>
  </FlowPopover>;
}

export const workspace = [
  {
    id: "readout", name: "数字展示", api: "FlowNumber", icon: AudioLines, example: Readout,
    detail: "模拟播放次数从 1 增至 10，再次点击回到 1。首屏直接显示原值，连续点击时从当前位置转向。",
    hint: "Enter 或空格切换 · 进阶组合对照滚轮、递增和即时读数",
    code: `const [value, set] = useState(1);
  return <div style={{ display: "grid", gap: 20 }}>
    <strong><FlowNumber value={value} suffix=" 次" style={{ fontSize: "calc(2.5 * var(--fk-control-font, 14px))" }} /></strong>
    <FlowButton onClick={() => set(value === 1 ? 10 : 1)}>切换次数</FlowButton>
  </div>;`,
  },
  {
    id: "timeline", name: "时间轴", api: "FlowTimeline", icon: Timer, example: Timeline,
    detail: "围绕游标放大时间轴，横向滚动浏览全曲。", hint: "上轨定位 · 下轨移动选段或调整端点",
    code: `const [cursor, seek] = useState(30);
  const [range, set] = useState<[number, number]>([20, 80]);
  return <FlowTimeline duration={120} cursor={cursor} onSeek={seek} range={range} onChange={set} />;`,
  },
  {
    id: "number", name: "数字输入", api: "FlowNumberField", icon: AudioLines, example: Tempo,
    detail: "横拖倍速标签预览，松手后更新播放速度。直接输入时，超出范围或不符合步长的值会还原。",
    hint: "输入后按 Enter · Esc 取消 · 聚焦后滚轮或 ↑ ↓ 微调",
    code: `const [value, set] = useState(1);
  return <FlowNumberField label="倍速" min={0.5} max={2} step={0.05} wheel value={value} onChange={set} />;`,
  },
  {
    id: "range", name: "双端滑块", api: "FlowRangeSlider", icon: SlidersHorizontal, example: Loop,
    detail: "分别拖动两个端点，或抓住中间色带平移整个区间。松手后才更新选中时长。",
    hint: "Tab 切换端点 · 方向键微调 · Esc 取消拖动",
    code: `const [value, set] = useState<[number, number]>([20, 80]);
  return <FlowRangeSlider label="循环区间（秒）" max={120} value={value} onChange={set} />;`,
  },
  {
    id: "workspace", name: "可拖动页签", api: "FlowTabs", icon: PanelsTopLeft, example: Workspace,
    detail: "拖动页签左侧的手柄让相邻页签让位。切换顺序后仍显示同一首歌，关闭当前页签时优先选择右侧。",
    hint: "← → 切换 · Alt + ← → 排序 · Delete 关闭 · Esc 取消拖动",
    code: `const [items, set] = useState([{id:"a", label:"收藏"}, {id:"b", label:"最近"}, {id:"c", label:"电台"}]);
  const [value, select] = useState("a");
  return <FlowTabs label="音乐工作区" items={items} value={value} onChange={select} onReorder={set}
    onClose={items.length > 1 ? id => {
      const i = items.findIndex(t => t.id === id);
      if (id === value) select((items[i + 1] ?? items[i - 1]).id);
      set(items.filter(t => t.id !== id));
    } : undefined}>{items.find(t => t.id === value)?.label}</FlowTabs>;`,
  },
  {
    id: "command", name: "命令面板", api: "FlowCommand", icon: CodeXml, example: Palette,
    detail: "用快捷键唤起，搜索 mode 或播放，进入二级菜单。方向键自动跳过不可用操作。",
    hint: "⌘ / Ctrl + K 打开 · ↑ ↓ 选择 · Enter 执行 · Esc 逐层返回",
    code: `const [open, set] = useState(false);
  const [last, select] = useState("");
  return <><FlowCommand label="音乐命令" trigger="查找命令" shortcut open={open} onChange={set}
    items={${JSON.stringify(commands, null, 2)}} onSelect={select} />{last}</>;`,
  },
  {
    id: "popover", name: "气泡面板", api: "FlowPopover", icon: Timer, example: Options,
    detail: "在按钮旁查看说明、调整设置，不用离开当前页面。这里用它设置播放定时，右上角的动效调节也用同一个面板。",
    hint: "悬停预览 · 点击确认定时 · 点外部或按 Esc 取消",
    code: `const [open, set] = useState(false);
  const [minutes, change] = useState(30);
  const times = [15, 30, 60];
  return <FlowPopover label="定时设置" trigger={"定时关闭 · " + minutes + " 分钟"} open={open} onChange={set}>
    <strong>定时关闭</strong>
    <p>模拟播放将在 {minutes} 分钟后停止</p>
    <FlowSelector vertical label="关闭时间" value={times.indexOf(minutes)}
      items={times.map(n => n + " 分钟" + (n === minutes ? "　✓" : ""))}
      onChange={i => { change(times[i]); set(false); }} />
  </FlowPopover>;`,
  },
];
