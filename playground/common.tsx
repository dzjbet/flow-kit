import { useState } from "react";
import { TextCursorInput } from "lucide-react";
import { FlowInput } from "../packages";

function PlaylistName() {
  const [text, set] = useState("");
  const [checked, check] = useState(false);
  const error = checked && !text.trim() ? "请填写歌单名称" : undefined;
  return <div className="demo-card">
    <h3>新建歌单</h3>
    <FlowInput label="歌单名称" clearable value={text} onChange={set}
      onBlur={() => check(true)} maxLength={24}
      error={error} hint="最多 24 个字符" />
  </div>;
}

export const common = [
  {
    id: "input", name: "浮动输入框", api: "FlowInput", icon: TextCursorInput,
    example: PlaylistName, detail: "聚焦时标签上移，清空后保留输入焦点。",
    hint: "输入中文或英文 · 点击 × 清空 · 留空后按 Tab 查看校验",
    code: `const [value, set] = useState("");
  const [checked, check] = useState(false);
  return <FlowInput label="歌单名称" clearable value={value} onChange={set}
    onBlur={() => check(true)} maxLength={24} hint="最多 24 个字符"
    error={checked && !value.trim() ? "请填写歌单名称" : undefined} />;`,
  },
];
