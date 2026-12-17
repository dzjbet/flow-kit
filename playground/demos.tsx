import { useEffect, useRef, useState } from "react";
import { Reminders } from "./checkbox";
import checkboxSource from "./checkbox.tsx?raw";
import {
  ArrowDownUp,
  AudioLines,
  Bell,
  Calendar,
  Clock,
  Palette,
  Check,
  Cloud,
  Disc3,
  FolderHeart,
  GalleryVerticalEnd,
  Headphones,
  ListMusic,
  Mic2,
  MousePointerClick,
  PanelLeft,
  PanelsTopLeft,
  Plus,
  Radio,
  ToggleRight,
  Timer,
  Volume2,
  PanelBottom,
  MessageSquare,
  Maximize2,
  ChevronDown,
} from "lucide-react";
import {
  FlowButton,
  FlowDatePicker,
  FlowTimePicker,
  FlowColorPicker,
  FlowInput,
  FlowTooltip,
  FlowTooltipGroup,
  FlowContextMenu,
  FlowDisclosure,
  FlowSelector,
  FlowSwitch,
  SortableList,
  type IndicatorStyle,
  WheelPicker,
  FlowSlider,
  BottomSheet,
  ToastStack,
  type FlowToast,
  FlowDialog,
  FlowSelect,
} from "../packages";

function CoverColor() {
  const [value, set] = useState("#6850ED");
  return <FlowColorPicker label="封面颜色" value={value} onChange={set} />;
}

function ReleaseTime() {
  const [value, set] = useState("19:30");
  const [alarm, setAlarm] = useState("08:00:00");
  return <div style={{ display: "grid", gap: 16 }}>
    <FlowTimePicker label="首播时间" value={value} onChange={set} />
    <FlowTimePicker label="提醒时间" precision="second" loop value={alarm} onChange={setAlarm} />
  </div>;
}

function ReleaseDate() {
  const [value, set] = useState("2028-01-31");
  return <FlowDatePicker label="发行日期" value={value} onChange={set} min="2028-01-15" max="2028-12-31" />;
}

const songs = [
  ["Afterglow", "Mira Lane", "03:42"],
  ["Blue Hour", "Theo Vale", "04:18"],
  ["Soft Focus", "June Park", "02:56"],
  ["Night Drive", "Sol Atlas", "03:24"],
];

const encore = [
  ["Daybreak", "Theo Vale", "03:12"], ["Tides", "June Park", "04:38"],
  ["Satellite", "Sol Atlas", "02:54"], ["Echo", "Mira Lane", "03:51"],
  ["Drift", "June Park", "03:30"], ["Slow Light", "Theo Vale", "03:05"],
  ["Dusk", "Sol Atlas", "04:22"], ["Moonrise", "Mira Lane", "02:44"],
];
function Playlist({ enhanced }: { enhanced: boolean }) {
  const [items, setItems] = useState(songs);
  return (
    <div className="playlist">
      <div className="playlist-heading">
        <ListMusic size={18} /> 播放队列 <span>{items.length} 首曲目</span>
        <FlowButton variant="ghost" size="small" onClick={() => setItems(items.length === songs.length ? [...items, ...encore]
          : items.filter(song => songs.includes(song)))}>{items.length === songs.length ? "试试长列表" : "收起长列表"}</FlowButton>
      </div>
      <SortableList
        magnetic={enhanced}
        visibleRows={4}
        items={items}
        itemKey={(s) => s[0]}
        label={(s) => s[0]}
        onChange={setItems}
        pitch={82}
        renderItem={(song) => (
          <>
            <div
              className={`cover art-${(songs.includes(song) ? songs : encore).indexOf(song) % 4}`}
              aria-hidden="true"
            >
              <i />
              <b />
            </div>
            <div className="track">
              <strong>{song[0]}</strong>
              <small>{song[1]}</small>
            </div>
            <time>{song[2]}</time>
          </>
        )}
      />
    </div>
  );
}

