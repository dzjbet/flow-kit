import { Integration as select } from "./select";
import selectCode from "./select.tsx?raw";
import { Integration as multi } from "./multi";
import multiCode from "./multi.tsx?raw";

type Integration = {
  Example: typeof select;
  source: string;
  parameter: string;
  api: string;
};

export const integrations: Record<string, Integration | undefined> = {
  multi: { Example: multi, source: multiCode, parameter: "限选",
    api: "maxSelected?: number 计算全部已选 ID，超限禁用全选，不截断。searchable、selectAll 默认开启，renderTag 自定义标签。" },
  select: { Example: select, source: selectCode, parameter: "搜索",
    api: "options 通过 getValue / getLabel 映射为稳定字符串 ID 和文本。searchable、clearable 默认关闭；清空回传 null。getGroup 按连续分组显示，renderOption 只改变展示。" },
};
