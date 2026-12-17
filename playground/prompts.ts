const setup = `先检查 React、Motion 和已有 UI 封装，按项目的包管理器安装或升级 @flowkit-ui/react（至少 0.12.0）及 motion@12。
在宿主根目录运行 npx @flowkit-ui/react init --agent=all --dry-run，检查变更后运行 npx @flowkit-ui/react init --agent=all。
阅读宿主规则、node_modules/@flowkit-ui/react/AGENTS.md 和 flow-interaction Skill，保留宿主约束，将入口示例合并到真实应用，不要重复包裹 Provider。`;

const review = `运行 npx @flowkit-ui/react check，逐项复核。用浏览器实际验证键盘、窄屏、减少动效、取消和失败路径。报告已验证的操作、最终状态、未覆盖项和保留自研控件的原因。
参考：https://toolj.top/flowkit/ · https://github.com/dzjbet/flow-kit`;

export const prompts = [
  {
    label: "全面重构",
    hint: "适合新项目或整站迁移。发送前补充业务范围、品牌要求和不能改动的流程。",
    text: `请使用 FlowKit 统一本项目的 UI 和交互。先梳理页面、共享布局和核心业务路径，再分阶段实施，不要只提供方案或替换几个表面控件。

${setup}

1. 先列出各页面的入口、导航、滚动容器、表单、浮层、异步反馈和退出后的焦点。选择一条核心任务打通后，再逐页推广。
2. 复用 FlowProvider，入口加载 @flowkit-ui/react/style.css。保留品牌和信息层级，统一语义色、间距、圆角、受光方向和材质。默认采用 B 档丝滑弹簧。用 FlowAppearance 接入配色、明暗、材质与动效；按账号隔离偏好，已有设置页用内嵌受控草稿。
3. 优先复用现有组件，再组合或扩展。确需自研时说明能力缺口，并沿用最接近组件的按压、跟手、转向、落点、取消与键盘行为。
4. 按下立即反馈；弹层从触发点展开，关闭保留退场并恢复焦点；列表使用共享高亮，悬停只预览；展开时相邻内容让位；拖拽直接跟手、释放吸附，连续操作能反向。返回时保留阅读位置。
5. 核对加载、空数据、禁用、错误和重试。保留业务逻辑、数据精度、权限、接口和提交时机。动态数据按稳定 ID 识别，预览不能提交，动画不能替代真实结果。
6. 逐页验证从入口到确认、取消和返回的完整操作，发现遗漏继续修复。

${review}`,
  },
  {
    label: "精简接入",
    hint: "适合目标已明确的页面或模块。补充页面路径和一条需要打通的操作。",
    text: `请用 FlowKit 重构指定范围，按完整操作路径实施，不要只替换按钮和输入框。

${setup}

统一主题、材质、弹簧、布局层级和操作反馈。优先复用，再组合，最后自研。覆盖弹层进退场、列表跟随高亮、加载、提交、取消与返回焦点，保留现有业务逻辑和数据精度。

${review}`,
  },
  {
    label: "日常开发",
    hint: "适合已接入的项目。把这段附在功能需求或修复说明后面即可。",
    text: `请按项目 AGENTS.md 和 flow-interaction Skill 实现本次需求。沿用现有 FlowProvider、品牌、主题、材质和动效，优先复用 FlowKit 组件，保持完整操作路径一致。预览不提交，不改变业务规则。完成后运行 npx @flowkit-ui/react check，实际验证成功、取消、异常、键盘和窄屏路径，说明结果及未测项。`,
  },
];