function Navigation({ indicator }: { indicator: IndicatorStyle }) {
  const [value, set] = useState(0);
  return (
    <div className="demo-card nav-example">
      <h3>音乐资料库</h3>
      <FlowSelector
        vertical
        indicator={indicator}
        label="音乐资料库"
        value={value}
        onChange={set}
        items={[
          <>
            <Headphones />
            最近播放
          </>,
          <>
            <FolderHeart />
            我的收藏
          </>,
          <>
            <Disc3 />
            专辑
          </>,
          <>
            <Mic2 />
            艺人
          </>,
          <>
            <Radio />
            电台
          </>,
        ]}
      />
    </div>
  );
}

const details = [
  [
    "离线收听",
    "下载后的音乐可以在没有网络时播放。开启自动下载后，新的收藏也会保留在设备上。",
  ],
  [
    "无损音质",
    "保留录音中的微小细节。文件体积会增大，使用移动网络时建议切换到标准音质。",
  ],
  ["智能交叉淡化", "根据相邻两首歌的节拍调整过渡时间，让下一首歌自然地接上。"],
];
function Disclosure() {
  const [active, set] = useState(0);
  const [nested, expand] = useState(false);
  const [wifi, toggle] = useState(true);
  return (
    <div className="disclosures">
      {details.map(([title, body], i) => (
        <FlowDisclosure
          key={title}
          spatial
          open={active === i}
          title={title}
          onChange={(open) => set(open ? i : -1)}
        >
          {body}
          {i === 0 && <FlowDisclosure spatial title="自动下载" open={nested} onChange={expand}>
            <div className="offline-pref">仅 Wi-Fi
              <FlowSwitch label="仅 Wi-Fi" checked={wifi} onChange={toggle} />
            </div>
          </FlowDisclosure>}
        </FlowDisclosure>
      ))}
    </div>
  );
}
function Segments({ indicator }: { indicator: IndicatorStyle }) {
  const [value, set] = useState(1);
  return (
    <div className="demo-card">
      <h3>播放音质</h3>
      <FlowSelector
        label="播放音质"
        indicator={indicator}
        value={value}
        onChange={set}
        items={["标准", "高清", "无损"]}
      />
      <p className="quality">
        <AudioLines size={18} />
        {["128 kbps", "320 kbps", "24 bit · 96 kHz"][value]}
      </p>
    </div>
  );
}
function Switches({ variant }: { variant: number }) {
  const [values, set] = useState([true, false, true]);
  return (
    <div className="demo-card switches">
      <h3>播放偏好</h3>
      {["自动播放", "新歌提醒", "同步资料库"].map((label, i) => {
        const Icon = [Headphones, Bell, Cloud][i];
        return (
          <div key={label}>
            <Icon />
            {label}
            <FlowSwitch
              draggable={variant === 2 ? "elastic" : variant === 1}
              label={label}
              checked={values[i]}
              onChange={(v) => set(values.map((old, j) => (i === j ? v : old)))}
            />
          </div>
        );
      })}
    </div>
  );
}
function Press({ variant }: { variant: number }) {
  const [added, set] = useState(false);
  const [loading, busy] = useState(false);
  return (
    <div className="press-demo">
      <div className="cover art-2">
        <i />
        <b />
      </div>
      <strong>Soft Focus</strong>
      <small>June Park</small>
      <FlowButton magnetic={variant === 2 ? "tilt" : variant === 1} loading={loading} onClick={() => set(!added)}>
        {added ? (
          <>
            <Check size={18} />
            已收藏
          </>
        ) : (
          <>
            <Plus size={18} />
            加入收藏
          </>
        )}
      </FlowButton>
      <FlowButton size="small" variant="secondary" onClick={() => busy(!loading)}>
        {loading ? "结束等待" : "模拟等待"}
      </FlowButton>
    </div>
  );
}

