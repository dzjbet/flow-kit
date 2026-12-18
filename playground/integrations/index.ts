import { Integration as select } from "./select";
import { Integration as input } from "./input";
import inputCode from "./input.tsx?raw";
import { Integration as appearance } from "./appearance";
import appearanceCode from "./appearance.tsx?raw";
import selectCode from "./select.tsx?raw";
import { Integration as multi } from "./multi";
import multiCode from "./multi.tsx?raw";
import { Integration as autocomplete } from "./autocomplete";
import autocompleteCode from "./autocomplete.tsx?raw";
import { Integration as number } from "./number";
import numberCode from "./number.tsx?raw";
import { Integration as readout } from "./readout";
import readoutCode from "./readout.tsx?raw";
import { Integration as date } from "./date";
import dateCode from "./date.tsx?raw";
import { Integration as popover } from "./popover";
import popoverCode from "./popover.tsx?raw";
import { Integration as dialog } from "./dialog";
import dialogCode from "./dialog.tsx?raw";
import { Integration as sheet } from "./sheet";
import sheetCode from "./sheet.tsx?raw";
import { Integration as table } from "./table";
import tableCode from "./table.tsx?raw";
import { Integration as context } from "./context";
import contextCode from "./context.tsx?raw";
import { Integration as time } from "./time";
import timeCode from "./time.tsx?raw";

type Integration = {
  Example: typeof select;
  source: string;
  parameter: string;
  api: string;
};

export const integrations: Record<string, Integration | undefined> = {
  readout: { Example: readout, source: readoutCode, parameter: "滚轮",
    api: "value: number 只读，无提交事件。size 跟随容器，可选 mini / small / medium / large（12 / 13 / 14 / 16px）。字体与颜色继承，可用 className 或 style 覆盖。defaults.number 按字段继承，组件配置优先。mode 默认 count，可选 roll、instant；duration 默认 400ms，0 或减少动态效果时立即显示。precision 0–20，默认跟随原值；grouping 默认开启，signed 默认关闭。prefix / suffix 为文本。非有限值显示 —。" },
  input: { Example: input, source: inputCode, parameter: "紧凑",
    api: "size 支持 mini / small / medium（默认）/ large，对应 24 / 28 / 36 / 44px。紧凑模式下标签同行。切换局部尺寸保留输入，数字 size 透传原生输入框，预览按钮单独指定 medium。" },
  appearance: { Example: appearance, source: appearanceCode, parameter: "允许保存",
    api: "默认用 storageKey 记住本机外观。进阶示例以 appearance 和 onAppearanceChange 控制草稿，inline 内嵌；Esc 或取消不保存。外观编辑器还可拆成配色、明暗、动效、材质单独使用。" },
  time: { Example: time, source: timeCode, parameter: "英文",
    api: "FlowProvider 支持 locale、size、material 和 defaults。Reminder 继承秒级循环，Meeting 显式覆盖为分钟和有限滚动。Glass 切换局部材质。" },
  context: { Example: context, source: contextCode, parameter: "快捷键",
    api: "group 按连续项分组，content 可替换内容。shortcut 只在打开的菜单内生效；按 A 归档、C 复制，方向键仅浏览。" },
  "basic-table": { Example: table, source: tableCode, parameter: "模拟延迟",
    api: "pagination.total 启用服务端分页，不再排序或切片。sort / onSortChange 控制排序；由宿主统一重置页码。loading 默认关闭，等待时隐藏旧行。" },
  sheet: { Example: sheet, source: sheetCode, parameter: "三档",
    api: "snapPoints?: readonly number[] 至少两档，正比例递增且以 1 结束。snap=0 关闭，1 开始计档。未传时沿用半高和全高。" },
  dialog: { Example: dialog, source: dialogCode, parameter: "宽版",
    api: "size 可传 small、regular（默认）、large 或像素宽度。title 替换标题内容，label 保留读屏名称。关闭丢弃草稿，确认才保存。" },
  popover: { Example: popover, source: popoverCode, parameter: "右侧",
    api: "anchor 接收已挂载元素的 ref，与 trigger 二选一。placement 默认 bottom，可用 top、left、right。外部锚点自行控制打开和可访问属性。" },
  date: { Example: date, source: dateCode, parameter: "禁用周末",
    api: "FlowCalendar 默认单日，range 使用日期对。disabledDate(date) 禁用单日或区间端点，shortcuts 提供快捷日期；与弹层选择器共用规则。" },
  number: { Example: number, source: numberCode, parameter: "两位显示",
    api: "precision?: number 和 format 只格式化失焦显示，编辑使用原值。prefix / suffix 放单位，allowEmpty 默认关闭，开启后清空回传 null。" },
  autocomplete: { Example: autocomplete, source: autocompleteCode, parameter: "远端过滤",
    api: "onSearch 只接收用户输入。filter 默认匹配文本，可传函数或 false。loading / error 期间旧候选不可选。输入 bj、! 或其他文字模拟命中、失败和空结果。" },
  multi: { Example: multi, source: multiCode, parameter: "限选",
    api: "maxSelected?: number 计算全部已选 ID，超限禁用全选，不截断。searchable、selectAll 默认开启，renderTag 自定义标签。" },
  select: { Example: select, source: selectCode, parameter: "搜索",
    api: "options 通过 getValue / getLabel 映射为稳定字符串 ID 和文本。searchable、clearable 默认关闭；清空回传 null。getGroup 按连续分组显示，renderOption 只改变展示。" },
};
