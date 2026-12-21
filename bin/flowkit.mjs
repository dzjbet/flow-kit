#!/usr/bin/env node
import { lstatSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const [command, ...args] = process.argv.slice(2);
const usage = `flowkit init [--agent=opencode|codex|claude|cursor|all] [--dry-run]
flowkit check [--strict]`;
const read = path => readFileSync(path, "utf8");
const bundled = path => read(new URL(`../${path}`, import.meta.url));
const start = "<!-- flowkit:start -->";
const end = "<!-- flowkit:end -->";
const targets = {
  opencode: ["AGENTS.md", ".opencode"],
  codex: ["AGENTS.md", ".agents"],
  claude: ["CLAUDE.md", ".claude"],
  cursor: [".cursor/rules/flowkit.mdc", ".cursor"],
};

function existing(path) {
  let part = "";
  for (const name of path.split("/")) {
    part = join(part, name);
    const stat = lstatSync(part, { throwIfNoEntry: false });
    if (!stat) return;
    if (stat.isSymbolicLink() || (!stat.isDirectory() && (!stat.isFile() || stat.nlink > 1)))
      throw Error(`Refusing to modify linked or special path: ${part}`);
  }
  return read(path);
}

function init() {
  const agent = args.find(a => a.startsWith("--agent="))?.slice(8) ?? "opencode";
  if ((agent !== "all" && !Object.hasOwn(targets, agent)) ||
      args.some(a => a !== `--agent=${agent}` && a !== "--dry-run")) throw Error(usage);
  if (JSON.parse(read("package.json")).name === "@flowkit-ui/react")
    throw Error("Run init in the consuming app, not the FlowKit repository.");
  const plan = new Map();
  const rules = `${start}
## FlowKit UI

新增、修改、评审页面前，先读 node_modules/@flowkit-ui/react/AGENTS.md 和 flow-interaction Skill。
动效与交互手感是 FlowKit 的核心。先体验对应演示或查看源码，覆盖范围内每一处交互。仅换肤或统一添加过渡不足以验收。
以完整操作验收，不要只换按钮、输入框。先梳理页面层级、滚动容器、导航、编辑、浮层、提交和返回焦点。
复用现有 FlowProvider 和品牌语义色，统一材质、弹簧、键盘与减少动效。外观面板用 FlowAppearance。
优先复用、组合 FlowKit；自研说明缺口，沿用同样的交互。按钮按下收紧、释放回弹；弹层从触发处展开、保持挂载完成退场并回焦；拖拽跟手、相邻让位、取消可回滚。
下拉、列表与支持行预览的表格优先用同一块共享高亮连续跟随，保留选中标记和稳定命中区。途中反向从当前位置和速度转向，稳定收尾。
预览不提交，宿主管理真实值、权限、请求、失败和确认。保留宿主业务约束。
交付前运行 npx @flowkit-ui/react check，实测快速反向、按住移出、关闭途中重开等适用操作及成功、取消、失败、窄屏和键盘路径。报告参考对象、已测动效、最终值与焦点、取舍原因和未测项。
入口示例：flowkit/FlowRoot.tsx；已有 Provider 时合并配置，不重复包裹。
${end}`;
  for (const [path, directory] of agent === "all" ? Object.values(targets) : [targets[agent]]) {
    const old = existing(path) ?? "";
    const cursor = path.endsWith(".mdc");
    const header = cursor ? "---\ndescription: FlowKit UI\nalwaysApply: true\n---\n" : "";
    if (old.includes(start) || old.includes(end)) {
      if (old.split(start).length !== 2 || old.split(end).length !== 2 || old.indexOf(start) > old.indexOf(end))
        throw Error(`Check FlowKit markers in ${path}`);
      plan.set(path, old.slice(0, old.indexOf(start)) + rules + old.slice(old.indexOf(end) + end.length));
    } else if (!old || !cursor) {
      plan.set(path, (old ? old + "\n\n" : header) + rules + "\n");
    } else throw Error(`Existing ${path} has no FlowKit markers; merge manually.`);
    for (const file of ["SKILL.md", "references/react.md"]) {
      const path = `skills/flow-interaction/${file}`;
      plan.set(`${directory}/${path}`, bundled(path));
    }
  }
  plan.set("flowkit/FlowRoot.tsx", bundled("bin/FlowRoot.tsx"));
  const changes = [];
  for (const [path, text] of plan) {
    const old = existing(path);
    if (old === text) continue;
    if (old !== undefined && !text.includes(start)) {
      console.warn(`Keep existing ${path}; compare with the installed package manually.`);
      continue;
    }
    changes.push([path, text, old === undefined]);
  }
  for (const [path, text, create] of changes) {
    console.log(create ? "Create" : "Update", path);
    if (!args.includes("--dry-run")) {
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, text, { flag: create ? "wx" : "w" });
    }
  }
  console.log("Merge flowkit/FlowRoot.tsx into your app entry, then run flowkit check.");
}