function TimerWheel() {
  const [value, set] = useState(5);
  const [sound, toggle] = useState(false);
  const audio = useRef<AudioContext | null>(null);
  useEffect(() => () => { void audio.current?.close(); }, []);
  function tick() {
    const ctx = audio.current;
    if (!ctx || ctx.state !== "running") return;
    const tone = ctx.createOscillator();
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    tone.frequency.setValueAtTime(1260, now);
    tone.frequency.exponentialRampToValueAtTime(540, now + .022);
    gain.gain.setValueAtTime(.045, now);
    gain.gain.exponentialRampToValueAtTime(.0001, now + .028);
    tone.connect(gain).connect(ctx.destination);
    tone.start(now);
    tone.stop(now + .03);
  }
  const times = Array.from({ length: 24 }, (_, i) => `${(i + 1) * 5} 分钟`);
  return (
    <div className="demo-card wheel-demo">
      <h3>定时关闭
        {typeof AudioContext !== "undefined" && <FlowButton variant="ghost" size="small" aria-pressed={sound} onClick={() => {
          if (sound) {
            void audio.current?.close();
            audio.current = null;
          } else {
            audio.current = new AudioContext();
            void audio.current.resume();
          }
          toggle(!sound);
        }}>刻度音 · {sound ? "开" : "关"}</FlowButton>}
      </h3>
      <WheelPicker kinetic onTick={sound ? tick : undefined}
        items={times} label="定时关闭" value={value} onChange={set} />
      <p className="quality"><Timer />{times[value]}后停止播放</p>
    </div>
  );
}

function Volume({ variant }: { variant: number }) {
  const [value, set] = useState(65);
  return <div className="demo-card">
    <h3>耳机音量</h3>
    <FlowSlider value={value} onChange={set} label="耳机音量" snap={variant === 2 ? "progressive" : variant === 1} />
    <p className="quality"><Volume2 />{value ? `当前音量 ${value}%` : "已静音"}</p>
  </div>;
}

function QueueSheet({ enhanced }: { enhanced: boolean }) {
  const [snap, set] = useState<0 | 1 | 2>(0);
  const [pinned, pin] = useState(false);
  return <BottomSheet depth={enhanced} label="接下来播放" snap={snap} onChange={set} dismissible={!pinned}
      background={<div className="press-demo">
        <div className="cover art-0"><i /><b /></div>
        <strong>Afterglow</strong><small>Mira Lane</small>
        <FlowButton onClick={() => set(1)}><ListMusic />查看队列</FlowButton>
      </div>}
      footer={<>
        <FlowButton size="small" variant="secondary" aria-pressed={pinned}
          onClick={() => pin(!pinned)}>{pinned ? "解除锁定" : "锁定抽屉"}</FlowButton>
        <FlowButton size="small" onClick={() => { pin(false); set(0); }}>完成</FlowButton>
      </>}>
      <ol className="queue">
        {[...songs, ...encore].map(([title, artist, time], i) => <li key={title}>
          <div className={`cover art-${i % 4}`}><i /><b /></div>
          <div className="track"><strong>{title}</strong><small>{artist}</small></div>
          <time>{time}</time>
        </li>)}
      </ol>
    </BottomSheet>;
}

function Notifications({ variant }: { variant: number }) {
  const sequence = useRef(0);
  const [items, set] = useState<FlowToast[]>([{ id: "0", message: "正在播放 · Afterglow" }]);
  const [liked, like] = useState(false);
  function favorite() {
    const id = String(++sequence.current);
    like(true);
    set(old => [...old.slice(-2), { id, tone: "success", duration: 4500, message: "已收藏 Afterglow",
      action: { label: "撤销", onClick: () => {
        like(false);
        set(rows => rows.filter(row => row.id !== id));
      } } }]);
  }
  function add() {
    const id = ++sequence.current;
    const message = `正在播放 · ${songs[id % songs.length][0]}`;
    set((old) => [...old.slice(-2), { id: String(id), message }]);
  }
  return <div className="toast-demo">
    <div className="toast-tools">
      <FlowButton size="small" onClick={add}><Plus />模拟切歌</FlowButton>
      <FlowButton size="small" variant="secondary" onClick={favorite} disabled={liked}>
        {liked ? "已收藏" : "收藏"}
      </FlowButton>
      <FlowButton size="small" variant="secondary" onClick={() => set([])} disabled={!items.length}>
        清空
      </FlowButton>
    </div>
    <ToastStack compact={variant === 1} depth={variant === 2} items={items}
      onDismiss={(id) => set(old => old.filter(t => t.id !== id))} />
  </div>;
}

