import { useState } from "react";
import { Calendar, ListTree, Search } from "lucide-react";
import { FlowAutoComplete, FlowCascader, FlowDateRangePicker } from "../packages";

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

function Dates() {
  const [value, set] = useState<[string, string]>(["2028-02-24", "2028-03-01"]);
  return <FlowDateRangePicker label="巡演" value={value} onChange={set} />;
}

export const extensions = [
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
