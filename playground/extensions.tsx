import { useState } from "react";
import { Calendar } from "lucide-react";
import { FlowDateRangePicker } from "../packages";

function Dates() {
  const [value, set] = useState<[string, string]>(["2028-02-24", "2028-03-01"]);
  return <FlowDateRangePicker label="巡演" value={value} onChange={set} />;
}

export const extensions = [
  {
    id: "date-range", name: "日期范围选择器", api: "FlowDateRangePicker", icon: Calendar, example: Dates,
    detail: "先选起点，再跨月或向前选择终点。第二次点选才更新巡演日期。",
    hint: "方向键预览 · Enter 选取 · Esc 放弃",
    code: `const [value, set] = useState<[string, string]>(["2028-02-24", "2028-03-01"]);
  return <FlowDateRangePicker label="巡演" value={value} onChange={set} />;`,
  },
];