function AlbumDialog({ enhanced }: { enhanced: boolean }) {
  const [open, set] = useState(false);
  const [title, save] = useState("Blue Hour");
  const [draft, edit] = useState(title);
  const [confirm, ask] = useState(false);
  const dirty = draft !== title;
  function close() {
    edit(title);
    ask(false);
    set(false);
  }
  return <div className="demo-card album-demo">
    <div className="cover art-1"><i /><b /></div>
    <div className="track"><strong>{title}</strong><small>Theo Vale</small></div>
    <FlowDialog label="曲目信息" trigger="详情" fromTrigger={enhanced} open={open} onChange={set}
      dismissible={!dirty} footer={<>
        <FlowButton size="small" variant="secondary" onClick={() => dirty ? ask(true) : close()}>取消</FlowButton>
        <FlowButton size="small" disabled={!dirty || !draft.trim()}
          onClick={() => { save(draft); set(false); }}>保存修改</FlowButton>
      </>}>
      <div className="cover art-1"><i /><b /></div>
      <p className="quality"><AudioLines />04:18 · 24 bit / 96 kHz</p>
      <FlowInput label="曲目名称" value={draft} onChange={edit} maxLength={32}
        hint={dirty ? "已修改，请保存或取消" : "可直接编辑名称"} />
      <FlowDialog label="放弃修改？" open={confirm} onChange={ask} footer={<>
        <FlowButton variant="secondary" size="small" onClick={() => ask(false)}>继续编辑</FlowButton>
        <FlowButton variant="danger" size="small" onClick={close}>放弃修改</FlowButton>
      </>}>本次编辑的名称将被丢弃。</FlowDialog>
    </FlowDialog>
  </div>;
}

function OutputDevice() {
  const [value, set] = useState(1);
  return <div className="demo-card" style={{ marginBottom: 140 }}>
    <h3>播放设备</h3>
    <FlowSelect floating="reveal" label="播放设备" value={value} onChange={set}
      disabledIndices={[2]} items={["内置扬声器", "无线耳机", "AirPlay · 离线", "客厅音响", "书房音箱"]} />
  </div>;
}

function TrackMenu() {
  const [liked, like] = useState(false);
  const [queued, queue] = useState(false);
  return <div className="demo-card track-menu">
    <h3>曲目操作</h3>
    <FlowContextMenu label="Blue Hour 操作" items={[
      { id: "like", label: liked ? "取消收藏" : "收藏曲目", icon: <FolderHeart /> },
      { id: "offline", label: "下载 · 离线", disabled: true, icon: <Cloud /> },
      { id: "queue", label: queued ? "移出队列" : "下一首播放", danger: queued, icon: <ListMusic /> },
    ]} onSelect={id => id === "like" ? like(!liked) : queue(!queued)}>
      <span className="cover art-1"><i /><b /></span>
      <span className="track"><strong>Blue Hour</strong><small>Theo Vale</small></span>
      <span aria-hidden>•••</span>
    </FlowContextMenu>
    <p role="status">{liked ? "已收藏" : "未收藏"} · {queued ? "已加入队列" : "未加入队列"}</p>
  </div>;
}

function Tips() {
  const [on, set] = useState([false, false, false]);
  return <div className="demo-card">
    <h3>快捷工具</h3>
    <div className="tip-tools">
      <FlowTooltipGroup>
      {[Bell, Cloud, Radio].map((Icon, i) => {
        const name = ["新歌提醒", "云端同步", "电台模式"][i];
        return <FlowTooltip key={name}
          text={`${on[i] ? "关闭" : "开启"}${name}${i === 2 ? " · 连续播放相似歌曲" : ""}`}>
          <FlowButton variant="secondary" aria-label={name} aria-pressed={on[i]}
            onClick={() => set(old => old.map((v, j) => j === i ? !v : v))}><Icon /></FlowButton>
        </FlowTooltip>;
      })}
      </FlowTooltipGroup>
    </div>
  </div>;
}

