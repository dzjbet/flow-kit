import { ListTree } from "lucide-react";
import { Projects } from "./projects";
import projects from "./projects.tsx?raw";

export const cases = [
  {
    id: "projects", name: "项目管理", api: "FlowKanban", icon: ListTree, example: Projects,
    detail: "模拟发行计划，拖动调整任务阶段，或从侧栏批量交接。", hint: "单选编辑备注 · 多选批量移动",
    component: projects.replace('"../packages"', '"@flow-kit/react"'), code: "return <Projects />;",
  },
];
