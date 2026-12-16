# 在 React 项目中使用 FlowKit

先核对宿主的 React、Motion、样式和包管理器。优先使用项目现有能力。
仓库根目录执行 `npm ci`、`npm pack`，将 tarball 安装到宿主项目，保持 React 单实例。
在应用入口引入 `@flow-kit/react/style.css`。使用 `FlowProvider` 注入 `config`；
通过 `--flow-accent`、`--flow-soft`、`--flow-surface` 和 `--flow-border` 覆盖颜色。

使用 `config={presets.B}` 起步，按需调整 Motion 弹簧的刚度、阻尼和质量。
手感参数在 `packages/motion.ts` 定义。另一个项目不必照搬调参界面或持久化方式。

组件均由宿主管理最终业务状态。`FlowSelector` 接索引，`FlowSwitch`、`FlowDisclosure`
接布尔值，`FlowButton` 接点击处理函数。异步请求的禁用、提示和重试策略由宿主提供。
`SortableList` 只支持固定行距、同层、唯一稳定字符串 ID；鼠标拖整行，触屏长按或直接拖手柄，
键盘聚焦手柄按 ↑ ↓。自定义交互区标记 `data-no-drag`。
宿主自行校验、更新、持久化。不要把序号当 ID，不要给内容再套一层排序动画。

`WheelPicker` 与 `FlowSelect` 适合短选项列表，值为选中索引。`FlowSlider` 只处理整数百分比，
有刻度吸附，不用于需要精确输入的价格或金额。`BottomSheet` 的 `snap` 为 0/1/2（关/半/全），
`FlowDialog` 由 `open` 控制；关闭浮层不代表确认操作。`ToastStack` 由宿主管理消息与移除时机。

`FlowInput` 原样回传字符串，保留中文输入法组合和光标位置，业务校验交给宿主。
`FlowTable` 用稳定 ID 维护选择，用原始数据比较，用 `cell` 格式化展示；适合短表，悬停不移动行。
`SortableTree` 仅用于全局唯一 ID 的短树，宿主仍需验证分组规则。`SwipeActions` 滑开仅展示按钮。
`FloatingPanel` 需要有高度的定位容器。`SplitPane` 左栏由百分比控制。`FlowCard` 与 `FlowPages`
使用非交互封面，分别用于就地展开和两视图切换；后者保持两页挂载，宿主负责暂停隐藏页的业务订阅。

可运行用例：启动仓库的 `npm run dev`，在实验室选择组件和参数，切换到「代码」。
复制后先验证减少动态效果、主题、键盘、数据刷新与取消路径，再逐个页面推广。
