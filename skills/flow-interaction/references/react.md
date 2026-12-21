# 在 React 项目中使用 FlowKit

## 默认交互

先体验对应演示或查看源码，按 `SKILL.md` 逐项验证即时反馈、连续反向与取消恢复。实验室、测试页面、可复制示例与宿主共用以下默认值：

- 模态弹窗用 `FlowDialog`，就地设置用 `FlowPopover`。让组件接收 `open` 完成进退场，避免关闭时直接卸载。
- 单选用 `FlowSelect floating="reveal"`，多选用 `FlowMultiSelect`，面板内常驻列表用 `FlowSelector vertical`。
  复用同一块跟随鼠标滑动的高亮，悬停不提交。操作菜单用 `FlowContextMenu`，搜索命令用 `FlowCommand`。
- 操作按钮用 `FlowButton`，保留按压和释放反馈。组件自带触发按钮时只传内容，避免嵌套按钮。
- 沿用宿主配置，减少动态效果时保留焦点和状态反馈。完整规则见 FlowKit 源码或安装包根目录的 `AGENTS.md`。

## 接入与组件契约

先核对宿主的 React、Motion、样式和包管理器。优先使用项目现有能力。
仓库根目录执行 `npm ci`、`npm pack`，将 tarball 安装到宿主项目，保持 React 单实例。
在应用入口引入 `@flowkit-ui/react/style.css`。使用 `FlowProvider` 注入 `config`；
通过 `--flow-accent`、`--flow-soft`、`--flow-surface` 和 `--flow-border` 覆盖颜色。

使用 `config={presets.B}` 起步，按需调整 Motion 弹簧的刚度、阻尼和质量。
用 `FlowProvider size` 全局设置或局部覆盖 `mini / small / medium / large`（单行基准 24 / 28 / 36 / 44px，默认 medium）。表格分页先试 small，触屏优先 large。表单、开关、滑块、分段、菜单、日期时间、表格和分页可单独传 `size`；弹窗和气泡内置按钮传 `triggerSize`。纯图标用 `iconOnly` 加可访问名称。`FlowAppearance` 内置 `FlowSizePicker`，已有主题面板可单独放入；受控草稿保留可选的 `size` 字段。检查旧 CSS 覆盖、切档不提交、开关中点、滚轮选中项、键盘回焦与窄屏。行距和浮层宽度独立处理。
`FlowTooltip`、`FlowScrollbar`、`SwipeActions` 可独立传 `size`。气泡与触发按钮分别检查；滚动条检查横纵滑块粗细并保留抓取区；滑动操作检查展开宽度、Esc 回焦和切档不执行。示例按钮默认继承尺寸，避免固定宽高或写死 `small`。
切换 `mini` 和 `large` 时对照实际字号、图标、行高及嵌套滚动区域。树、看板和仪表盘需验证拖动中换档取消预览。`FlowIconMorph` 显式数字锁定像素；常规调用直接继承。抽屉停靠点、分栏比例、浮窗宽度和时间轴取值仍由宿主管理。外观编辑器 `size` 仅改变自身显示，尺寸选中值由外观作用域提供。
宿主首次接入运行 `npx @flowkit-ui/react init --dry-run` 预览，`init` 落地规则、Skill 与入口示例，按需选择 `--agent=opencode|codex|claude|cursor|all`。合并到已有入口后用 `check` 定位问题，再按真实任务验收。
外观设置使用 `<FlowProvider defaultAppearance={{}}>` 和 `<FlowAppearance />`；可选 `storageKey` 本机记忆，按宿主和账号隔离。已有统一确认用 `appearance={draft}` 和 `onAppearanceChange={edit}` 搭配 `<FlowAppearance inline />`，取消丢弃草稿。局部复用 `FlowThemePicker`、`FlowThemeToggle`、`FlowMaterialPicker inline`、`FlowMotionPicker`；既有品牌不要无条件覆盖。
手感参数在 `packages/motion.ts` 定义。另一个项目不必照搬调参界面或持久化方式。
组件默认按用途调校基础参数，`adaptive: false` 可统一；不要将 `componentPhysics` 的输出再次传入基础配置。
材质通过现有容器的 `data-flow-material` 切换，可嵌套覆盖。使用包导出的 `materials` 和 `FlowMaterial`，默认 `solid`，可选 `glass`、`ceramic`、`metal`、`matte`。沿用当前主题、弹簧与组件实例。
使用宿主品牌或局部 `themeStyle`，强调色与错误、成功等状态颜色分开。仅主动切换整页外观时使用
`changeTheme`。数据密集界面优先 `FlowSidebar` 的 `overlay` 模式，避免临时预览推动表格。

