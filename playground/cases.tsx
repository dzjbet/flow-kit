import { ListTree } from "lucide-react";
import { Projects } from "./projects";
import projects from "./projects.tsx?raw";
import { Trading } from "./trading";
import trading from "./trading.tsx?raw";
import { Settings } from "./settings";
import settings from "./settings.tsx?raw";
import { Files } from "./files";
import files from "./files.tsx?raw";

export const cases = [
  {
    id: "files", name: "文件管理", api: "FlowContextMenu", icon: ListTree, example: Files,
    detail: "模拟文本文件，勾选或从空白处框选后拖到下方归档。", hint: "右击更多按钮预览 · 切换文件夹可还原",
    component: files.replace('"../packages"', '"@flowkit-ui/react"'), code: "return <Files />;",
  },
  {
    id: "settings", name: "系统设置", api: "FlowSelect", icon: ListTree, example: Settings,
    detail: "搜索跨分组设置，预览独立的主题和材质。", hint: "只影响此面板 · 切换分组清除搜索",
    component: settings.replace('"../packages"', '"@flowkit-ui/react"'), code: "return <Settings />;",
  },
  {
    id: "trading", name: "模拟交易", api: "FlowNumberField", icon: ListTree, example: Trading,
    detail: "调整行情栏，输入限价与数量，核对快照后写入本地模拟记录。", hint: "模拟行情每 1.5 秒更新 · Esc 取消",
    component: trading.replace('"../packages"', '"@flowkit-ui/react"'), code: "return <Trading />;",
  },
  {
    id: "projects", name: "项目管理", api: "FlowKanban", icon: ListTree, example: Projects,
    detail: "模拟发行计划，拖动调整任务阶段，或从侧栏批量交接。", hint: "单选编辑备注 · 多选批量移动",
    component: projects.replace('"../packages"', '"@flowkit-ui/react"'), code: "return <Projects />;",
  },
];
