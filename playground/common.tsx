import { useRef, useState } from "react";
import { Table2, TextCursorInput, SlidersHorizontal } from "lucide-react";
import { Preferences } from "./preferences";
import preferencesSource from "./preferences.tsx?raw";
import { FlowInput } from "../packages";
import { BasicTable } from "./basic-table";
import tableSource from "./basic-table.tsx?raw";
import { Library } from "./library";
import librarySource from "./library.tsx?raw";

function PlaylistName({ enhanced }: { enhanced: boolean }) {
  const field = useRef<HTMLInputElement>(null);
  const [text, set] = useState("");
  const [checked, check] = useState(false);
  const [failures, reject] = useState(0);
  const [valid, confirm] = useState(false);
  const error = checked && !text.trim() ? "请填写歌单名称" : undefined;
  return <form className="demo-card" onSubmit={e => {
    e.preventDefault();
    check(true);
    if (text.trim()) confirm(true);
    else {
      field.current?.focus();
      if (enhanced) reject(n => n + 1);
    }
  }}>
    <h3>新建歌单</h3>
    <FlowInput ref={field} name="title" label="歌单名称" showCount clearable value={text} onChange={v => { set(v); confirm(false); }}
      rejection={failures} success={valid ? "名称校验通过" : undefined}
      onBlur={() => check(true)} maxLength={24}
      error={error} hint="最多 24 个字符" />
    <button className="validate" type="submit">检查名称</button>
  </form>;
}

export const common = [
  {
    id: "form", name: "组合表单", api: "Preferences", icon: SlidersHorizontal,
    example: () => <div className="demo-card"><Preferences /></div>,
    detail: "五个控件组成一份播放方案。提交时读取原生表单值，失败后保留草稿。",
    hint: "勾选失败模拟 → 保存 → 重试 · 在下拉框输入 A 或 F 定位",
    component: preferencesSource.replace('"../packages"', '"@flow-kit/react"'),
    code: "return <Preferences />;",
  },
  {
    id: "input", name: "输入框", api: "FlowInput", icon: TextCursorInput,
    example: PlaylistName, detail: "聚焦时标签上移，清空后保留输入焦点。",
    hint: "留空按 Enter 试试错误反馈 · 输入后再次检查",
    compare: ["文字提示", "轻抖反馈"],
    code: (enhanced: boolean) => `const [value, set] = useState("");
  const [checked, check] = useState(false);
  ${enhanced ? "const [failures, reject] = useState(0);" : ""}
  const [valid, confirm] = useState(false);
  return <form onSubmit={e => {
    e.preventDefault();
    check(true);
    if (value.trim()) confirm(true);
    ${enhanced ? "else reject(n => n + 1);" : ""}
  }}>
    <FlowInput label="歌单名称" name="title" showCount clearable value={value} onChange={v => { set(v); confirm(false); }}
      rejection={${enhanced ? "failures" : "undefined"}} onBlur={() => check(true)} maxLength={24}
      success={valid ? "名称校验通过" : undefined} hint="最多 24 个字符"
      error={checked && !value.trim() ? "请填写歌单名称" : undefined} />
    <button type="submit">检查名称</button>
  </form>;`,
  },
  {
    id: "basic-table", name: "表格", api: "FlowTable", icon: Table2,
    example: ({ enhanced }: { enhanced: boolean }) => <BasicTable compact={enhanced} />,
    compare: ["舒展", "紧凑"],
    detail: "勾选歌曲，再按播放次数排序。选择会跟随歌曲移动。",
    hint: "点击列标题切换升降序 · 表头复选框显示当前选择状态",
    component: tableSource.replace('"../packages"', '"@flow-kit/react"'),
    code: (enhanced: boolean) => `return <BasicTable compact={${enhanced}} />;`,
  },
  {
    id: "table", name: "曲库工作台", api: "Library", icon: Table2,
    compare: ["舒展", "紧凑"],
    example: ({ enhanced }: { enhanced: boolean }) => <div className="library-demo"><Library compact={enhanced} /></div>,
    detail: "按艺人、风格和关键词筛选，跨页勾选歌曲，生成一份可以拖动整理的歌单。",
    hint: "全选仅作用于本页 · 已选项跨筛选保留 · 歌单只在本次演示中有效",
    component: librarySource.replace('"../packages"', '"@flow-kit/react"'),
    code: (enhanced: boolean) => `return <Library compact={${enhanced}} />;`,
  },
];
