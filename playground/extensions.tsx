import { useState } from "react";
import { ArrowDownUp, Calendar, Image, ListTree, Palette, Search, Star, Upload } from "lucide-react";
import { FlowAutoComplete, FlowCascader, FlowDateRangePicker, FlowImagePreview, FlowRate, FlowSteps, FlowTransfer, FlowTreeSelect } from "../packages";
import { UploadDemo } from "./upload";
import { ScrollbarDemo } from "./scrollbar";
import { AppearanceDemo } from "./appearance";
import appearanceSource from "./appearance.tsx?raw";
import scrollbarSource from "./scrollbar.tsx?raw";
import uploadSource from "./upload.tsx?raw";
import { FlowKanban, FlowVirtualList } from "../packages";

const board = [
  { id: "a", label: "待录", cards: ["主唱", "吉他"] },
  { id: "b", label: "混音", cards: ["鼓组"] },
  { id: "c", label: "完成", cards: [] },
];
function Board() {
  const [lanes, set] = useState(board);
  return <FlowKanban label="制作进度" lanes={lanes} renderCard={id => id} onChange={set} />;
}

function Virtual() {
  const [tracks] = useState(() => Array.from({ length: 10000 }, (_, i) => `录音 ${i + 1}`));
  const [value, set] = useState("录音 1");
  return <><p>已选：{value}</p><FlowVirtualList label="录音库" items={tracks} itemKey={s => s}
    renderItem={s => s} value={value} onChange={set} /></>;
}