组件均由宿主管理最终业务状态。`FlowSelector` 接索引，`FlowSwitch`、`FlowDisclosure`
接布尔值。`FlowButton` 默认普通按钮，提交时显式指定 `type="submit"`。先取表单数据再禁用，
`loading` 仅用于等待反馈及禁用按钮；宿主负责请求去重、提示、重试与草稿重置。
`FlowSwitch draggable` 松手才请求改值；`draggable="elastic"` 仅改变形变与底色反馈。未开启时不提交。四档轨道为 28×16 / 34×20 / 44×24 / 56×32px，最小点击高度 24px。拖动中点按可见轨道行程验证。
`FlowSelect formValue` 可与展示文字分离。
`FlowButton` mini 检查 20px 单行表面和至少 24px 命中区。核对滚轮实际字号、`FlowSkeleton` 自定义占位和 `ToastStack` 的尺寸；弹窗正文跟随 Provider，`size` 仍指定宽度。`SortableList` 行距按档位为 48 / 60 / 80 / 96px，显式 `pitch` 优先，切档检查拖动取消及阅读位置。
`SortableList` 只支持固定行距、同层、唯一稳定字符串 ID；鼠标拖整行，触屏长按或直接拖手柄，
键盘聚焦手柄按 ↑ ↓。自定义交互区标记 `data-no-drag`。
宿主自行校验、更新、持久化。不要把序号当 ID，不要给内容再套一层排序动画。
`magnetic` 仅改变排序预览，`visibleRows` 限制可视行数并启用边缘滚动。
`FlowSelector` 的 `indicator` 可试 `slide`、`stretch`、`liquid`，以实际可读性选择。
`WheelPicker kinetic` 支持连续拨动，`loop` 双向循环，`onTick` 仅表示经过刻度，不作为值变更事件。
时间表单用 `FlowTimePicker`，确定才回传；已有菜单、抽屉或统一提交时用 `FlowTimeWheel` 直接编辑宿主草稿。
默认 `HH:mm`，`precision="second"` 对应 `HH:mm:ss`。`loop` 让各列独立循环，不进位。时刻与时长不可混用。

`WheelPicker` 与 `FlowSelect items` 适合短选项列表，值为选中索引。动态单选首选 `FlowSelect options`，稳定字符串 ID 与显示文字分离；`clearable` 清空回传 null。多选 `maxSelected` 计入不可见已选项，全选不得截断。远端补全用 `onSearch` 与 `filter={false}`，由宿主处理取消、过期响应和加载失败。
`FlowSlider` 只处理整数，默认百分比，
`snap="progressive"` 会放宽已吸附刻度的脱离范围，方向键仍按单步调整。不用于需要精确输入的价格或金额。
只读统计用 `FlowNumber value={total}`，通过 `FlowProvider defaults={{ number: { mode: "roll" } }}` 统一配置。默认 count 400ms，敏感读数局部覆盖 `mode="instant"`。字号跟随容器或显式 size，正文混排可用 `style={{ fontSize: "inherit" }}`，品牌字体、颜色用 className 或 style。自定义布局用 `useFlowNumber`，绑定返回的 ref；计算、精确复制与提交用宿主原值。验收切档、滚轮字体、连续反向、跨位、离屏恢复与减少动效。
`FlowNumberField` 和 `FlowRangeSlider` 可用小数步长，要求正步长整除区间，受控值在刻度上，缩放后为安全整数。拖动只预览，松手提交，Esc 取消。数字输入的 `wheel` 需显式开启；双端滑块传有序二元组。
`FlowNumberField` 的 `format`、`precision` 只改变失焦显示。开启 `allowEmpty` 时区分 null 与 0。`FlowCalendar` 可内嵌，`disabledDate` 只约束端点，区间内部由宿主校验。
`FlowTabs` 以稳定 ID 选择，`onReorder` 请求新顺序，`onClose` 后由宿主决定后继项。`FlowCommand` 的 `shortcut` 仅在需要全局快捷键时开启，`onSelect` 只接收叶子 ID。
`FlowPopover` 使用非模态浮层，`open` 和 `onChange` 由宿主提供，关闭不等于提交。
已有锚点用 `FlowPopover anchor`，四向定位自动避让。弹窗 `title` 可自定义，`label` 保持读屏名称。菜单项的 `shortcut` 仅在菜单内生效。
`BottomSheet` 的 `snap` 默认 0/1/2（关/半/全）。自定义 `snapPoints` 传严格递增的正比例、以 1 结束，0 关闭，其余从 1 计档。`depth` 只缩放显式传入的 `background`，从列表顶部下拉最多退一档，不直接关闭。
`FlowDialog` 由 `open` 控制；关闭浮层不代表确认操作。`ToastStack` 由宿主管理消息与移除时机。
弹窗和抽屉用 `footer` 固定操作，禁用 `dismissible` 时必须提供明确退出路径。通知的 `duration`
只触发移除请求，`action` 单独处理撤销。`FlowTooltip` 给可聚焦元素补充文本，关键操作不可仅靠悬停。
`FlowContextMenu` 自带触发按钮，以稳定 ID 激活操作；预览、禁用项和关闭都不执行操作。