const ignore = new Set(["node_modules", "dist", "build", "coverage", "out", "vendor", "test-results"]);
function* sources(dir = ".") {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".") || ignore.has(entry.name)) continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* sources(path);
    else if (entry.isFile() && /\.(?:[jt]sx?|css|scss)$/.test(path) &&
      !/(\.min\.|\.d\.ts$|\.(test|spec)\.[jt]sx?$)/.test(path)) yield path;
  }
}

// A review aid, not a parser: show the location and rationale, never rewrite host UI.
const checks = [
  [/<select\b/g, "原生下拉：评估 FlowSelect / FlowMultiSelect"],
  [/<(?:dialog\b|[a-z]+\b[^>]*\brole\s*=\s*["']dialog["'])/g, "自制弹层：检查焦点、Esc、退场，优先 FlowDialog"],
  [/(?:&&|\?)\s*\(?\s*<(?:FlowDialog|FlowPopover|BottomSheet)\b/g, "条件卸载截断退场：保留组件，用 open 或 snap 控制"],
  [/\b(?:color|background(?:-color|Color)?|border(?:-color|Color)?)\s*:\s*["']?#[\da-f]{3,8}\b/gi,
    "固定颜色：检查深浅主题与品牌语义变量"],
];

function check() {
  if (args.some(a => a !== "--strict")) throw Error(usage);
  let provider = false, css = false, theme = false, material = false, count = 0;
  let template = false, mounted = false;
  function report(message) {
    console.log(message);
    count++;
  }
  for (const path of sources()) {
    const text = read(path);
    if (path === join("flowkit", "FlowRoot.tsx") && text === bundled("bin/FlowRoot.tsx")) {
      template = true;
      continue;
    }
    mounted ||= /<FlowRoot\b/.test(text);
    provider ||= /<FlowProvider\b/.test(text);
    css ||= text.includes("@flowkit-ui/react/style.css");
    theme ||= /\bthemeStyle\s*\(|\b(?:defaultAppearance|appearance|storageKey)\s*=|--flow-(?:accent|surface)\s*:/.test(text);
    material ||= /data-flow-material|\b(?:material|appearance|defaultAppearance|storageKey)\s*=/.test(text);
    for (const [pattern, hint] of checks) {
      let offset = 0, line = 1;
      for (const match of text.matchAll(pattern)) {
        for (; offset < match.index; offset++) if (text[offset] === "\n") line++;
        report(`${path}:${line} ${hint}`);
      }
    }
  }
  if (template && mounted) provider = css = theme = material = true;
  if (!provider) report("未发现 FlowProvider：统一入口配置，默认弹簧 B");
  if (!css) report("未发现 @flowkit-ui/react/style.css");
  if (!theme) report("未发现主题作用域：检查 appearance、themeStyle 或品牌变量");
  if (!material) report("未发现显式材质：确认是否使用默认 solid");
  console.log(`${count} 项待复核。请实测连续反向、键盘、取消回焦、失败重试、窄屏与减少动效。`);
  if (count && args.includes("--strict")) process.exitCode = 1;
}

try {
  if (command === "init") init();
  else if (command === "check") check();
  else if (!command || command === "--help") console.log(usage);
  else throw Error(usage);
} catch (error) {
  console.error(error.message);
  process.exitCode = 2;
}