const cover = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="960" height="640">
  <defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#382579"/><stop offset="1" stop-color="#fa939b"/></linearGradient></defs>
  <rect width="960" height="640" fill="url(#sky)"/><circle cx="630" cy="300" r="154" fill="#ffdfac"/>
  <path d="M0 370L210 240L500 430L785 330L960 370V640H0" fill="#57449e"/>
  <path d="M0 480Q410 590 960 375V640H0" fill="#272453"/>
  <text x="60" y="120" font-family="serif" font-size="76" fill="white">Blue Hour</text></svg>`);
function ImageDemo() {
  return <FlowImagePreview src={cover} alt="暮色封面" />;
}

function Rating() {
  const [value, set] = useState(3);
  return <FlowRate label="专辑评分" value={value} onChange={set} />;
}

const stages = [{ id: "pick", label: "选曲" }, { id: "edit", label: "剪辑" }, { id: "preview", label: "试听" }];
function Steps() {
  const [value, set] = useState("edit");
  return <FlowSteps label="制作进度" options={stages} value={value} onChange={set} />;
}

function Transfer() {
  const [value, set] = useState(["3"]);
  return <FlowTransfer label="曲目" options={songs} value={value} onChange={set} />;
}

const songs = [{ id: "1", label: "Blue Hour" }, { id: "2", label: "Blue Sky", disabled: true }, { id: "3", label: "Blue Moon" }];
function Complete() {
  const [value, set] = useState("");
  return <FlowAutoComplete label="曲名" value={value} onChange={set} options={songs} />;
}

const genres = [
  { id: "pop", label: "流行", children: [{ id: "indie", label: "独立流行" }, { id: "synth", label: "合成流行" }] },
  { id: "jazz", label: "爵士", children: [{ id: "cool", label: "冷爵士" }, { id: "swing", label: "摇摆乐" }] },
];

function Genre() {
  const [value, set] = useState("indie");
  return <FlowCascader label="风格" value={value} onChange={set} options={genres} />;
}

function GenreTree() {
  const [value, set] = useState("indie");
  return <FlowTreeSelect label="分类" value={value} onChange={set} options={genres} />;
}

function Dates() {
  const [value, set] = useState<[string, string]>(["2028-02-24", "2028-03-01"]);
  return <FlowDateRangePicker label="巡演" value={value} onChange={set} />;
}

export const extensions = [
  {
    id: "appearance", name: "外观设置", api: "FlowAppearance", icon: Palette, example: AppearanceDemo,
    detail: "独立外观作用域，保留本机设置与输入。", hint: "填写备注 · 改变外观 · Esc 收起 · 刷新恢复外观",
    component: appearanceSource.replace('"../packages"', '"@flowkit-ui/react"'),
    code: "return <AppearanceDemo />;",
  },
  {
    id: "scrollbar", name: "滚动条", api: "FlowScrollbar", icon: ArrowDownUp, example: ScrollbarDemo,
    detail: "滚动时浮现，抓住滑条快速定位。", hint: "滚轮或触摸滚动 · 聚焦后方向键浏览 · 拖动中 Esc 复原",
    component: scrollbarSource.replace('"../packages"', '"@flowkit-ui/react"'),
    code: "return <ScrollbarDemo />;",
  },
  {
    id: "kanban", name: "跨列看板", api: "FlowKanban", icon: ArrowDownUp, example: Board,
    detail: "移动录音任务，同列排序或跨列交接。", hint: "拖动或方向键移动 · Esc 或拖到外部取消",
    code: `const [lanes, set] = useState(${JSON.stringify(board)});
  return <FlowKanban label="制作进度" lanes={lanes} renderCard={id => id} onChange={set} />;`,
  },
  {
    id: "virtual", name: "虚拟列表", api: "FlowVirtualList", icon: ListTree, example: Virtual,
    detail: "一万条录音，仅挂载视口和缓冲行。", hint: "方向键浏览 · Enter 确认 · Esc 返回已选",
    code: `const [value, set] = useState("录音 1");
  const [tracks] = useState(() => Array.from({ length: 10000 }, (_, i) => "录音 " + (i + 1)));
  return <><p>已选：{value}</p><FlowVirtualList label="录音库" items={tracks}
    itemKey={s => s} renderItem={s => s} value={value} onChange={set} /></>;`,
  },
  {
    id: "image", name: "图片预览", api: "FlowImagePreview", icon: Image, example: ImageDemo,
    detail: "从封面展开，双击或双指缩放，放大后拖动查看细节。", hint: "聚焦图片后 + / − 缩放 · 方向键平移 · 0 还原",
    code: `return <FlowImagePreview src={${JSON.stringify(cover)}} alt="暮色封面" />;`,
  },
  {
    id: "rate", name: "评分", api: "FlowRate", icon: Star, example: Rating,
    detail: "划过星星预览，数字始终显示已确认的分数。", hint: "← → 浏览 · Enter 评分 · 移出或 Esc 取消预览",
    code: `const [value, set] = useState(3);
  return <FlowRate label="专辑评分" value={value} onChange={set} />;`,
  },
  {
    id: "steps", name: "步骤条", api: "FlowSteps", icon: ListTree, example: Steps,
    detail: "在制作步骤间往返，连接线跟随当前阶段。不提供切换回调时只展示进度。", hint: "点击步骤或 Tab 定位后 Enter",
    code: `const [value, set] = useState("edit");
  return <FlowSteps label="制作进度" options={${JSON.stringify(stages)}} value={value} onChange={set} />;`,
  },
  {
    id: "transfer", name: "穿梭框", api: "FlowTransfer", icon: ArrowDownUp, example: Transfer,
    detail: "先勾选曲目，再批量加入或移出歌单。不可选曲目不会随全选移动。", hint: "勾选标题全选该栏 · Esc 清除勾选",
    code: `const [value, set] = useState(["3"]);
  return <FlowTransfer label="曲目" options={${JSON.stringify(songs)}} value={value} onChange={set} />;`,
  },
  {
    id: "tree-select", name: "树形选择器", api: "FlowTreeSelect", icon: ListTree, example: GenreTree,
    detail: "并排查看多个展开分支，重开时定位到已选分类。", hint: "点分组展开 · 点末级选择 · Esc 逐层收起",
    code: `const [value, set] = useState("indie");
  return <FlowTreeSelect label="分类" value={value} onChange={set} options={${JSON.stringify(genres)}} />;`,
  },
  {
    id: "upload", name: "文件上传", api: "FlowUpload", icon: Upload, example: UploadDemo,
    detail: "拖入或选择单个文件，点击上传后模拟等待，不发送文件。", hint: "上限 10 MiB · 等待中可取消",
    component: uploadSource.replace('"../packages"', '"@flowkit-ui/react"'),
    code: "return <UploadDemo />;",
  },
  {
    id: "autocomplete", name: "自动补全", api: "FlowAutoComplete", icon: Search, example: Complete,
    detail: "输入部分曲名过滤候选，方向键跳过不可用曲目。", hint: "输入 Blue · Enter 补全 · Esc 保留输入",
    code: `const [value, set] = useState("");
  return <FlowAutoComplete label="曲名" value={value} onChange={set} options={${JSON.stringify(songs)}} />;`,
  },
  {
    id: "cascader", name: "级联选择器", api: "FlowCascader", icon: ListTree, example: Genre,
    detail: "逐层浏览音乐分类，选择最后一级才更改风格。", hint: "↑ ↓ 浏览 · → 进入 · ← 返回 · Esc 取消",
    code: `const [value, set] = useState("indie");
  return <FlowCascader label="风格" value={value} onChange={set} options={${JSON.stringify(genres)}} />;`,
  },
  {
    id: "date-range", name: "日期范围选择器", api: "FlowDateRangePicker", icon: Calendar, example: Dates,
    detail: "先选起点，再跨月或向前选择终点。第二次点选才更新巡演日期。",
    hint: "方向键预览 · Enter 选取 · Esc 放弃",
    code: `const [value, set] = useState<[string, string]>(["2028-02-24", "2028-03-01"]);
  return <FlowDateRangePicker label="巡演" value={value} onChange={set} />;`,
  },
];