`FlowInput` 原样回传字符串，保留中文输入法组合和光标位置，业务校验交给宿主。
只有明确提交失败才递增 `rejection`。`FlowSelect floating="reveal"` 贴边展开，键盘和悬停只预览候选项。
`FlowSkeleton` 用于初次加载，实时行情不等占位结束；`FlowIconMorph` 跟随真实状态。
`FlowDashboard` 按稳定 ID 管理短网格草稿；松手只修改草稿，由宿主保存或取消。
`FlowGallery` 的短网格用稳定 ID 选中，null 返回。`FlowIsland` 只展示宿主任务。
两者收起时卸载详情，持续任务与需保留的数据放在外层。
`FlowDock` 和 `FlowButton magnetic="tilt"` 移动视觉层，命中区保持稳定；悬停、方向键预览不执行操作。
`ToastStack depth` 适合新消息追加在末尾的列表，优先保证消息可读和操作可达。
导航与分段默认先试 `stretch`；多级 `FlowDisclosure spatial` 各层独立受控，Esc 由内向外收起。
`FlowTable` 用稳定 ID 维护选择，用原始数据比较，用 `cell` 格式化展示；短表优先用 `selection.track` 跟踪已选行。需要行预览时另用共享高亮跟随指针或键盘焦点，途中反向连续转向，移出保留选中标记，悬停不移动行。
`FlowFilters ink` 固定条件位置，`FlowMultiSelect tags` 只折叠显示，`FlowPagination sliding` 只移动数字。
先过滤，再全量排序，最后分页。本页全选只改变可选择的可见 ID。服务端用独立 `FlowPagination`，或传 `pagination.total` 仅展示当前页，`sort` 和 `onSortChange` 一次请求排序及页码，`loading` 隔离旧行。
不要重复分页。`FlowSearch` 区分输入和查询，宿主处理过期响应。`FlowFilters` 与 `FlowMultiSelect`
使用稳定选项 ID；筛选不丢失不可见项。`SortableTree` 折叠仅改变可见行，移动要保留整个子树。
`SortableTree magnetic` 横向改变一级，悬停临时展开，松手后才请求展开目标路径。
仅用于全局唯一 ID 的短树，宿主仍需验证分组规则。`SwipeActions elastic` 提供越界阻力，滑开仅展示按钮。
`FloatingPanel` 需要有高度的定位容器。`SplitPane` 左栏由百分比控制。`FlowCard` 与 `FlowPages`
使用非交互封面，分别用于就地展开和两视图切换；后者保持两页挂载，宿主负责暂停隐藏页的业务订阅。

`FlowProvider` 支持 `locale`（zh-CN / en-US）、`size`、`material` 和 `defaults`（select、multiSelect、numberField、timePicker）。显式属性优先，嵌套逐项继承。动态切换材质时保持容器稳定，不重挂载控件。
可运行用例：启动仓库的 `npm run dev`，在实验室选择组件和参数，展开「API 与接入参数」，切换到「代码」。
复制后先验证减少动态效果、主题、键盘、数据刷新与取消路径，再逐个页面推广。
