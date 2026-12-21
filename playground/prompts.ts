const setup = `先检查 React、Motion 和已有 UI 封装，按项目的包管理器安装或升级 @flowkit-ui/react（至少 0.12.0）及 motion@12。
在宿主根目录运行 npx @flowkit-ui/react init --agent=all --dry-run，检查变更后运行 npx @flowkit-ui/react init --agent=all。
阅读宿主规则、node_modules/@flowkit-ui/react/AGENTS.md 和 flow-interaction Skill，保留宿主约束，将入口示例合并到真实应用，不要重复包裹 Provider。`;

const interaction = `动效与交互手感是 FlowKit 的核心。先列出本次范围内所有可交互元素，包括嵌套区域和自研控件。逐类体验对应演示或查看源码，说明参考了哪个操作、什么在动、什么保持稳定。仅换肤或统一加 transition 不足以验收。

按实际场景落实以下反馈，未列出的控件参考最接近的交互：
- 按钮按下立即收紧，释放回弹，按住移出后取消可恢复。禁用和等待时不暗示可重复操作。
- 下拉贴边展开、自然收起。列表、下拉和适合行预览的表格优先用同一块共享高亮跟随指针或键盘焦点，快速跨行也连续滑动，避免逐行切换背景。移出结束悬停预览，保留选中标记；行和命中区不动。
- 弹窗从触发位置展开，关闭完整退场并回焦；导航和页签共用移动指示器；折叠展开时相邻内容同步让位。
- 拖动排序、开关和滑块直接跟手，松手按既有规则吸附或回弹；加载、通知随真实状态自然进退。
沿用宿主动效参数，适度弹性、稳定收尾。中途反向从当前位置和速度转向新目标，不排队重播。保留品牌、权限、精度与业务时机，预览不提交，提交不等动画。减少动态效果时保留即时状态与可见焦点。

参考：https://toolj.top/flowkit/#select · https://toolj.top/flowkit/#press · https://toolj.top/flowkit/#dialog · https://github.com/dzjbet/flow-kit`;

const verify = `用浏览器实测快速划过多项再反向、连续点击、按住移出、弹窗关闭途中重开等适用场景，以及键盘、窄屏、减少动效和失败路径。报告一条“操作 → 预览 → 确认或取消 → 最终值与焦点”，逐项说明已验证的动效、保留或省略的原因和未测项。无法操作时明确说明，不能凭截图判定手感。`;
const review = `运行 npx @flowkit-ui/react check，逐项复核。${verify}`;

export const prompts = [
  {
    label: "全面重构",
    hint: "适合新项目或整站迁移。发送前补充业务范围、品牌要求和不能改动的流程。",
    text: `请使用 FlowKit 统一本项目的 UI 和交互。先梳理页面、共享布局和核心业务路径，再分阶段实施，不要只提供方案或替换几个表面控件。

${interaction}

${setup}

1. 先列出各页面的入口、导航、滚动容器、表单、浮层、异步反馈和退出后的焦点。选择一条核心任务打通后，再逐页推广。
2. 复用 FlowProvider，入口加载 @flowkit-ui/react/style.css。保留品牌和信息层级，统一语义色、间距、圆角、受光方向和材质。默认采用 B 档丝滑弹簧。用 FlowAppearance 接入配色、明暗、材质与动效；按账号隔离偏好，已有设置页用内嵌受控草稿。
3. 优先复用现有组件，再组合或扩展。确需自研时说明能力缺口，并沿用最接近组件的按压、跟手、转向、落点、取消与键盘行为。
4. 核对加载、空数据、禁用、错误和重试。动态数据按稳定 ID 识别，返回时保留阅读位置。
5. 逐页验证从入口到确认、取消和返回的完整操作，发现遗漏继续修复。

${review}`,
  },
  {
    label: "精简接入",
    hint: "适合目标已明确的页面或模块。补充页面路径和一条需要打通的操作。",
    text: `请用 FlowKit 重构指定范围，按完整操作路径实施，不要只替换按钮和输入框。

${setup}

统一主题、材质和布局层级。优先复用，再组合，最后自研。

${interaction}

${review}`,
  },
  {
    label: "日常开发",
    hint: "适合已接入的项目。把这段附在功能需求或修复说明后面即可。",
    text: `请按项目 AGENTS.md 和 flow-interaction Skill 实现本次需求。沿用现有 FlowProvider、主题和材质，优先复用 FlowKit 组件，只处理本次涉及的交互。

${interaction}

${review}`,
  },
  {
    label: "仅借鉴交互",
    hint: "无需安装组件库。保留现有技术栈和品牌，补充要改进的页面与操作。",
    text: `请用项目现有技术栈实现 FlowKit 的交互手感。无需安装 FlowKit，不新增依赖，不替换现有 UI 框架。优先调整已有控件和共享样式，发现与宿主约束冲突时说明取舍。

${interaction}

${verify}`,
  },
];
