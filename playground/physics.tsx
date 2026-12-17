import { useEffect, useState } from "react";
import { Disc3, Heart, Download, Check, AudioLines, Radio, Headphones, Sliders, PanelsTopLeft } from "lucide-react";
import { FlowButton, FlowGallery, FlowIsland, FlowIconMorph, FlowSelector, FlowDock } from "../packages";

const records = [
  { id: "sun", title: "Afterglow", artist: "Mira Lane", mood: "Sunset pop", colors: ["#7d3480", "#ff866a", "#ffda93", "#411d56"] },
  { id: "sea", title: "Blue Hour", artist: "Theo Vale", mood: "Ambient", colors: ["#14205e", "#617dfc", "#afe7ff", "#112665"] },
  { id: "mint", title: "Soft Focus", artist: "June Park", mood: "Dream pop", colors: ["#155c61", "#65c9ac", "#fff1b7", "#144247"] },
  { id: "violet", title: "Night Drive", artist: "Sol Atlas", mood: "Synthwave", colors: ["#201442", "#ac65e2", "#ffc2bc", "#28174e"] },
];

function Landscape({ record }: { record: typeof records[number] }) {
  const [sky, horizon, sun, rock] = record.colors;
  const index = records.indexOf(record);
  return <div className="landscape" style={{ background: `linear-gradient(${sky}, ${horizon} 72%, ${sun})` }}>
    <svg viewBox="0 0 360 180" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <circle cx={154 + index * 18} cy={72 + index * 7} r={43 - index * 4} fill={sun} />
      {Array.from({ length: 6 }, (_, i) => <path key={i} fill={rock} opacity={.24 + .14 * i}
        d={`M0 ${65 + i * 15} Q${95 + index * 30} ${175 + i * 4} 230 ${86 + i * 17} T400 ${90 + i * 11} V190 H0Z`} />)}
    </svg>
    <small>FK / 0{index + 1}</small>
  </div>;
}

function Gallery() {
  const [value, set] = useState<string | null>(null);
  const [saved, save] = useState<string[]>([]);
  return <div className="record-demo">
    <FlowGallery items={records} value={value} onChange={set}
      artwork={record => <Landscape record={record} />}
      detail={record => {
        const liked = saved.includes(record.id);
        return <>
          <small>{record.artist} · {record.mood}</small>
          <FlowButton variant="secondary" aria-pressed={liked} onClick={() => save(liked
            ? saved.filter(id => id !== record.id) : [...saved, record.id])}>
            <Heart size={17} fill={liked ? "currentColor" : "none"} />{liked ? "已收藏" : "收藏专辑"}
          </FlowButton>
        </>;
      }} />
  </div>;
}

function Island() {
  const [open, expand] = useState(false);
  const [mode, select] = useState(0);
  const [playing, play] = useState(true);
  const [progress, setProgress] = useState(0);
  const [paused, pause] = useState(false);
  const complete = progress === 100;
  useEffect(() => {
    if (paused || complete || mode !== 1) return;
    const timer = setInterval(() => setProgress(n => Math.min(100, n + 1)), 120);
    return () => clearInterval(timer);
  }, [paused, complete, mode]);
  const title = ["Blue Hour", complete ? "下载完成" : paused ? "已暂停" : "正在下载", "已收藏"][mode];
  const Icon = [AudioLines, complete ? Check : Download, Heart][mode];
  return <div className="island-demo">
    <div className="island-space">
      <FlowIsland open={open} onChange={expand} title={title} icon={<Icon size={18} />}
        status={[playing ? "播放中" : "暂停", `${progress}%`, "1 首"][mode]}>
        <div className="island-line">
          <div><Landscape record={records[mode === 0 ? 1 : 0]} /></div>
          <span>{mode === 0 ? "Theo Vale" : "Afterglow"}<small>{["Ambient", "离线专辑", "我的收藏"][mode]}</small></span>
          {mode === 0 ? <FlowButton size="small" variant="secondary" aria-label={playing ? "暂停播放" : "继续播放"} onClick={() => play(!playing)}>
            <FlowIconMorph kind="play" active={playing} size={18} />
          </FlowButton> : mode === 1 ? <FlowButton size="small" variant="secondary" onClick={() => {
            if (complete) setProgress(0);
            else pause(!paused);
          }}>{complete ? "重试" : paused ? "继续" : "暂停"}</FlowButton>
            : <FlowButton size="small" variant="secondary" onClick={() => expand(false)}>收起</FlowButton>}
        </div>
        {mode === 1 && <progress aria-label="模拟下载" value={progress} max={100} />}
      </FlowIsland>
    </div>
    <FlowSelector indicator="stretch" label="模拟状态" items={["播放", "下载", "收藏"]} value={mode} onChange={select} />
    <small>模拟状态 · 切换场景时下载计时暂停</small>
  </div>;
}