export const demos = [
  {
    id: "checkbox", name: "复选框", api: "FlowCheckbox", icon: Check, example: Reminders,
    detail: "选择部分提醒时，全选框显示短横线。勾选所有可选项，短横线变为对勾。",
    hint: "点文字或方框切换 · Tab 聚焦 · 空格勾选 · 必选项不参与全选",
    component: checkboxSource.replace('"../packages"', '"@flowkit-ui/react"'),
    code: "return <Reminders />;",
  },
  {
    id: "sort",
    name: "拖拽排序",
    api: "SortableList",
    icon: ArrowDownUp,
    example: Playlist,
    compare: ["经典", "磁吸"],
    detail: "快拖后松手，比较磁吸落位与慢拖的差别。回弹中可重新抓取，长列表停在边缘自动滚动。",
    hint: "整行可拖 · 触屏长按或直接拖手柄 · 聚焦手柄按 ↑ ↓ 排序",
    code: (enhanced: boolean) => `const [items, set] = useState(["Afterglow", "Blue Hour", "Soft Focus", "Night Drive"]);
  return <SortableList${enhanced ? " magnetic" : ""} visibleRows={4} items={items} itemKey={s => s} label={s => s}
    renderItem={s => <strong>{s}</strong>} onChange={set} />;`,
  },
  {
    id: "nav",
    name: "选择器",
    api: "FlowSelector",
    icon: PanelLeft,
    example: Navigation,
    detail: "试试首尾跳转、半途反向。这里的手感也会同步到实验室目录。",
    hint: "快速切换首尾两项，观察滑块反向",
    code: (_: boolean, indicator: IndicatorStyle) => `const [value, set] = useState(0);
  return <FlowSelector vertical indicator="${indicator}" label="资料库" value={value} onChange={set}
    items={["最近播放", "我的收藏", "专辑", "艺人", "电台"]} />;`,
  },
  {
    id: "expand",
    name: "折叠面板",
    api: "FlowDisclosure",
    icon: GalleryVerticalEnd,
    example: Disclosure,
    detail: "按住标题感受下沉，松开让内容从标题下方铺开。快速切换面板，观察相邻内容让位。",
    hint: "试试展开途中反向 · 在子层按 Esc 逐级返回",
    code: `const [open, set] = useState(false);
  const [nested, expand] = useState(false);
  return <FlowDisclosure spatial title="离线收听" open={open} onChange={set}>
    <FlowDisclosure spatial title="自动下载" open={nested} onChange={expand}>
      仅使用 Wi-Fi。
    </FlowDisclosure>
  </FlowDisclosure>;`,
  },
  {
    id: "tabs",
    name: "分段选择",
    api: "FlowSelector",
    icon: PanelsTopLeft,
    example: Segments,
    detail: "沿用目录的导航手感。选项立即生效，横向滑块在途中也能转向。",
    hint: "反复选择不同音质，对比运动轨迹",
    code: (_: boolean, indicator: IndicatorStyle) => `const [value, set] = useState(1);
  return <FlowSelector indicator="${indicator}" label="音质" value={value} onChange={set}
    items={["标准", "高清", "无损"]} />;`,
  },
  {
    id: "switch",
    name: "开关",
    api: "FlowSwitch",
    icon: ToggleRight,
    example: Switches,
    compare: ["点按", "跟手拖动", "软糖"],
    detail: "按住圆点慢慢拖过中线，观察圆点拉伸和底色变化。松手才切换，也可以直接点按。",
    hint: "向左右拖动 · 反向拖回或按 Esc 取消 · 空格切换",
    code: (enhanced: boolean, _: IndicatorStyle, variant: number) => `const [checked, set] = useState(true);
  return <FlowSwitch${variant === 2 ? ' draggable="elastic"' : enhanced ? " draggable" : ""} name="autoplay" label="自动播放" checked={checked} onChange={set} />;`,
  },
  {
    id: "press",
    name: "按钮",
    api: "FlowButton",
    icon: MousePointerClick,
    example: Press,
    compare: ["经典", "磁性", "局部按压"],
    detail: "分别按住按钮的左上角和右下角，感受表面向落指处倾斜。松开回弹，拖出取消。",
    hint: "沿按钮四角移动 · 按住拖出取消 · 也可以按空格",
    code: (enhanced: boolean, _: IndicatorStyle, variant: number) => `const [added, set] = useState(false);
  const [loading, busy] = useState(false);
  return <>
    <FlowButton${variant === 2 ? ' magnetic="tilt"' : enhanced ? " magnetic" : ""} loading={loading} onClick={() => set(!added)}>
      {added ? "已收藏" : "加入收藏"}
    </FlowButton>
    <FlowButton variant="secondary" size="small" onClick={() => busy(!loading)}>
      {loading ? "结束等待" : "模拟等待"}
    </FlowButton>
  </>;`,
  },
  {
    id: "date", name: "日期选择器", api: "FlowDatePicker", icon: Calendar, example: ReleaseDate,
    detail: "选择发行日。翻月保留日期，遇到短月自动停在月末，已选日保留下划线。",
    hint: "方向键移动 · PageUp / PageDown 翻月 · Enter 选择 · Esc 取消",
    code: `const [value, set] = useState("2028-01-31");
  return <FlowDatePicker label="发行日期" value={value} onChange={set} min="2028-01-15" max="2028-12-31" />;`,
  },
  {
    id: "time", name: "时间选择器", api: "FlowTimePicker", icon: Clock, example: ReleaseTime,
    detail: "首播时间精确到分。提醒时间可独立循环时、分、秒，从 00 向上拨到 59 不进位。",
    hint: "滚动或拖动 · ↑ ↓ 微调 · 确定后生效",
    code: `const [value, set] = useState("19:30");
  const [alarm, setAlarm] = useState("08:00:00");
  return <div style={{ display: "grid", gap: 16 }}>
    <FlowTimePicker label="首播时间" value={value} onChange={set} />
    <FlowTimePicker label="提醒时间" precision="second" loop value={alarm} onChange={setAlarm} />
  </div>;`,
  },
  {
    id: "color", name: "颜色选择器", api: "FlowColorPicker", icon: Palette, example: CoverColor,
    detail: "拖动 RGB 滑块或输入六位 HEX 色值。左侧是原色，右侧是待确认的颜色。",
    hint: "方向键单步调色 · 确定后生效 · Esc 取消",
    code: `const [value, set] = useState("#6850ED");
  return <FlowColorPicker label="封面颜色" value={value} onChange={set} />;`,
  },
  {
    id: "wheel", name: "滚轮", api: "WheelPicker", icon: Timer, example: TimerWheel,
    detail: "慢拨感受刻度，快速连续拨动叠加动量，反向轻拨制动。",
    hint: "快拨后按住刹停 · 慢拖一格 · 拉过首尾再松手",
    code: `const [value, set] = useState(5);
  const times = Array.from({ length: 24 }, (_, i) => (i + 1) * 5 + " 分钟");
  return <WheelPicker kinetic items={times} label="定时关闭" value={value} onChange={set} />;`,
  },
  {
    id: "slider", name: "滑块", api: "FlowSlider", icon: Volume2, example: Volume,
    compare: ["自由", "刻度磁吸", "渐进磁吸"],
    detail: "慢慢靠近刻度，再轻轻往回拉。渐进磁吸在刻度附近更稳，快拖时气泡会随方向倾斜。",
    hint: "慢慢拉过 50%，感受吸附和脱离 · ← → 精调",
    code: (enhanced: boolean, _: IndicatorStyle, variant: number) => `const [value, set] = useState(65);
  return <FlowSlider label="耳机音量" snap=${variant === 2 ? '"progressive"' : `{${enhanced}}`} value={value} onChange={set} />;`,
  },
  {
    id: "sheet", name: "底部抽屉", api: "BottomSheet", icon: PanelBottom, example: QueueSheet,
    compare: ["标准", "景深联动"],
    detail: "拖动把手观察唱片和圆角联动。触屏全展开后，从列表顶部下拉，靠近半屏时阻力逐渐增大。",
    hint: "拖动或按 ↑ ↓ 换档 · 锁定后仍可滚动 · 点完成退出",
    code: (enhanced: boolean) => `const [snap, set] = useState<0 | 1 | 2>(0);
  return <BottomSheet${enhanced ? " depth" : ""} label="播放队列" snap={snap} onChange={set} halfRatio={0.5} maxHeight={620}
    background={<FlowButton onClick={() => set(1)}>查看队列</FlowButton>}
    footer={<FlowButton size="small" onClick={() => set(0)}>完成</FlowButton>}>Afterglow</BottomSheet>;`,
  },
  {
    id: "toast", name: "消息通知", api: "ToastStack", icon: MessageSquare, example: Notifications,
    compare: ["平铺", "自动收拢", "层叠景深"],
    detail: "连续切歌两次。自动收拢时，悬停、聚焦或点展开查看全部通知；横划一条，观察其余通知补位。",
    hint: "收藏后悬停暂停倒计时 · 撤销或横滑关闭 · 最多保留三条",
    code: (_enhanced: boolean, _: IndicatorStyle, variant: number) => `const [items, set] = useState([
    { id: "1", message: "正在播放 · Afterglow" },
    { id: "2", message: "正在播放 · Blue Hour" },
    { id: "3", message: "正在播放 · Soft Focus", duration: 4500 },
  ]);
  return <ToastStack${variant === 1 ? " compact" : variant === 2 ? " depth" : ""} items={items}
    onDismiss={id => set(old => old.filter(t => t.id !== id))} />;`,
  },
  {
    id: "dialog", name: "弹窗", api: "FlowDialog", icon: Maximize2, example: AlbumDialog,
    compare: ["居中淡入", "来源展开"],
    detail: "对比居中淡入与从按钮展开。调整窗口大小后关闭，观察弹窗回到按钮的位置。",
    hint: "详情 → 修改名称 → 取消 → Esc 退回编辑 · 保存仅在示例内生效",
    code: (enhanced: boolean) => `const [open, set] = useState(false);
  return <FlowDialog${enhanced ? "" : " fromTrigger={false}"} label="曲目信息" trigger="详情" open={open} onChange={set}
    footer={<FlowButton size="small" onClick={() => set(false)}>完成</FlowButton>}>
    Blue Hour · Theo Vale
  </FlowDialog>;`,
  },
  {
    id: "select", name: "下拉选择", api: "FlowSelect", icon: ChevronDown, example: OutputDevice,
    detail: "菜单从靠近输入框的一侧展开，选定后沿原路收拢。指针只移动高亮，勾选标记当前设备。",
    hint: "用 ↑ ↓ 跳过离线设备 · Enter 选中 · Esc 放弃选择",
    code: `const [value, set] = useState(1);
  return <FlowSelect floating="reveal" label="播放设备" disabledIndices={[2]}
    items={["内置扬声器", "无线耳机", "AirPlay · 离线", "客厅音响", "书房音箱"]}
    value={value} onChange={set} />;`,
  },
  {
    id: "tooltip", name: "气泡提示", api: "FlowTooltip", icon: Bell, example: Tips,
    detail: "首次停留后出现，同组工具共用一个气泡。来回划过图标，观察气泡和箭头如何跟随，宽度随文字变化。",
    hint: "悬停图标 · Tab 切换 · Esc 隐藏 · 点击切换工具状态",
    code: `const [on, set] = useState([false, false, false]);
  return <FlowTooltipGroup>
    {["新歌提醒", "云端同步", "电台模式"].map((name, i) =>
      <FlowTooltip key={name} text={\`\${on[i] ? "关闭" : "开启"}\${name}\${i === 2 ? " · 连续播放相似歌曲" : ""}\`}>
        <FlowButton variant="secondary" aria-pressed={on[i]}
          onClick={() => set(old => old.map((v, j) => j === i ? !v : v))}>{name}</FlowButton>
      </FlowTooltip>)}
  </FlowTooltipGroup>;`,
  },
  {
    id: "context", name: "右键菜单", api: "FlowContextMenu", icon: MousePointerClick, example: TrackMenu,
    detail: "右键在指针处打开，点击或键盘操作则贴近曲目。选中前只预览，不执行。",
    hint: "右键或轻点曲目 · Shift + F10 · ↑ ↓ 跳过禁用项 · Esc 返回",
    code: `const [liked, set] = useState(false);
  return <FlowContextMenu label="曲目操作" items={[
    {id:"like", label:liked ? "取消收藏" : "收藏曲目"},
    {id:"offline", label:"下载 · 离线", disabled:true}
  ]} onSelect={id => { if (id === "like") set(!liked); }}>
    Blue Hour · {liked ? "已收藏" : "更多操作"}
  </FlowContextMenu>;`,
  },
];
