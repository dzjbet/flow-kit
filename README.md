# FlowKit

[English](README.en.md) · 交互动效实验室、React 组件和可独立使用的 OpenCode Skill。

**动效与交互手感是 FlowKit 的核心。** 使用组件或仅借鉴时，先体验对应演示或查看源码。观察[按钮](https://toolj.top/flowkit/#press)按下收紧、释放回弹，[下拉框](https://toolj.top/flowkit/#select)的同一块高亮如何跟随指针连续转向，以及[弹窗](https://toolj.top/flowkit/#dialog)如何展开、退场与回焦。列表和支持行预览的表格也优先使用共享高亮，保持行和选中标记稳定。

[AI 接入指南](https://toolj.top/flowkit/#ai) · 全面重构、精简接入、日常开发、**仅借鉴交互**。最后一种无需安装，适用于其他技术栈。按[交互规范](skills/flow-interaction/SKILL.md)检查范围内每处反馈，实测快速反向、取消恢复、键盘、窄屏与减少动效，报告取舍与未测项。仅换肤或统一添加过渡不足以验收。

采用 [MIT 许可证](https://gitee.com/Mdzj/flow-kit/blob/master/LICENSE)，允许商用、修改和再分发，请保留版权及许可声明。

## 在 React 19 项目中使用

从 [npm](https://www.npmjs.com/package/@flowkit-ui/react) 安装：

```sh
npm install @flowkit-ui/react motion@12
```

**让 Agent 按完整任务接入（0.12 起）**：在宿主根目录执行下列命令。先预览，再合并。默认安装 OpenCode 项目规则和 Skill；可换成 `--agent=codex`、`--agent=claude`、`--agent=cursor` 或 `--agent=all`。

```sh
npx @flowkit-ui/react init --dry-run
npx @flowkit-ui/react init
# 把 flowkit/FlowRoot.tsx 接到真实入口，已有 Provider 时只合并需要的选项
npx @flowkit-ui/react check
```

`init` 在 `AGENTS.md`（OpenCode / Codex）、`CLAUDE.md` 或 Cursor 规则文件中合并标记区块，复制对应工具的项目 Skill 和入口示例。保留标记以外的宿主规则，跳过已修改的 Skill 和模板；升级时请对照提示手动合并。不改业务源码、不在安装依赖时自动执行。

`check` 只读扫描 JS/TS、JSX/TSX、CSS/SCSS，报告入口、主题、材质、固定色、原生下拉、自制弹层和条件卸载线索。默认提醒，`--strict` 有发现时退出码为 1。文本匹配可能漏掉别名或命中注释；无法证明 Agent 已遵守规则。交付时请演示一条实际操作，包括键盘预览、取消、失败、确认、焦点和窄屏回归。

```tsx
import { FlowButton, FlowProvider, presets } from "@flowkit-ui/react";
import "@flowkit-ui/react/style.css";

export default function App() {
  return (
    <FlowProvider config={presets.B}>
      <FlowButton onClick={() => alert("你好，FlowKit！")}>试一下</FlowButton>
    </FlowProvider>
  );
}
```

体验 Motion 物理弹簧：先试 A 克制、B 丝滑（默认）、C 弹性，再调刚度、阻尼和质量。点「代码」复制带当前参数的最小可运行示例，点「复制配置」只取 JSON。

## 跑起来

需要 Node.js 22.12+ 和 npm。第一次使用：

```sh
git clone https://gitee.com/Mdzj/flow-kit.git
cd flow-kit
npm ci
npm run dev
```

打开 http://127.0.0.1:4319/ 。顶部「材质」「动效调节」和主题设置相互独立，选择保存在当前浏览器。切换组件或点击「重置」还原示例，调节面板内的复位按钮仅重置手感。

点击顶部放大镜或按 ⌘ / Ctrl + K，按中文名、API 名或频道查找组件。↑ ↓ 预览，Enter 打开，Esc 取消。在命令面板示例页，快捷键留给示例，仍可点击放大镜搜索。

点击预览栏右侧的「沉浸预览」，可在自适应、390、768、1280 px 之间切换画布宽度。宽画布可横向滚动，切换时保留示例草稿。工具栏聚焦时按 Esc 或点击退出按钮返回。宽度仅作用于示例容器，浏览器视口、触摸输入和系统弹窗仍使用实际设备环境。

### 四个频道

- [基础组件](http://127.0.0.1:4319/#sort)：37 个入口。输入框、选择器、下拉选择、日期选择器、折叠面板、拖拽排序和弹窗各有两种用法。页内切换用法，预览与代码同步到实际 API。
- [交互实验室](http://127.0.0.1:4319/#dock)：Dock、灵动岛、唱片架、浮动面板、图片预览、共享元素转场、图标变形、虚拟列表、时间轴和跨列看板。
- [组合案例](http://127.0.0.1:4319/#form)：表单、曲库工作台、可编辑仪表盘和 [多标签工作台](http://127.0.0.1:4319/#studio)。模拟剪辑的选段和倍速按曲目 ID 保留，关闭页签后重新打开仍可继续，重置示例清空草稿。
- [设计规范](http://127.0.0.1:4319/#design)：主题色、排版、层级、物理参数、[交互规范](http://127.0.0.1:4319/#rules) 和 [接入指南](http://127.0.0.1:4319/#install)。

组合案例还包括四个应用工作台：[文件管理](http://127.0.0.1:4319/#files) 从空白处框选，拖放或点按钮归档；
[项目管理](http://127.0.0.1:4319/#projects) 单选写备注，多选移动到列尾；
[系统设置](http://127.0.0.1:4319/#settings) 跨组搜索、局部覆盖外观；
[模拟交易](http://127.0.0.1:4319/#trading) 核对限价和数量，显式确认才记入当前示例。四者都使用内存数据，重置即清空，不接入文件系统或交易服务。

旧示例链接仍可直接打开对应频道和用法。目录合并不改变组件包的导出和受控值类型。

| 试什么 | 怎么看手感 |
| --- | --- |
| [日期范围](http://127.0.0.1:4319/#date-range) `FlowDateRangePicker` | `value` 为有序的 `[起日, 止日]`，沿用单日的 `min`、`max` 和 YYYY-MM-DD。第二次选取后按时间排序回传，允许同日；Esc 放弃 |
| [级联选择器](http://127.0.0.1:4319/#cascader) `FlowCascader` | `options` 为短树，`FlowBranch` 使用全树唯一非空 `id`、`label`、可选 `disabled` 和 `children`。上下浏览，左右进退，点选叶子回传 ID |
| [树形选择器](http://127.0.0.1:4319/#tree-select) `FlowTreeSelect` | 与级联共用数据契约，可同时展开多个分组，重开时展开已选叶子的路径 |
| [自动补全](http://127.0.0.1:4319/#autocomplete) `FlowAutoComplete` | `onChange` 更新输入文字；按 `options` 的标签过滤，明确补全才额外触发 `onSelect(id)`。Esc 保留文字 |
| [文件上传](http://127.0.0.1:4319/#upload) `FlowUpload` | 单文件，可传 `maxBytes`。点击上传才调用 `onUpload(file, signal)`，宿主接入传输，成功时兑现 Promise，失败时拒绝。取消、卸载会中止信号；宿主负责响应信号及处理服务端结果。示例只模拟等待、失败与重试 |
| [穿梭框](http://127.0.0.1:4319/#transfer) `FlowTransfer` | `value` 是右栏 ID 列表，勾选不提交。点击移动才请求新列表，保留禁用及当前选项外的 ID |
| [步骤条](http://127.0.0.1:4319/#steps) `FlowSteps` | `value` 指定当前步骤 ID，不传 `onChange` 时只读。连线显示位置，完成条件由宿主判断 |
| [评分](http://127.0.0.1:4319/#rate) `FlowRate` | `value` 为 0（未评分）或 1–5 星整数。悬停或方向键预览；点选、Enter 或空格确认 |
| [图片预览](http://127.0.0.1:4319/#image) `FlowImagePreview` | 传 `src` 与 `alt`。双击、双指或按钮在 1–5 倍之间缩放，拖动浏览。聚焦图面后用方向键平移、`+` / `-` 缩放、`0` 还原 |
| [数字输入](http://127.0.0.1:4319/#number) `FlowNumberField` | 横拖标签预览，松手提交。手输按 Enter 或失焦提交，非刻度值还原。↑ ↓ 微调，`wheel` 仅在聚焦时生效 |
| [数字展示](http://127.0.0.1:4319/#readout) `FlowNumber` | 只读计数、逐位滚动、即时读数。切换全局大小观察字号，进阶组合可调整时长、对照进位和负值 |
| [双端滑块](http://127.0.0.1:4319/#range) `FlowRangeSlider` | `value` 为有序二元组，端点可重合、不交叉。拖动中段保持区间长度，松手提交，Esc 取消 |
| [可拖动页签](http://127.0.0.1:4319/#workspace) `FlowTabs` | 等宽页签，稳定 ID 标识当前项。拖动手柄或 Alt + ← → 请求排序；Delete 或叉号请求关闭，由宿主指定后继项 |
| [命令面板](http://127.0.0.1:4319/#command) `FlowCommand` | `shortcut` 启用 ⌘ / Ctrl + K。`itemName` 指定搜索框和空结果使用的名称，默认「命令」。搜索当前层的标签与关键词，↑ ↓ 跳过禁用项，Esc 逐级返回。只有叶子命令触发 `onSelect` |
| [气泡面板](http://127.0.0.1:4319/#popover) `FlowPopover` | `placement` 优先 `top` 或 `bottom`，空间不足自动翻转。外部点击和 Esc 请求关闭，内部选择由宿主处理 |
| [组合表单](http://127.0.0.1:4319/#form) | 试试原生必填校验、禁用、模拟失败和重试。切换到代码可复制完整示例 |
| [磁吸 Dock](http://127.0.0.1:4319/#dock) `FlowDock` | 等宽按钮承载非交互图标，鼠标或方向键预览，点击、回车或空格激活稳定 ID |
| [灵动岛](http://127.0.0.1:4319/#island) `FlowIsland` | 点击展开、Esc 收起；进度与操作由宿主负责，详情收起时卸载。实验室播放与下载都是模拟状态 |
| [共享元素唱片架](http://127.0.0.1:4319/#gallery) `FlowGallery` | 短两列网格，宿主用稳定 ID 或 null 选择详情。封面非交互；详情卸载后需保留的数据放在宿主 |
| [可编辑仪表盘](http://127.0.0.1:4319/#dashboard) `FlowDashboard` | 短列表、稳定 ID、两列网格，支持跨列和键盘排序；宿主管理草稿。实验室用「编辑 → 还原 → 保存」重置持久化布局 |
| [智能骨架屏](http://127.0.0.1:4319/#skeleton) `FlowSkeleton` | `loading` 来自请求状态，`delay` / `minimum` 默认 120 / 380ms，`error` 立即展示；已有内容可用 `retain` 保留到占位出现。实时值直接刷新 |
| [图标变形](http://127.0.0.1:4319/#icon) `FlowIconMorph` | `menu`、`play`、`add` 三组双态图标，`active` 来自真实状态，外层按钮提供名称 |
| [共享元素转场](http://127.0.0.1:4319/#pages) `FlowPages` | 用 `open` 切换摘要和详情；非交互封面共享转场，正文保持挂载，返回恢复焦点 |
| [滑动操作](http://127.0.0.1:4319/#actions) `SwipeActions` | 为非交互摘要提供左右操作。`elastic` 开启渐进露出、越界阻力和快甩。横滑仅露出按钮，点击后才触发宿主回调，保留纵向滚动 |
| [分栏](http://127.0.0.1:4319/#split) `SplitPane` | 扣除把手后按比例分配两栏，0 折叠，20–80 展开。拖动预览松手落点，靠近中线吸附，推至左侧折叠。Esc 取消，松手或键盘提交 |
| [滚动条](http://127.0.0.1:4319/#scrollbar) `FlowScrollbar` | 包住单个原生滚动容器，给子元素设置高度或最大高度。自动识别横纵溢出；`ref`、`tabIndex`、`aria-label` 和 `onScroll` 留在子元素，`className` 用于外框布局。拖动中 Esc 回到起点；强制颜色模式保留原生滚动条 |
| [浮动面板](http://127.0.0.1:4319/#panel) `FloatingPanel` | 拖动标题左右停靠，Esc 还原，方向键调整。可选 `resizable` 开启调宽和最小化，宽度受定位父容器限制 |
| [跨列看板](http://127.0.0.1:4319/#kanban) `FlowKanban` | 短看板、固定行高，至少一列，卡片 ID 全局唯一。方向键直接移动；拖动期间仅让位，外部释放或 Esc 取消。宿主接受 `onChange` 的新列数组才生效 |
| [虚拟列表](http://127.0.0.1:4319/#virtual) `FlowVirtualList` | `pitch` 固定行高，`rows` 可视行数，`itemKey` 稳定唯一。滚动只渲染窗口和缓冲行，键盘定位已选时查找一次。内容为非交互节点 |
| [时间轴](http://127.0.0.1:4319/#timeline) `FlowTimeline` | `duration` 正整数秒，`cursor` 和 `range` 均在 0 到时长之间。`onSeek` 连续更新游标，区间拖动松手才 `onChange`，缩放不改数值 |
| [嵌套拖拽](http://127.0.0.1:4319/#tree) `SortableTree` | 短树使用全局唯一 ID，`children: []` 表示空分组；拖至分组中央插入首项，上下边缘放在组前后。`magnetic` 支持原行横拖改变一级、悬停折叠组 440ms 临时展开。方向键排序或改变层级 |
| [卡片展开](http://127.0.0.1:4319/#card) `FlowCard` | 传入标题、非交互封面、详情和 `open`，点击封面请求展开或收起 |
| [浮动输入框](http://127.0.0.1:4319/#input) `FlowInput` | 字符串原样交给宿主，支持原生输入属性、`clearable`、`hint` 和 `error`；清空后保持焦点 |
| [表格](http://127.0.0.1:4319/#basic-table) `FlowTable` | `selection.track` 给已选行加侧边标记，排序时在其他行上方移动。行距独立切换 |
| [曲库工作台](http://127.0.0.1:4319/#table) | 按艺人、风格和关键词筛选，切换密度、排序、跨页勾选，再生成可拖动歌单。可复制整份示例 |
| [弹性分页](http://127.0.0.1:4319/#pagination) `FlowPagination` | `sliding` 让页码在固定按钮间滑动。页码从 1 开始，左右方向键翻页，Home / End 跳到首尾，最多显示五个页码 |
| [即时搜索](http://127.0.0.1:4319/#search) `FlowSearch` | 延迟查询、Enter 立即查询、Esc 清空，输入法组词期间不查询 |
| [组合筛选](http://127.0.0.1:4319/#filters) `FlowFilters` | `ink` 同步描勾、铺开底色；支持计数、禁用，选中时保持按钮位置 |
| [搜索多选](http://127.0.0.1:4319/#multi) `FlowMultiSelect` | `tags` 按选项顺序显示前两个已选标签，剩余项显示数量，朗读保留完整名单。方向键移动焦点，空格切换，Esc 返回 |
| [拖拽排序](http://127.0.0.1:4319/#sort) | 经典 / 磁吸；左右抓取比较倾斜，展开长列表试边缘滚动。触屏长按 260ms 或直接拖手柄；Esc、移出取消，键盘 ↑ ↓ |
| [流动导航](http://127.0.0.1:4319/#nav) | 丝滑 / 拉伸 / 流体，同步实验室目录，本机记住选择；连续快速切换、途中反向 |
| [分段选择](http://127.0.0.1:4319/#tabs) | 横向滑块与纵向导航共享本机偏好，默认拉伸 |
| [折叠面板](http://127.0.0.1:4319/#expand) | `FlowDisclosure spatial` 增加按压下沉和从标题下铺开的反馈，组合多级展开时 Esc 从内向外逐层收起 |
| [按压按钮](http://127.0.0.1:4319/#press) | `FlowButton magnetic` 可选磁性表面，`magnetic="tilt"` 让落指处下沉，按住拖出取消，键盘仍可激活 |
| [日期选择器](http://127.0.0.1:4319/#date) `FlowDatePicker` | `value` 和可选 `min`、`max` 为公历 YYYY-MM-DD（0001–9999，含边界）。方向键、翻月只预览，点选或 Enter 提交，Esc 取消 |
| [时间选择器](http://127.0.0.1:4319/#time) `FlowTimePicker` / `FlowTimeWheel` | 24 小时制，默认 `HH:mm`，`precision="second"` 使用 `HH:mm:ss`。前者带弹层和确认，后者嵌入已有界面 |
| [颜色选择器](http://127.0.0.1:4319/#color) `FlowColorPicker` | `#RRGGBB` 与 RGB 滑块联动，左原色、右预览，确定后回传大写色值；无效输入禁用确认，Esc 取消 |
| [滚轮](http://127.0.0.1:4319/#wheel) `WheelPicker` | 动量滚轮，连续同向拨动、反向制动、按住刹停，方向键微调；可选刻度音 |
| [磁吸滑块](http://127.0.0.1:4319/#slider) `FlowSlider` | 默认整数百分比，指针靠近 25 的倍数时吸附（±2），键盘逐步精调；可切换自由模式 |
| [底部抽屉](http://127.0.0.1:4319/#sheet) `BottomSheet` | 拖动或 ↑ ↓ 换档，锁定后仍能滚动队列，底部操作固定。`depth` 让把手按压变宽、圆角随高度变化，`background` 指定随抽屉后退的内容 |
| [灵动通知](http://127.0.0.1:4319/#toast) `ToastStack` | `depth` 让较早的消息最多退两层；`compact` 默认收拢到最新一条，悬停、聚焦或点按钮展开并暂停整组计时。撤销独立于关闭和清空 |
| [空间弹窗](http://127.0.0.1:4319/#dialog) `FlowDialog` | 默认从触发按钮展开，`fromTrigger={false}` 改为居中淡入。编辑名称后取消可继续编辑或放弃；Esc 先退出最上层确认 |
| [气泡提示](http://127.0.0.1:4319/#tooltip) `FlowTooltip` | 鼠标悬停延迟出现，键盘聚焦立即显示，Esc 隐藏。用 `FlowTooltipGroup` 包住相邻提示，同组共享气泡，切换无需重复等待 |
| [复选框](http://127.0.0.1:4319/#checkbox) `FlowCheckbox` | `checked` / `onChange` 受控；`indeterminate` 显示半选，提交仍以 `checked` 为准。`hideLabel` 只隐藏可见文字，保留 `label` 作为无障碍名称 |
| [右键菜单](http://127.0.0.1:4319/#context) `FlowContextMenu` | 右键、轻点或 Shift+F10 打开，方向键跳过禁用项，Esc 返回 |
| [下拉选择](http://127.0.0.1:4319/#select) `FlowSelect` | `floating="reveal"` 从触发器所在边缘展开浮层。短字符串列表按索引选中，方向键预览，点击或 Enter 提交，Esc 或失焦取消 |

[体验惯性滚轮](http://127.0.0.1:4319/#wheel)：刻度沿滚筒转远时缩小、倾斜和淡出；快拨后减速、重新按住刹停、慢拖就近吸附、越界时有阻力。开启减少动态效果后使用平面刻度，不追加惯性或越界位移。
拖动中的高亮仅预览经过的刻度；松手提交目标索引，触控板细滚动停下后提交。确认值由宿主 `value` 决定。
惯性距离随质量增加、阻尼降低而加长。用近似速度拨动，对比 A 短滑、B 适中、C 长滑。示例使用 `kinetic`，额外滑行最多 20 格；组件未传该属性时最多 12 格。调参不会重新提交选项。

### 对比与收藏

每个示例都可从「预览」切到「手感对比」。A/B/C 和自定义参数共用一条时间轴，支持 0.25×、0.5×、1×、暂停、拖动定位和同步重播。切回预览保留示例状态。系统减少动态效果下只手动定位。

动效调节面板的小图展示前 800ms 响应。对比页从静止移动 100px，展示前 1200ms，每 5ms 采样，速度按位移差估算；回弹曲线只显示越过目标的距离。它们是理论曲线，并非设备帧率或手势速度实测。

「手感收藏」将命名的基础参数和组件专属开关保存在本机，应用时按当前示例计算实际参数。删除收藏不影响正在使用的参数。

动效调节里的「复制分享链接」带有当前示例、主题、材质和动效参数，不带示例数据。分享页不覆盖本机外观与物理参数。「复制应用入口」生成带样式和配置的 `FlowRoot`。

预览下方「实测帧间隔」采集 5 秒浏览器绘制回调，显示中位数、P95 和超过中位数 1.5 倍的间隔数。曲线取参考点前 1.5 秒的 DOM 位置、差分速度及进入 ±1px 后保持至少 100ms 的时间；减少动态时只测间隔。采样有额外开销，不能推断硬件刷新率、实际丢帧数或输入到屏幕的完整延迟。

## 在其他 React 项目里使用

`FlowSidebar` 可用 `mode="overlay"` 悬浮展开、`"push"` 推动正文或 `"fixed"` 固定。
把图标旁文字标记为 `data-rail-label`，图标按钮保留可访问名称。宿主可传 `compact` 让窄屏改用整宽导航。

默认用组件专属参数：输入、选择等微交互更轻快，抽屉更有重量，未单独调校的组件沿用基础值。`adaptive: false` 使用统一参数。曲线标注当前组件的刚度 / 阻尼 / 质量，滑杆和复制配置保留全局基础值。

实验室右上角调色盘提供八套主题和自定义强调色。复制示例时附带当前外观。
宿主可在任意容器使用 `style={themeStyle({ palette: "ocean", dark: true, accent: "#42c8ff" })}`。
`palettes`、`themeStyle` 从组件包导出；颜色只作用于容器后代，不写全局偏好。已有品牌可继续仅使用 CSS 变量。
整页换肤时，在点击回调中调用 `changeTheme(() => setTheme(next), "reveal", { x: e.clientX, y: e.clientY })`。
可选 `fade` 或 `instant`。连续切换以最后一次为准，减少动态或缺少视图过渡时直接应用。实时取色用即时模式。

### [外观设置](http://127.0.0.1:4319/#appearance)（0.12 起）

```tsx
import { FlowProvider, FlowAppearance } from "@flowkit-ui/react";
import "@flowkit-ui/react/style.css";

export function Settings() {
  return <FlowProvider storageKey="example.appearance">
    <FlowAppearance />
    {/* 需要应用外观的业务页面也放在这里 */}
  </FlowProvider>;
}
```

- `defaultAppearance?: Partial<FlowAppearanceValue>`：传 `{}` 即开启独立容器，初始为极光浅色、实体、B、扩散。省略时也可单独指定 `storageKey` 开启。旧入口不主动换肤。新作用域内 `config`、`material` 只作初值，`defaultAppearance` 优先。
- `storageKey?: string`：按应用和账号分配唯一非空键。挂载后读取本机偏好，用户操作后保存，存储不可用则仅使用内存。不保存业务数据。浏览器间同步、服务端设置由宿主管理。
- `appearance: FlowAppearanceValue` 配 `onAppearanceChange(next)`：受控值包含 `theme: FlowTheme`、`material: FlowMaterial`、`config: FlowConfig`、`effect: ThemeEffect`，不与本机记忆或初值混用。用 `useState(defaultAppearance)` 保存草稿，把 `<FlowAppearance inline />` 放入已有容器；确认才保存，取消恢复。`useFlowAppearance()` 读取当前作用域的 `value`，`update(patch)` 按顶层字段请求更新。动态外部设置直接更新受控值。
- `FlowAppearance` 默认弹出，`trigger?: ReactNode` 仅传文字或图标，`inline` 默认 `false`。关闭弹层不撤销已即时生效的更改。可独立组合 `FlowThemePicker`（配色、强调色、换肤效果，`children` 插入额外设置）、`FlowThemeToggle`（`children` 可替换图标）、`FlowMotionPicker`（`label?: string`）和 `FlowMaterialPicker`（`inline?: boolean`）。都需启用外观作用域，内置文案跟随 `locale`。仅最外层 Provider 播放整页换肤，内嵌预览即时生效。

### 切换控件材质

在[实验室](http://127.0.0.1:4319/#press)顶部点「材质」可连续比较 `solid` 柔和实体（默认）、`glass` 液态玻璃、`ceramic` 陶瓷、`metal` 缎面金属和 `matte` 哑光。「代码」页会带上当前选择。

在宿主已有的 `FlowProvider` 内，给应用根容器设置 `data-flow-material="ceramic"` 即可。最近的容器优先，局部用 `solid` 恢复默认。动态切换示例：

```tsx
import { useState } from "react";
import { FlowButton, FlowSelect, materials, type FlowMaterial } from "@flowkit-ui/react";
import "@flowkit-ui/react/style.css";

function MaterialDemo() {
  const [material, setMaterial] = useState<FlowMaterial>("solid");
  return (
    <section data-flow-material={material}>
      <FlowSelect label="材质" floating="reveal"
        items={materials.map(([, label]) => label)}
        value={materials.findIndex(([id]) => id === material)}
        onChange={i => setMaterial(materials[i][0])} />
      <FlowButton>当前材质</FlowButton>
      <div data-flow-material="solid"><FlowButton>默认材质</FlowButton></div>
    </section>
  );
}
```

`materials` 每项依次为标识、中文名、英文名。材质随 DOM 继承，挂到容器外的浮层需在其挂载点同步设置属性。宿主自行决定是否保存用户偏好。无需修改 `FlowProvider` 或按材质更换组件 `key`。

材质按操作部位生效：按钮、分段选择、开关、滑块、复选框、滚轮、筛选和标签等使用受光面；输入、搜索和数值读数使用凹槽；卡片、弹窗、抽屉、菜单和通知只调整边缘与投影。表格正文、列表文字、菜单预览和图片保持原有内容背景。

### 本地安装

React 19、React DOM 19、Motion 12，ESM。可用本地安装包验证尚未发布的版本。

```sh
# 在 FlowKit 根目录
npm pack

# 在目标项目中，使用 npm pack 输出的实际文件路径，例如：
npm install motion@12 /path/to/flow-kit/flowkit-ui-react-0.11.0.tgz
```

团队项目可将 tarball 放入项目自己的 `vendor/` 再用相对路径安装。升级时打包新版本并更新宿主锁文件。

**手动接入 Agent 规则。** [AGENTS.md](AGENTS.md) 随安装包分发。不使用 `init` 时，可把下列内容合并到宿主根目录的 `AGENTS.md` 或工具读取的项目规则文件中：

```md
新增、修改或审查 UI（含测试页面和示例）前，先读取并遵守 `node_modules/@flowkit-ui/react/AGENTS.md`。
优先复用已有组件，再组合或扩展。确需自研时参考最相近的组件，遵循「响应快、过程连续、收尾稳定」。
先体验对应演示或查看源码。弹窗进退场、下拉与列表及可预览表格的共享高亮、按钮按压回弹都是默认要求。自研也要实测连续反向、取消恢复，说明未测项。
```

若 Agent 无法访问依赖目录，将规则正文合并到宿主规则中，升级 FlowKit 时同步更新。保留宿主原有规则。

```tsx
"use client";
import { useState } from "react";
import { FlowProvider, FlowSelector, presets } from "@flowkit-ui/react";
import "@flowkit-ui/react/style.css";

export function Quality() {
  const [value, setValue] = useState(1);
  return (
    <FlowProvider config={presets.B}>
      <FlowSelector label="音质" items={["标准", "高清", "无损"]}
        value={value} onChange={setValue} />
    </FlowProvider>
  );
}
```

组件由宿主控制，均放在 `FlowProvider` 下。`SortableList` 需要唯一稳定的字符串 ID，同一列表行距固定，默认中档为 80px，适合短列表同层排序。嵌套、虚拟滚动、变高行、自动保存及业务校验不在此组件内。通过父级 CSS 变量 `--flow-accent`、`--flow-surface`、`--flow-border`、`--flow-soft` 适配品牌。实验室专用样式与音乐封面不进入组件包。

### 数据组件

- `FlowSearch` 的 `value` / `onChange` 表示正在输入的原文；`onSearch` 只在编辑停顿（`delay` 默认 250ms）、回车或清空时调用。外部设置 `value` 不自动查询。宿主负责规范化、取消旧请求和拒绝过期响应。
- `FlowFilters` 与 `FlowMultiSelect` 使用唯一稳定的 `FlowOption.id`，受控 `value` 是 ID 数组。宿主定义空选择和多条件的关系。多选弹层的全选只改动可见且可用的选项，传 `name` 后可用 `FormData.getAll(name)` 读取已选的可用项。
- `FlowTable` 默认本地模式。先由宿主过滤并重置页码，再由组件按 `column.compare` 对全部传入行排序，最后按 `pagination={{ page, pageSize, onChange }}` 切页；`cell` 仅格式化。排序后请求回到第一页。`compact` 缩小行距。`selection.selectAll` 启用三态本页全选，跳过 `selection.disabled(row)`，保留其他页和筛选外的 ID。删除数据时由宿主清理失效 ID。
- 服务端模式给 `pagination` 增加 `total`，`rows` 只传当前页，组件不再排序或切片。给可排序列传 `sortable: true`，用 `sort: FlowSort | null` 和 `onSortChange({ id, descending })` 控制排序。由宿主一次更新排序和页码，处理过期请求。`loading` 时隐藏旧行、禁用排序和分页。独立 `FlowPagination` 仍可直接使用，页码从 1 开始。
- `SortableTree` 可传 `collapse={{ ids, onChange }}` 控制折叠分组。拖动以可见行定位，提交时移动完整子树。预览展开仅在本轮拖动内生效；松手只请求展开目标所在路径，取消不改变宿主状态。曲库的「生成歌单」复制跨页选中的曲目，后续整理独立于表格，只在当前示例内有效。

### 浮层与提示

- `FlowDialog` 用 `open` 受控，可省略 `trigger` 由外部打开。`BottomSheet` 用 `snap`（0 关闭、1 半高、2 全高），`maxHeight` 默认 620px、上限为视口高度的 86%，`halfRatio` 默认 0.5，限制为 0.25–0.8，短屏为操作区保留空间。
- `BottomSheet depth` 在全高时支持从内容顶部开始向下触摸拖动，最多退到半高，不会直接关闭。已滚动列表先走原生滚动，回顶后再次下拉才接手。景深只作用于显式传入的 `background`，不修改页面根节点。系统减少动态时关闭景深、拉伸和惯性。
- 两者可传 `footer` 固定操作。`dismissible={false}` 屏蔽遮罩、Esc、内置关闭按钮及下甩关闭，此时宿主须提供可用的退出操作。关闭请求不是确认，草稿和保存结果由宿主管理。
- `ToastStack` 接收 `FlowToast[]`，每条消息使用唯一稳定 ID。`tone` 支持 `info / success / error`；`duration` 以毫秒计，默认常驻，鼠标悬停、焦点在内或文档隐藏时暂停。超时、横划和关闭按钮只调用 `onDismiss(id)`；`action: { label, onClick }` 由宿主执行并决定是否移除消息。
- `FlowTooltip` 接收 `text`、`delay`（默认 320ms）及 `placement`（`top` 或 `bottom`）。单个子元素需可聚焦并透传 `aria-describedby`。气泡只做辅助说明，不放交互操作。
- `FlowContextMenu` 自带触发按钮，子内容不要嵌套按钮。`items` 每项有 `id`、`label`，可选 `icon`、`disabled`、`danger`；只有激活可用项才调用 `onSelect(id)`。危险操作仍由宿主确认。
- 气泡和菜单使用浏览器 Popover 顶层并在视口边缘翻转或收窄。不支持该 API 时使用固定定位，受宿主裁剪和堆叠上下文限制。

### 表单接入

受控值来自宿主。先在提交入口用 `new FormData(event.currentTarget)` 取值，再进入等待状态；禁用字段不参与提交。由宿主处理去重、保存、错误与草稿重置。

- `FlowButton` 默认 `type="button"`，表单提交需显式设置 `type="submit"`。`loading` 禁用按钮并保留宽度；`variant` 有 `primary / secondary / ghost / danger`。纯图标用 `iconOnly`（默认关闭）并提供 `aria-label` 或 `aria-labelledby`，例如 `<FlowButton iconOnly size="small" aria-label="下一页" onClick={next}>›</FlowButton>`。
- `FlowInput` 的 `ref` 指向原生输入框，`showCount` 按 `maxLength` 的 UTF-16 单位计数。业务校验与组合输入仍交给宿主。
- [FlowSwitch](http://127.0.0.1:4319/#switch) 默认点按，`draggable` 跟手拖动，`draggable="elastic"` 增加圆点拉伸、两端吸附感和底色渐变。拖动只预览，松手按原始位移是否过半请求更新；开启时才提交 `name` 对应的 `value`（默认 `on`）。
- `FlowSwitch size` 默认继承。`mini / small / medium / large` 的可见轨道为 28×16 / 34×20 / 44×24 / 56×32px；点击高度至少 24px。滑钮行程为轨道宽高之差，换档取消未完成的拖动。
- `FlowSelect items` 以索引受控。传 `name` 后默认提交选中文字，可用 `formValue` 提交稳定标识。`value={-1}` 显示 `placeholder`；未选中及 `disabledIndices` 中的选项不提交。键入前缀只预览，Enter 确认。
- 动态单选用 `options: FlowOption[]` 或为业务对象提供 `getValue`、`getLabel`，可选 `isDisabled`、`getGroup`、`renderOption`。字符串 ID 唯一、稳定，未选择用 `null`；`clearable` 清空回传 `null`。表单默认提交 ID，`formValue` 可覆盖。`searchable` 按文本搜索，分组按连续同名项显示，插槽不嵌套交互控件。
- `FlowMultiSelect` 默认开启 `searchable`、`selectAll`。`maxSelected` 统计全部已选 ID，包括筛选外和禁用项；全选会超限时禁用，不截断。`renderTag` 自定义标签，不替换朗读文本。
- `FlowAutoComplete` 默认按文本包含匹配。`filter(option, query)` 自定义，远程查询用 `filter={false}`。`onSearch` 只接收输入，选中同时触发 `onChange(label)` 和 `onSelect(id)`。宿主管理 `loading`、`error`、`empty` 与请求取消，等待和失败时不能选旧结果。
- `FlowNumberField` 的 `prefix` / `suffix` 放单位。`format(value)` 优先于 `precision`（0–100），只改变失焦显示，编辑与提交保留原值。开启 `allowEmpty` 后空白确认回传 `null`，从空值增加时取 `min`。步长、范围、校验约束不变。
- `FlowNumber` 继承字体、字重和颜色。字号随所在容器的尺寸或组件 `size` 变化，mini / small / medium / large 对应 12 / 13 / 14 / 16px。未指定尺寸的普通文本环境继承父级字号。用 `className` 或 `style` 覆盖，例如 `<FlowNumber value={total} style={{ color: "var(--brand)", fontFamily: "monospace", fontSize: 32 }} />`。正文混排可用 `fontSize: "inherit"` 始终跟随父级。
- 只读 `FlowNumber`：`<FlowProvider defaults={{ number: { mode: "roll", duration: 400 } }}><FlowNumber value={total} precision={2} prefix="¥" /><FlowNumber value={price} mode="instant" /></FlowProvider>`。组件 > 最近 Provider > 默认值，逐项继承。`mode` 默认 `count`，`duration` 毫秒默认 400；`grouping` 默认 true，`signed` 默认 false。`precision` 固定 0–20 位，省略时最多 20 位。`prefix` / `suffix` 为组件字符串属性；可传 `style={{ display: "inline-block", minWidth: "9ch" }}` 预留宽度。
- `value: number` 非有限时显示 `—`，无提交事件。首屏、离屏、减少动态效果和零时长直接显示目标。滚轮分别过渡各位，符号和位数立即更新；读屏和选取使用格式化目标。需要自定义布局时，`const { ref, text, target, display } = useFlowNumber(value, options)`，把 `ref` 接到显示容器；`text` 是动画文本，`target` 是格式化目标，`display` 是中间数值。Hook 在 roll 下也提供连续数值，逐位绘制由组件负责。宿主保留精确原值，提交、计算和精确复制直接用原值；交易价格等敏感读数用 `instant`。列表用稳定记录 ID 作 key。
- `FlowCalendar` 内嵌单日或 `range` 区间，和 `FlowDatePicker`、`FlowDateRangePicker` 共用 `min`、`max`、`disabledDate(date)`、`shortcuts=[{ label, date }]`。日期是 `YYYY-MM-DD`；禁用检查针对端点，区间内部是否允许跨越由宿主校验。快捷日期按单次选日处理。
- `FlowSlider` 的 `min / max / step` 默认 `0 / 100 / 1`，要求递增整数范围且正步长可整除跨度，宿主值应落在有效步点上。`marks` 只保留有效步点，指针在跨度 2% 内吸附；`snap="progressive"` 在宿主接受刻度后将脱离半径放宽到 3.5%，最近刻度改变时重新判断。`snap={false}` 关闭吸附。键盘始终按步长精调。`formatValue` 只变更读数与朗读，提交值始终为原始整数。

行内按钮、链接、表单控件等保留自身操作。自定义交互区可标记 `data-no-drag` 排除拖拽。

[拖拽排序](http://127.0.0.1:4319/#sort) 让卡片弹性浮起、横拉微倾、落点跟随。拖出列表时落点淡出，松手取消；倾斜与边缘阻力只影响外观。

### 跨系统接入标准

普通场景优先成品；已有菜单或统一提交时用受控编辑器。动态列表按稳定 ID 选择，展示文字与提交值分离。组件处理交互和预览，宿主管理草稿、权限、精度、请求、过期结果及最终确认。新增能力按需启用，保留旧接口与默认值。新增、修改和评审时一律按 `AGENTS.md` 检查组合用法、国际化、键盘、取消、异常、示例和兼容性。

实验室中切换「进阶组合」或「容器组合」，实时参数会同步到「代码」。展开「API 与接入参数」查看公开属性、事件、可提取的默认表达式和相关案例。API 数据仅在实验室加载，宿主包不依赖文档生成器。

```tsx
<FlowProvider config={presets.B} locale="zh-CN" size="medium" material="glass"
  defaults={{
    select: { searchable: true, floating: "reveal" },
    multiSelect: { selectAll: false },
    numberField: { wheel: false },
    timePicker: { precision: "second", loop: true },
  }}>
  <App />
</FlowProvider>
```

- 显式属性优先，嵌套 Provider 逐项继承。根默认 `presets.B`、`zh-CN`、`medium`。`en-US` 切换内置文案和读屏标签；业务文字、日期格式、时区与数值精度归宿主。修改时间精度时同步传匹配的时间字符串。`useFlowSettings()` 可读取当前语言、尺寸、默认项和物理配置。
- `FlowSize` 为 `mini / small / medium / large`，单行基准高度分别为 **24 / 28 / 36 / 44px**，按钮直属 SVG 为 14 / 16 / 18 / 20px。桌面密集表格可用 `mini`，触屏建议 `large`。长文本和自定义内容可撑高控件。升级时注意旧档位也已缩小，移除宿主写死的高度和内边距，保留 `FlowButton size="regular"` 作为 `medium` 别名。
- 实验室右上角「主题设置 → 控件尺寸」与示例上方四档按钮同步，分享链接和复制代码包含当前尺寸。`FlowAppearance` 已内置 `<FlowSizePicker />`，可在外观作用域内单独用 `label?: string` 配置标题。`FlowAppearanceValue.size?: FlowSize` 兼容旧偏好，默认继承，根默认为 `medium`。切换只更新外观；受控模式通过 `onAppearanceChange` 交给宿主保存或取消。可从包导入 `sizes`。
- 普通调用用 `<FlowProvider size="small">…</FlowProvider>`，局部可嵌套。组件显式值优先于最近的 Provider。启用外观时，当前外观中的 `size` 优先于同层 Provider 的后备尺寸。动态切换请始终传尺寸，保留 `display: contents` 样式边界。切换不主动提交业务值，原有失焦校验仍生效。
- 可单独传 `size`：`FlowButton`、`FlowInput`、`FlowSearch`、`FlowAutoComplete`、`FlowSelect`、`FlowMultiSelect`、`FlowNumberField`、`FlowSwitch`、`FlowCheckbox`、`FlowSlider`、`FlowRangeSlider`、`FlowRate`、`FlowFilters`、`FlowTransfer`、`FlowUpload`、`FlowCascader`、`FlowTreeSelect`。`FlowInput` 的数字 `size` 仍传给原生输入；`mini / small` 标签同行，其余浮动。
- `FlowSelector`、`FlowDisclosure`、`FlowTabs`、`FlowSteps`、`FlowDock`、`FlowContextMenu`、`FlowCommand`、`FlowPagination`、`FlowTable` 同样支持 `size`。表格 `compact` 进一步减少行内留白，`pagination.size` 可覆盖表格尺寸，`pageSize` 只控制条数。`FlowDialog` 和 `FlowPopover` 内置按钮用 `triggerSize`，弹窗 `size` 仍表示宽度。
- `FlowDatePicker`、`FlowDateRangePicker`、`FlowCalendar`、`FlowTimePicker`、`FlowTimeWheel`、`WheelPicker`、`FlowColorPicker` 支持 `size`。滚轮每行 28 / 34 / 42 / 50px，字号 12 / 14 / 16 / 18px。刻度值、时间精度和业务确认保持原契约。
- `FlowButton` 的 mini 单行表面高 20px，点击区至少 24px。`FlowDialog` 未指定宽度时按所在 Provider 取 320 / 360 / 420 / 480px，受视口限制；显式 `size` 优先，`triggerSize` 只影响入口。
- `FlowSkeleton`、`ToastStack`、`SortableList` 接受 `size?: FlowSize`，默认继承。自定义占位可使用 `--fk-control-height`。切换尺寸不重置加载或通知计时。排序行距 48 / 60 / 80 / 96px，显式 `pitch` 优先，行距变化取消拖动预览并保留阅读位置，不触发 `onChange`。
- `SortableTree`、`FlowKanban`、`FlowDashboard` 默认继承，也支持 `size?: FlowSize`。树行高 32 / 40 / 50 / 60px，看板卡片高 32 / 40 / 50 / 60px，卡片间距 8px。拖动中换档会取消预览，保持宿主的顺序与分组。看板自定义内容须适配所选行高。
- `FlowPages`、`FlowGallery`、`FloatingPanel`、`FlowTimeline`、`SplitPane`、`BottomSheet` 支持 `size?: FlowSize`，控制内置按钮、图形或间距。分栏比例、窗口宽度、时间值和抽屉停靠点保持独立。自定义子控件通过 Provider 或自身属性设置。`FlowIconMorph` 接受四档（14 / 18 / 24 / 30px）或明确的像素数。
- `FlowThemePicker`、`FlowMotionPicker` 和 `FlowSizePicker` 的 `size?: FlowSize` 只控制编辑器自身显示，默认继承。`FlowSizePicker` 的选中项始终来自最近的外观设置。
- `FlowVirtualList` 按 `size` 取 28 / 34 / 44 / 52px 行距，显式 `pitch` 优先。`FlowCard` 的标题和封面、`FlowIsland` 的触发器、`FlowImagePreview` 工具按钮、`FlowThemeToggle` 和 `FlowMaterialPicker` 可用 `size`。`FlowAppearance` 的弹出按钮用 `triggerSize`。
- `FlowTooltip`、`FlowScrollbar` 和 `SwipeActions` 也接受 `size?: FlowSize`，默认跟随所在区域。气泡尺寸独立于触发器，纯图标触发器用 `FlowButton iconOnly`。横纵滚动条静止粗细为 2 / 3 / 4 / 6px，抓取区保持 14px。滑动操作展开宽度为 64 / 72 / 88 / 104px，换档不执行操作。
- `FlowPopover` 用 `trigger` 或已挂载的 `anchor` ref，外部锚点由宿主处理打开和可访问属性。`placement` 默认 `bottom`，支持 `top / left / right`，空间不足时反向或上下避让。`FlowDialog` 的 `title` 替换可视标题，`label` 保留读屏名称；`size` 支持 `small / regular / large` 或像素宽度。
- `BottomSheet` 默认 `0 / 1 / 2`；传 `snapPoints={[0.4, 0.7, 1]}` 后 0 关闭、1 起按档位对应最大高度的比例。至少两档、正数严格递增、末项 1，与 `halfRatio` 互斥。最小档位需为标题和底部操作留足空间。
- `FlowContextMenu` 用 `group`、非交互 `content` 和 `shortcut`。仅菜单打开且焦点在其中时响应快捷键，修饰键依次为 `Control+Alt+Shift+Meta`，例 `Control+Shift+K`；保留方向键、Home、End、Tab 和 Esc。

以下交互由宿主按需开启：

- `SortableList magnetic` 只调整视觉吸附与让位；`visibleRows={4}` 超过四行时启用内部滚动，仍按等距、非虚拟列表设计。
- `FlowSelector indicator="stretch"` 还支持 `slide`、`liquid`。分组目录可将 `FlowIndicator` 放在相对定位容器内，传 `value`、`variant`、`vertical` 和背景类名；唯一的 `button[aria-pressed=true]` 与滑块应共享定位父级。
- `WheelPicker kinetic` 开启动量版。`loop` 可独立开启双向循环，返回原数组索引。`onTick` 仅用于途经刻度的即时反馈，减少动态时跳过；选中仍由 `onChange` 提议、宿主 `value` 确定。
- 普通表单用 `FlowTimePicker`，只在确定且有改动时回传；Esc 或点外部丢弃草稿。已有菜单、抽屉或统一保存按钮时用 `FlowTimeWheel`。两者的 `loop` 默认关闭，开启后各列独立循环，秒从 59 到 00 不改变分钟。时间是一天中的时刻，不是时长。

```tsx
// 在已有菜单中：打开时从已保存时间初始化 draft，取消时丢弃。
const [draft, setDraft] = useState("08:00:00");
return <>
  <FlowTimeWheel label="提醒时间" precision="second" loop value={draft} onChange={setDraft} />
  <FlowButton onClick={() => save(draft)}>确认提醒</FlowButton>
</>;
```

[底部抽屉](http://127.0.0.1:4319/#sheet) 顶部可继续拉伸，遮罩随高度变化。停稳后松手就近停靠，快甩时速度最多额外推动半个抽屉高度。

[磁吸滑块](http://127.0.0.1:4319/#slider) 在靠近刻度时放大刻度、抬起气泡，吸附期间滑块仍有少量弹性位移。数值按 ±2 吸附，键盘逐点精调。

[灵动通知](http://127.0.0.1:4319/#toast) 横划时后续通知先向上靠拢，短拖松手复位，有效划动沿原方向退出。

[空间弹窗](http://127.0.0.1:4319/#dialog) 从触发按钮的实际尺寸展开，内容保持原尺寸，遮罩同步淡入淡出。

[流动下拉框](http://127.0.0.1:4319/#select) 由一块高亮连续跟随鼠标，在选项内轻微偏移，键盘操作时对准行中心。勾选和按钮文案只跟随已确认的值。
传入 `floating` 切换为浮层，触发按钮位置固定，视口下方空间不足时向上展开。浮层在组件内部，注意父容器裁剪。

`FlowInput` 设置 `error` 仅显示错误；主动提交被拒时递增 `rejection` 才会轻抖。校验通过可传 `success`，编辑时由宿主清除。

## 只复用 Skill

不需要 Node.js。把 `skills/flow-interaction` **整个目录**复制到目标项目的 `.opencode/skills/` 下，保留 `references/`。也可以让多个项目共用同一份 clone：在 OpenCode 配置的 `skills` 数组中加入本仓库 `skills` 目录的绝对路径。例如：

```json
{ "skills": ["~/work/flow-kit/skills"] }
```

合并进现有配置，使用 `@flow-interaction` 调用。共享目录随仓库更新；项目专属业务约束留在项目自己的 Skill 里。[OpenCode Skills 文档](https://opencode.ai/docs/skills/)

## 兼容与升级

当前为 0.x 公开包。以包根导出的组件、类型、`style.css`、公开 `--flow-*` 主题变量与 `data-flow-material` 为接入边界。内部 `.fk-*` 类名、DOM 层级、实验室路由和测量脚本不作为宿主 API。不要从 `lib/` 深层导入。

- 0.x：补丁版只修复问题；次版本可引入新能力，破坏性变更要列出迁移方式。升级前固定旧 tarball 和锁文件，用实际宿主验证后再替换。
- 1.0 起：新增可选能力走次版本；移除导出、改变受控值类型或提交时机走主版本，先提供弃用说明和替代示例。
- 宿主持有已确认状态。预览不触发持久化，受控回调表示请求变更。升级验收要覆盖拒绝更新、Esc、键盘、触摸取消、减少动态、局部材质与焦点恢复。业务页面自行验证真实请求和精度。

## 维护者发布

首次设置：保留 Gitee 的 `origin`，将 GitHub 公开仓库添加为 `github` 远程，先推送含 `.github/workflows/publish.yml` 的 `master`。在 npm 包 Settings 的 Trusted Publisher 中选择 GitHub Actions，填写 GitHub 所有者、仓库名及 `publish.yml`，环境留空，允许直接 `npm publish`。无需保存 npm Token。

发布前先提交改动，确认工作区干净。以下在同一终端执行，新增功能时把 `patch` 改成 `minor`：

```sh
npm version patch
tag="v$(node -p "require('./package.json').version")"
git push origin master "$tag"
git push github master "$tag"
```

只有推到 GitHub 的 `v主.次.补丁` 标签才触发。版本必须与包一致。构建和 Chromium 测试通过后上传安装包，使用 npm 可信发布，再生成 GitHub Release。npm 接收后仍可能有自动审核。若仅 Release 失败，在 Actions 中重跑失败的任务即可。

## 验证

```sh
npm run build
npx playwright install chromium
npm test
npx playwright install firefox webkit
npm run test:browsers
```

`npm test` 包括 Chromium 交互回归和代表性画布的自动无障碍扫描。`test:browsers` 在三个浏览器引擎上运行路线专项用例。自动检查不代替读屏、真机和实际输入延迟评审。

生产构建后，用 `npx vite preview --port 4320 --strictPort` 启动静态站，在另一终端分别执行：

- `node scripts/interaction-bench.mjs --drag-only`：测量排序页空闲开销、首次位移、拖动间隔和跟手偏差。移除参数可追加路由循环。性能采样期间避免并行运行其他测试。
- `node scripts/host.mjs`：创建临时宿主，安装实际打包产物，采集各默认示例代码，严格类型检查、构建并逐页挂载，再统计代表组件的 gzip 大小（含 Provider，不含 peer 依赖；公共 CSS 单列）。可用 `FLOWKIT_PREVIEW_URL` 指定本地实验室地址。

已有 Chromium 可以通过 `PLAYWRIGHT_CHROMIUM_EXECUTABLE` 指向其可执行文件。`lib/` 为组件 JS 和类型声明，`dist/` 为实验室静态站点；两者均可重新生成。