const tools = [
  { id: "music", label: "音乐", icon: <Headphones />, note: "Blue Hour · Theo Vale" },
  { id: "radio", label: "电台", icon: <Radio />, note: "FM 94.6 · Night Drive" },
  { id: "album", label: "唱片", icon: <Disc3 />, note: "Afterglow · Mira Lane" },
  { id: "mix", label: "混音", icon: <Sliders />, note: "Stereo · 96 kHz" },
  { id: "likes", label: "收藏", icon: <Heart />, note: "Soft Focus · June Park" },
];
function StudioDock() {
  const [value, set] = useState("album");
  const tool = tools.find(item => item.id === value)!;
  return <div className="dock-demo">
    <div className="dock-readout" aria-live="polite">
      <span>{tool.icon}</span><strong>{tool.label}</strong><small>{tool.note}</small>
    </div>
    <FlowDock label="工作室工具" items={tools} value={value} onChange={set} />
  </div>;
}

export const physics = [
  {
    id: "dock", name: "磁吸 Dock", api: "FlowDock", icon: PanelsTopLeft, example: StudioDock,
    detail: "横向扫过工具栏，图标依距离抬起并向两侧让位。点击才切换工具。",
    hint: "从左到右慢慢扫过 · 试试停在两个图标之间 · 方向键 + 回车",
    code: `const [value, set] = useState("a");
  return <FlowDock label="工具" value={value} onChange={set} items={[
    {id:"a", label:"音乐", icon:"♫"}, {id:"b", label:"唱片", icon:"◎"},
    {id:"c", label:"收藏", icon:"♡"}, {id:"d", label:"设置", icon:"⚙"}
  ]} />;`,
  },
  {
    id: "island", name: "灵动岛", api: "FlowIsland", icon: Radio, example: Island,
    detail: "同一颗胶囊在播放、下载和收藏之间变形。点开它，操作当前任务。",
    hint: "点胶囊展开 · 切到下载后暂停、继续 · Esc 收起",
    code: `const [open, set] = useState(false);
  const [paused, pause] = useState(false);
  return <FlowIsland title="Blue Hour" icon="♫" status={paused ? "暂停" : "播放中"}
    open={open} onChange={set}>
    <FlowButton size="small" variant="secondary" onClick={() => pause(!paused)}>{paused ? "继续" : "暂停"}</FlowButton>
  </FlowIsland>;`,
  },
  {
    id: "gallery", name: "共享元素唱片架", api: "FlowGallery", icon: Disc3, example: Gallery,
    detail: "点开一张唱片，封面与标题一起长成详情页。再点封面，回到原来的格子。",
    hint: "分别从四个角展开 · 途中点封面反向 · Esc 返回",
    code: `const [value, set] = useState<string | null>(null);
  const items = [{id:"a", title:"Afterglow"}, {id:"b", title:"Blue Hour"},
    {id:"c", title:"Soft Focus"}, {id:"d", title:"Night Drive"}];
  return <FlowGallery items={items} value={value} onChange={set}
    artwork={item => <div style={{height:"100%", background:item.id < "c" ? "coral" : "teal"}} />}
    detail={item => <p>{item.title} · 精选专辑</p>} />;`,
  },
];
