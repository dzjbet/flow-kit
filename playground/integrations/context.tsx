import { useState } from "react";
import { FlowContextMenu } from "../../packages";

export function Integration({ enabled }: { enabled: boolean }) {
  const [action, select] = useState("未执行");
  return <div>
    <FlowContextMenu label="文档操作" onSelect={select} items={[
      { id: "copy", label: "复制", group: "编辑", shortcut: enabled ? "C" : undefined },
      { id: "archive", label: "归档", group: "管理", shortcut: enabled ? "A" : undefined,
        content: <strong>归档到资料库</strong> },
    ]}>打开文档菜单</FlowContextMenu>
    <p>操作：{action}</p>
  </div>;
}
