/// <reference types="vite/client" />
import { integrations } from "./integrations";
import { ApiPanel } from "./api";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { spring } from "motion";
import { motion } from "motion/react";
import { version } from "../package.json";
import {
  ArrowUpRight,
  Check,
  ChevronRight,
  CodeXml,
  Copy,
  Eye,
  Info,
  Maximize2,
  Minimize2,
  Moon,
  Pin,
  PinOff,
  MousePointer2,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sun,
  Waves,
} from "lucide-react";
import {
  FlowProvider,
  useReducedMotion,
  FlowButton,
  FlowCommand,
  FlowDisclosure,
  FlowDialog as EmbeddedDialog,
  FlowPopover,
  FlowSelector,
  FlowSidebar, FlowScrollbar, type SidebarMode,
  presets,
  defaults,
  componentPhysics,
  FlowIndicator, type IndicatorStyle,
  materials, type FlowMaterial, palettes, themeStyle, type FlowTheme,
  changeTheme, type ThemeEffect,
  type FlowConfig,
} from "../packages";
import { demos as original } from "./demos";
import { common } from "./common";
import { advanced } from "./advanced";
import { feedback } from "./feedback";
import { workspace } from "./workspace";
import { extensions } from "./extensions";
import { physics } from "./physics";
import { data } from "./data";
import { Appearance } from "./appearance";
import { Comparison } from "./comparison";
import mark from "../mark.svg";
import skill from "../skills/flow-interaction/SKILL.md?raw";
import "../packages/flow.css";
import "./style.css";

import { cases } from "./cases";
import { Probe } from "./probe";
const demos = [...original, ...common, ...data, ...advanced, ...physics, ...feedback, ...workspace, ...extensions, ...cases];
function entry(id: string, alternate?: string, primary = "基础") {
  const modes = (alternate ? [id, alternate] : [id]).map(key => {
    const demo = demos.find(d => d.id === key);
    if (!demo) throw new Error(`缺少示例：${key}`);
    return demo;
  });
  const { name, icon } = modes[0];
  return { id, name, icon, modes, primary };
}
const channels = [
  { name: "基础组件", home: "sort", groups: [
    { title: "基础控件", items: [
      entry("press"), entry("input", "search"), entry("switch"), entry("checkbox"), entry("nav", "tabs", "纵向导航"),
      entry("select", "multi", "单选"), entry("number"), entry("slider"), entry("range"), entry("wheel"),
      entry("date", "date-range", "单日"), entry("time"), entry("color"),
      entry("cascader"), entry("tree-select"), entry("autocomplete"), entry("upload"), entry("transfer"),
      entry("rate"),
    ] },
    { title: "数据展示", items: [entry("basic-table"), entry("pagination"), entry("filters"), entry("steps"), entry("skeleton")] },
    { title: "布局与交互", items: [
      entry("expand", "card", "嵌套展开"), entry("split"), entry("scrollbar"), entry("workspace"), entry("sort", "tree", "列表排序"), entry("actions"),
    ] },
    { title: "浮层与反馈", items: [entry("dialog", "sheet", "居中弹窗"), entry("toast"), entry("tooltip"), entry("context"), entry("popover"), entry("command")] },
  ] },
  { name: "交互实验室", home: "dock", groups: [
    { title: "创意交互", items: [entry("dock"), entry("island"), entry("gallery"), entry("panel"), entry("image")] },
    { title: "动效能力", items: [entry("pages"), entry("icon"), entry("virtual"), entry("timeline"), entry("kanban")] },
  ] },
  { name: "组合案例", home: "form", groups: [
    { title: "组合案例", items: [entry("form"), entry("table"), entry("dashboard"), entry("studio")] },
    { title: "应用工作台", items: cases.map(c => entry(c.id)) },
  ] },
];
const routes = channels.flatMap(channel => channel.groups.flatMap(group =>
  group.items.flatMap(item => item.modes.map(demo => ({ channel, item, demo })))));
const componentCommands = routes.map(({ channel, item, demo }) => ({
  id: demo.id,
  label: `${demo.name} · ${demo.api}`,
  keywords: `${channel.name} ${item.name} ${demo.id} ${demo === item.modes[0] ? item.primary : ""}`,
}));
const docs = [
  { id: "design", name: "设计基础" },
  { id: "rules", name: "交互规范" },
  { id: "install", name: "接入指南" },
];
const currentPage = () => location.hash.slice(1);
function navigate(id: string) {
  location.hash = id;
}

function ComponentSearch({ shortcut }: { shortcut: boolean }) {
  const [open, setOpen] = useState(false);
  return <div className="component-search">
    <FlowCommand label="查找组件" itemName="组件" items={componentCommands}
      trigger={<span title={shortcut ? "查找组件（⌘ / Ctrl K）" : "查找组件"}><Search aria-label="查找组件" /></span>}
      shortcut={shortcut} open={open} onChange={setOpen} onSelect={navigate} />
  </div>;
}
const controls = [
  ["stiffness", "刚度", 100, 800, 10],
  ["damping", "阻尼", 10, 70, 1],
  ["mass", "质量", 0.5, 2, 0.1],
] as const;
const modes = ["A", "B", "C"] as const;
// These demos reuse another component's spring (for commands, the option highlight).
const demoProfiles: Record<string, string> = {
  FlowRangeSlider: "FlowSlider", FlowTabs: "FlowSelector", FlowPagination: "FlowSelector",
  FlowCommand: "FlowContextMenu", FlowPopover: "FlowContextMenu", FlowSearch: "FlowInput",
};
const key = "flowkit.studio.v1";
function validConfig(config: FlowConfig | null | undefined): config is FlowConfig {
  return !!config && controls.every(([k, , min, max]) =>
    Number.isFinite(config[k]) && config[k] >= min && config[k] <= max);
}
function MaterialPicker({ value, change }: { value: FlowMaterial; change: (next: FlowMaterial) => void }) {
  const [open, setOpen] = useState(false);
  const active = materials.findIndex(([id]) => id === value);
  return <div className="materials">
    <FlowPopover label="选择材质" open={open} onChange={setOpen}
      trigger={<span title={`材质：${materials[active][1]}`}><i className="sample" />材质</span>}>
      <strong>选择材质</strong>
      <FlowSelector label="控件材质" vertical value={active} onChange={i => change(materials[i][0])}
        items={materials.map(([id, label, name]) => <span key={id} className="material-option">
          <i className="sample" data-flow-material={id} />
          {label}<small>{name}</small>{id === value && <Check aria-hidden />}
        </span>)} />
    </FlowPopover>
  </div>;
}

const shared = new URLSearchParams(location.search).get("flow");
function initial(): { config: FlowConfig; theme: FlowTheme; effect: ThemeEffect; material: FlowMaterial } {
  const fallback = { config: defaults, theme: { palette: "aurora" as const, dark: false }, effect: "reveal" as const, material: "solid" as const };
  try {
    const { config, dark, palette, accent, effect, material } = JSON.parse(shared ?? (localStorage.getItem(key) || "{}"));
    if (!validConfig(config)) return fallback;
    const { stiffness, damping, mass } = config;
    return { material: materials.find(([id]) => id === material)?.[0] ?? fallback.material,
      config: { stiffness, damping, mass, adaptive: config.adaptive !== false }, effect: effect === "fade" || effect === "instant" ? effect : "reveal", theme: {
      dark: dark === true,
      palette: typeof palette === "string" && Object.hasOwn(palettes, palette) ? palette as FlowTheme["palette"] : "aurora",
      accent: typeof accent === "string" && /^#[\da-f]{6}$/i.test(accent) ? accent : undefined,
    } };
  } catch {
    return fallback;
  }
}
function CopyButton({ text, label }: { text: string; label: string }) {
  const [status, set] = useState("");
  useEffect(() => {
    if (!status) return;
    const id = setTimeout(() => set(""), 1800);
    return () => clearTimeout(id);
  }, [status]);
  return (
    <FlowButton size="small" variant="secondary"
      className="copy"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          set("已复制");
        } catch {
          set("复制失败");
        }
      }}
    >
      {status === "已复制" ? <Check /> : <Copy />}
      {status || label}
    </FlowButton>
  );
}

function Curve({ config }: { config: FlowConfig }) {
  const generator = spring({ ...config, keyframes: [0, 1] });
  const d = Array.from({ length: 161 }, (_, i) => {
    const ms = i * 5;
    return `${i ? "L" : "M"}${ms * 0.35} ${86 - generator.next(ms).value * 48}`;
  }).join(" ");
  return (
    <div className="curve">
      <div>
        <Waves />
        响应曲线<small>{config.stiffness} / {config.damping} / {config.mass}</small>
      </div>
      <svg
        viewBox="0 0 280 96"
        preserveAspectRatio="none"
        aria-label="从静止到目标位置的运动轨迹"
      >
        <defs>
          <linearGradient id="fade" x2="0" y2="1">
            <stop stopColor="currentColor" stopOpacity=".22" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M0 38H280"
          stroke="currentColor"
          strokeOpacity=".4"
          strokeDasharray="4 4"
        />
        <path d={`${d} L280 96H0Z`} fill="url(#fade)" />
        <path
          d={d}
          stroke="currentColor"
          fill="none"
          strokeWidth="2.4"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <footer>
        <span>0 ms</span>
        <span>400</span>
        <span>800 ms</span>
      </footer>
    </div>
  );
}
const favoritesKey = "flowkit.favorites.v1";
type Favorite = { name: string; config: FlowConfig };
function Favorites({ config, change }: { config: FlowConfig; change: (config: FlowConfig) => void }) {
  const [open, toggle] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [error, report] = useState("");
  const [rows, setRows] = useState<Favorite[]>(() => {
    try {
      const list = JSON.parse(localStorage.getItem(favoritesKey) ?? "[]");
      if (Array.isArray(list)) return list.filter(row => typeof row?.name === "string" && row.name.trim() &&
        validConfig(row.config) && typeof row.config.adaptive === "boolean");
    } catch { /* unavailable or malformed storage */ }
    return [];
  });
  function save(next: Favorite[]) {
    try {
      localStorage.setItem(favoritesKey, JSON.stringify(next));
      setRows(next);
      report("");
      setName("");
      field.current?.focus();
    } catch { report("无法写入本机收藏，请检查浏览器存储。"); }
  }
  return <div className="favorites">
    <FlowDisclosure spatial title={`手感收藏 · ${rows.length}`} open={open} onChange={toggle}>
    <form onSubmit={e => {
      e.preventDefault();
      const title = name.trim();
      if (!title) return;
      if (rows.some(row => row.name === title)) return report("已有同名收藏，请换个名称。");
      save([...rows, { name: title, config: { ...config, adaptive: config.adaptive !== false } }]);
    }}>
      <input ref={field} placeholder="命名当前手感" aria-label="收藏名称" maxLength={24} value={name}
        onChange={e => { setName(e.target.value); report(""); }} />
      <FlowButton size="small" type="submit" disabled={!name.trim()}>收藏参数</FlowButton>
    </form>
    {error && <p role="alert">{error}</p>}
    {rows.map(row => <div key={row.name}>
      <FlowButton size="small" variant="secondary" aria-label={`应用 ${row.name}`} onClick={() => change(row.config)}>
        <span>{row.name}<small>{row.config.stiffness} / {row.config.damping} / {row.config.mass} · {row.config.adaptive ? "组件专属" : "统一"}</small></span>
      </FlowButton>
      <FlowButton size="small" variant="danger" aria-label={`删除 ${row.name}`} onClick={() => save(rows.filter(item => item !== row))}>删除</FlowButton>
    </div>)}
    </FlowDisclosure>
  </div>;
}

function Tuner({
  config,
  theme, material, effect,
  change,
  api,
}: {
  api: string;
  theme: FlowTheme;
  material: FlowMaterial;
  effect: ThemeEffect;
  config: FlowConfig;
  change: (c: FlowConfig) => void;
}) {
  const [open, setOpen] = useState(false);
  const link = new URL(location.pathname, location.origin);
  link.hash = location.hash;
  link.searchParams.set("flow", JSON.stringify({ config, ...theme, effect, material }));
  const wrapper = `"use client";
import type { ReactNode } from "react";
import { FlowProvider, themeStyle } from "@flowkit-ui/react";
import "@flowkit-ui/react/style.css";

export function FlowRoot({ children }: { children: ReactNode }) {
  return <FlowProvider config={${JSON.stringify(config)}}>
    <div data-flow-material="${material}" style={themeStyle(${JSON.stringify(theme)})}>{children}</div>
  </FlowProvider>;
}`;
  const active = modes.findIndex((mode) =>
    controls.every(([k]) => config[k] === presets[mode][k]),
  );
  return (
    <div className="tuning">
    <FlowPopover label="动效调节" open={open} onChange={setOpen}
      trigger={<span title="动效调节"><SlidersHorizontal aria-label="动效调节" /></span>}>
    <aside className="tuner">
      <h2>
        <SlidersHorizontal />
        动效调节
        <FlowButton variant="ghost" size="small"
          title="恢复默认参数"
          aria-label="恢复默认参数"
          onClick={() => change(defaults)}
        >
          <RotateCcw />
        </FlowButton>
      </h2>
      <div className="settings">
        <h3>手感预设{active < 0 && <small>自定义</small>}</h3>
        <FlowSelector label="手感预设" indicator="stretch" value={active}
          items={modes.map((m, i) => <span key={m}><b>{m}</b> {["克制", "丝滑", "弹性"][i]}</span>)}
          onChange={i => change({ ...presets[modes[i]], adaptive: config.adaptive })} />
        {controls.map(([k, name, min, max, step]) => (
          <label key={k}>
            {name} <small>{k}</small>
            <span>{config[k]}</span>
            <input
              type="range"
              min={min}
              max={max}
              step={step}
              aria-label={name}
              value={config[k]}
              style={{
                background: `linear-gradient(to right,var(--accent) ${((config[k] - min) / (max - min)) * 100}%,var(--line) 0)`,
              }}
              onChange={(e) =>
                change({ ...config, [k]: e.currentTarget.valueAsNumber })
              }
            />
          </label>
        ))}
        <FlowSelector label="物理参数模式" indicator="stretch" items={["统一参数", "组件专属"]}
          value={config.adaptive === false ? 0 : 1} onChange={i => change({ ...config, adaptive: i === 1 })} />
        <Curve config={componentPhysics(config, api)} />
        <Favorites config={config} change={change} />
        <CopyButton label="复制配置" text={JSON.stringify(config, null, 2)} />
        <CopyButton label="复制分享链接" text={link.href} />
        <CopyButton label="复制应用入口" text={wrapper} />
        {shared !== null && <p>分享预览 · 当前配置不会写入本机偏好</p>}
      </div>
    </aside>
    </FlowPopover>
    </div>
  );
}

const views = ["preview", "comparison", "code"] as const;
const previewWidths = [
  { label: "自适应", width: "100%" },
  { label: "手机 390", width: "390px" },
  { label: "平板 768", width: "768px" },
  { label: "桌面 1280", width: "1280px" },
];
function Laboratory({
  route,
  config,
  theme,
  material,
  mode, setMode,
}: {
  route: typeof routes[number];
  material: FlowMaterial;
  mode: SidebarMode;
  setMode: (mode: SidebarMode) => void;
  config: FlowConfig;
  theme: FlowTheme;
}) {
  const styles = ["slide", "stretch", "liquid"] as const;
  const [indicator, selectIndicator] = useState<IndicatorStyle>(() => {
    try { return styles.find(s => s === localStorage.getItem("flowkit.indicator")) ?? "stretch"; }
    catch { return "stretch"; }
  });
  const { channel, item, demo } = route;
  const { id } = demo;
  const profile = demoProfiles[demo.api] ?? demo.api;
  const catalog = useRef<HTMLElement>(null);
  const [view, setView] = useState<typeof views[number]>("preview");
  const [immersive, setImmersive] = useState(false);
  const [widthIndex, setWidthIndex] = useState(0);
  const canvas = useRef<HTMLDivElement>(null);
  const immersiveLabel = immersive ? "退出沉浸预览" : "沉浸预览";
  const reduced = useReducedMotion();
  const previousScroll = useRef(0);
  useLayoutEffect(() => {
    if (!immersive) return;
    window.scrollTo(0, 0);
    // Keep the example in sight during resizing, then let the user pan freely.
    const surface = canvas.current!;
    const frame = surface.parentElement!;
    let overflow = 0;
    const resize = new ResizeObserver(() => {
      const next = Math.max(0, surface.offsetWidth - frame.clientWidth);
      if (next !== overflow) frame.scrollLeft = next / 2;
      overflow = next;
    });
    resize.observe(surface);
    resize.observe(frame);
    const exit = () => setImmersive(false);
    function escape(e: KeyboardEvent) {
      if (e.key !== "Escape" || e.defaultPrevented || e.isComposing || e.repeat) return;
      // Let the example own cancellation while it has focus or an active gesture.
      if (document.querySelector("dialog[open], .canvas :active, .canvas :focus")) return;
      exit();
    }
    window.addEventListener("keydown", escape);
    window.addEventListener("hashchange", exit);
    return () => {
      resize.disconnect();
      window.removeEventListener("keydown", escape);
      window.removeEventListener("hashchange", exit);
      window.scrollTo(0, previousScroll.current);
    };
  }, [immersive]);
  const code = view === "code";
  const [version, reset] = useState(0);
  const [variants, setVariants] = useState<Record<string, number>>({});
  const choices = "compare" in demo ? demo.compare : undefined;
  const variant = variants[id] ?? (choices ? choices.length - 1 : 1);
  const enhanced = variant > 0;
  const [compact, setCompact] = useState(() => matchMedia("(max-width: 1100px)").matches);
  useEffect(() => setView("preview"), [item]);
  useEffect(() => {
    // Scroll only the navigation, not the surrounding document.
    const nav = catalog.current!;
    const active = nav.querySelector("button[aria-pressed=true]")!;
    const box = nav.getBoundingClientRect();
    const item = active.getBoundingClientRect();
    if (compact) {
      nav.scrollLeft += Math.min(0, item.left - box.left) + Math.max(0, item.right - box.right);
    } else {
      nav.scrollTop += Math.min(0, item.top - box.top) + Math.max(0, item.bottom - box.bottom);
    }
  }, [id, compact]);
  useEffect(() => {
    const query = matchMedia("(max-width: 1100px)");
    const update = () => setCompact(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  const [integrationId, integrate] = useState("");
  const [enabled, configure] = useState(true);
  const [english, localize] = useState(false);
  const [embeddedOpen, openEmbedded] = useState(false);
  const preset = integrations[id];
  const integration = integrationId === id ? preset : undefined;
  const embedded = integrationId === id && !preset;
  const parameter = preset?.parameter ?? "宽版";
  const Example = demo.example;
  const composite = integration?.source.replace('"../../packages"', '"@flowkit-ui/react"') ??
    ("component" in demo ? demo.component : undefined);
  const body = integration ? `return <Integration enabled={${enabled}} />;` :
    typeof demo.code === "function" ? demo.code(enhanced, indicator, variant) : demo.code;
  const imports = new Set([demo.api, ...Array.from(body.matchAll(/<(Flow[A-Z]\w*)\b/g), match => match[1])]);
  const source = `"use client";
import { FlowProvider, themeStyle${composite ? "" : `, ${[...imports].join(", ")}`}${embedded ? ", FlowDialog as EmbeddedDialog" : ""} } from "@flowkit-ui/react";
${embedded ? 'import { useState as useOpen } from "react";\n' : ""}import "@flowkit-ui/react/style.css";
${composite ?? `import { useState } from "react";`}

function Example() {
  ${body}
}

export default function Demo() {
  ${embedded ? "const [open, toggle] = useOpen(false);\n  " : ""}return (
    <FlowProvider${english ? ' locale="en-US"' : ""} config={${JSON.stringify(config, null, 2).replaceAll("\n", "\n    ")}}>
      <div data-flow-material="${material}" style={themeStyle(${JSON.stringify(theme)})}>${embedded ?
        `<EmbeddedDialog label="${demo.name}" trigger="打开示例" open={open} onChange={toggle} size="${enabled ? "large" : "regular"}"><Example /></EmbeddedDialog>` : "<Example />"}</div>
    </FlowProvider>
  );
}`;
  const example = integration ? <integration.Example key={id + version} enabled={enabled} /> :
    <Example key={id + version} enhanced={enhanced} variant={variant} indicator={indicator} visible={view === "preview"} />;
  const apiNames = new Set([demo.api, ...Array.from(source.matchAll(/<([A-Z]\w*)\b/g),
    match => match[1] === "EmbeddedDialog" ? "FlowDialog" : match[1])]);
  return (
    <div className="workspace" data-immersive={immersive}>
      <FlowSidebar mode={mode} compact={compact}>
      <FlowButton variant="ghost" size="small" className="pin" title={mode === "fixed" ? "自动收起侧栏" : "固定侧栏"}
        aria-label={mode === "fixed" ? "自动收起侧栏" : "固定侧栏"}
        onClick={() => setMode(mode === "fixed" ? "overlay" : "fixed")}>
        {mode === "fixed" ? <PinOff /> : <Pin />}
        <span data-rail-label>{mode === "fixed" ? "自动收起" : "固定侧栏"}</span>
      </FlowButton>
      <FlowScrollbar><nav className="catalog" ref={catalog} aria-label="组件">
        {/* A previous catalog's highlight can extend the new scroll range during its return. */}
        <FlowIndicator key={`${channel.home}:${compact}`} className="nav-light" value={item.id} vertical={!compact} variant={indicator} />
        {channel.groups.map(({ title, items }) => (
          <section key={title}>
            <h3 data-rail-label>{title}</h3>
            {items.map((d) => (
              <button
                key={d.id}
                aria-label={d.name}
                title={d.name}
                aria-pressed={d === item}
                onClick={() => navigate(d.id)}
              >
                <d.icon />
                <span data-rail-label>{d.name}</span>
                {d === item && <ChevronRight data-rail-label className="arrow" />}
              </button>
            ))}
          </section>
        ))}
      </nav></FlowScrollbar>
      </FlowSidebar>
      <main>
        <div className="heading">
          <h1>
            {item.name}
            <code>{demo.api}</code>
          </h1>
          <p>{integration?.api ?? demo.detail}</p>
          <div className="demo-controls">
          {item.modes.length > 1 && <FlowSelector label="组件用法"
            items={[item.primary, item.modes[1].name]} value={item.modes.indexOf(demo)}
            onChange={index => navigate(item.modes[index].id)} />}
          {item.id === "nav" &&
            <FlowSelector label="导航手感" items={["丝滑", "拉伸", "流体"]} value={styles.indexOf(indicator)}
              onChange={i => {
                selectIndicator(styles[i]);
                try { localStorage.setItem("flowkit.indicator", styles[i]); } catch { /* session only */ }
              }} />
          }
          {channel.home !== "form" && <FlowSelector label="接入方式" items={["基础示例", preset ? "进阶组合" : "容器组合"]} value={integrationId === id ? 1 : 0}
            onChange={i => { integrate(i ? id : ""); configure(true); openEmbedded(false); }} />}
          {integrationId === id && <FlowSelector label={parameter} items={[`${parameter}关`, `${parameter}开`]}
            value={Number(enabled)} onChange={i => configure(!!i)} />}
          {!integration && choices &&
            <FlowSelector label="交互对比" items={choices} value={variant}
              onChange={index => setVariants({ ...variants, [id]: index })} />
          }
          </div>
        </div>
        <p className="reduced">系统已启用减少动态效果，预览直接切换状态。</p>
          <section className="panel stage">
            <header>
              {immersive ? <>
                <strong>{demo.api}</strong>
                <FlowSelector label="预览宽度" indicator="stretch" value={widthIndex} onChange={setWidthIndex}
                  items={previewWidths.map(option => option.label)} />
              </> : <FlowSelector label="示例视图" indicator="stretch" value={views.indexOf(view)}
                items={[<><Eye />预览</>, <><Waves />手感对比</>, <><CodeXml />代码</>]}
                onChange={i => setView(views[i])} />}
              {code ? (
                <CopyButton text={source} label="复制代码" />
              ) : view === "preview" && (
                <FlowButton size="small" variant="ghost"
                  className="restart"
                  onClick={() => reset(version + 1)}
                  title="重置示例"
                >
                  <RotateCcw />
                  重置
                </FlowButton>
              )}
              {view === "preview" && <FlowButton size="small" variant="ghost" className="immerse"
                aria-label={immersiveLabel} title={immersiveLabel}
                onClick={() => {
                  if (!immersive) previousScroll.current = window.scrollY;
                  setImmersive(!immersive);
                }}>
                {immersive ? <Minimize2 /> : <Maximize2 />}
              </FlowButton>}
            </header>
            <div className="preview-frame" hidden={view !== "preview"}>
              <motion.div ref={canvas} className="canvas" data-example={id} style={{ width: immersive ? previewWidths[widthIndex].width : undefined }}
                layout={reduced ? false : "position"} layoutDependency={immersive}
                transition={{ type: "spring", ...componentPhysics(config, "FlowDialog") }}>
                <FlowProvider locale={english ? "en-US" : "zh-CN"}>
                  {embedded ? <EmbeddedDialog label={demo.name} trigger="打开示例" open={embeddedOpen} onChange={openEmbedded}
                    size={enabled ? "large" : "regular"}>{example}</EmbeddedDialog> : example}
                </FlowProvider>
              </motion.div>
            </div>
            {view === "comparison" ? <Comparison key={id} api={profile} config={config} /> : code ? (
              <FlowScrollbar><pre tabIndex={0} aria-label="示例代码">
                <code>{source}</code>
              </pre></FlowScrollbar>
            ) : (
              <footer>
                <MousePointer2 />
                {integration ? "切换参数后，代码页同步生成当前组合。" : demo.hint}
              </footer>
            )}
          </section>
        {view === "preview" && !immersive && <Probe key={id} config={config} api={profile} />}
        {!immersive && <ApiPanel names={[...apiNames]} hint={preset?.api ?? demo.detail}
          english={english} change={localize} examples={demos.filter(d => d.id !== id && "component" in d &&
            d.component?.includes(`<${demo.api}`))} />}
        <p className="explain">
          <Info />
          {view === "comparison" ? "调整参数可加入自定义曲线。拖动时间轴逐帧比较，示例数据保持不变。" :
            "试试在动画结束前反向操作，感受 Motion 弹簧如何衔接速度。"}
        </p>
      </main>
    </div>
  );
}

const install = `npm install motion
npm install /path/to/flow-kit/flowkit-ui-react-${version}.tgz`;
function Docs({ page, config }: { page: number; config: FlowConfig }) {
  return (
    <article className="docs">
      <FlowSelector label="设计规范目录" items={docs.map(d => d.name)} value={page} onChange={i => navigate(docs[i].id)} />
      <h1>{docs[page].name}</h1>
      {page === 0 ? <>
        <h2>01　色彩与明暗</h2>
        <p>切换右上角的主题或明暗模式，观察同一组语义色。强调色标记当前选择，正文和边界保持可辨识。</p>
        <div className="swatches">
          {Object.entries({ accent: "强调", surface: "表面", text: "正文", border: "边界", soft: "浅底" }).map(([token, label]) =>
            <div key={token}><div style={{ background: `var(--flow-${token})` }} />{label}<code>--flow-{token}</code></div>)}
        </div>
        <h2>02　字号、间距与层级</h2>
        <div className="panel specimen">
          <strong>分组标题 · 18 px</strong>
          <span>正文 · 14 px，相关内容间隔 8 px</span>
          <small>辅助文字 · 12 px，面板内边距 20 px</small>
        </div>
        <p>圆角界定内容边界，轻阴影区分面板与背景。浮层使用更深的阴影，不依靠移动正文来强调层级。</p>
        <h2>03　动效物理参数</h2>
        <p>当前基础参数：刚度 {config.stiffness}、阻尼 {config.damping}、质量 {config.mass}。刚度影响回位速度，阻尼抑制振荡，质量影响惯性。组件页可对比 A 克制、B 丝滑和 C 弹性。</p>
        <CopyButton label="复制配置" text={JSON.stringify(config, null, 2)} />
      </> : page === 1 ? (
        <>
          <p>
            把 flow-interaction 目录复制到项目的 .opencode/skills
            下，或在全局配置中引用仓库的 skills 目录。
          </p>
          <CopyButton text={skill} label="复制 Skill" />
          <pre>{skill}</pre>
        </>
      ) : (
        <>
          <h2>01　打包组件</h2>
          <p>在 FlowKit 仓库根目录运行以下命令，生成本地安装包。</p>
          <pre>npm ci{"\n"}npm pack</pre>
          <h2>02　在 React 项目中安装</h2>
          <p>把路径替换为你本地生成的文件路径。</p>
          <pre>{install}</pre>
          <CopyButton label="复制命令" text={install} />
          <h2>03　带走你喜欢的手感</h2>
          <p>
            在组件页调好参数，点击「代码」复制完整示例。示例只依赖组件包，不依赖实验室的皮肤和图标。
          </p>
          <p>
            顶部「材质」可切换控件表面，调色盘可切换主题、强调色和侧栏模式。复制示例会带上当前材质、主题和物理参数。
            在容器上设置 data-flow-material，子区域可以单独覆盖。
            已有品牌色的项目可以去掉 themeStyle 外层，使用 --flow-accent、--flow-surface、
            --flow-border、--flow-soft 适配。排序列表按等高行设计，由调用方保存最终顺序。
          </p>
        </>
      )}
    </article>
  );
}

function App() {
  const [mode, setMode] = useState<SidebarMode>(() => {
    try {
      const saved = localStorage.getItem("flowkit.sidebar");
      if (saved === "fixed" || saved === "push") return saved;
    } catch { /* session only */ }
    return "overlay";
  });
  useEffect(() => {
    try { localStorage.setItem("flowkit.sidebar", mode); } catch { /* session only */ }
  }, [mode]);
  const [{ config, theme, effect, material }, set] = useState(initial);
  const { dark } = theme;
  function paint(next: FlowTheme, event?: React.MouseEvent) {
    const point = event?.detail ? { x: event.clientX, y: event.clientY } : undefined;
    changeTheme(() => set(prev => ({ ...prev, theme: next })), event ? effect : "instant", point);
  }
  const [page, go] = useState(currentPage);
  useEffect(() => {
    const sync = () => go(currentPage());
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  const doc = docs.findIndex(d => d.id === page);
  const route = routes.find(r => r.demo.id === page) ?? routes.find(r => r.demo.id === channels[0].home)!;
  const active = doc >= 0 ? docs[0].id : route.channel.home;
  useEffect(() => {
    if (shared !== null) return;
    try {
      localStorage.setItem(key, JSON.stringify({ config, ...theme, effect, material }));
    } catch {
      /* session only */
    }
  }, [config, theme, effect, material]);
  return (
    <FlowProvider config={config}>
    <div className="app" style={themeStyle(theme)} data-theme={dark ? "dark" : "light"} data-palette={theme.palette} data-flow-material={material}>
      <header className="top">
        <div className="brand">
          <img src={mark} alt="" />
          FlowKit<small>v{version}</small>
        </div>
        <nav aria-label="频道">
          <FlowIndicator className="channel-light" value={active} vertical={false} variant="stretch" />
          {[...channels, { name: "设计规范", home: docs[0].id }].map(({ name, home }) => (
            <FlowButton variant="ghost" size="small"
              key={home}
              aria-pressed={active === home}
              aria-current={active === home ? "page" : undefined}
              onClick={() => { if (active !== home) navigate(home); }}
            >
              {name}
            </FlowButton>
          ))}
        </nav>
        <ComponentSearch shortcut={page !== "command"} />
        <MaterialPicker value={material} change={material => set(prev => ({ ...prev, material }))} />
        <Tuner config={config} theme={theme} material={material} effect={effect} change={config => set(prev => ({ ...prev, config }))}
          api={doc >= 0 ? "" : demoProfiles[route.demo.api] ?? route.demo.api} />
        <Appearance theme={theme} change={paint} effect={effect} mode={mode} setMode={setMode}
          setEffect={effect => set(prev => ({ ...prev, effect }))} />
        <FlowButton variant="ghost" size="small"
          className="theme"
          aria-label={dark ? "切换浅色" : "切换深色"}
          onClick={e => paint({ ...theme, dark: !dark,
            palette: theme.palette === "oled" && dark ? "mono" : theme.palette }, e)}
        >
          {dark ? <Sun /> : <Moon />}
        </FlowButton>
        <a
          href="https://gitee.com/Mdzj/flow-kit"
          target="_blank"
          rel="noreferrer"
        >
          Gitee
          <ArrowUpRight />
        </a>
      </header>
      {doc >= 0 ? <Docs page={doc} config={config} /> :
        <Laboratory
          route={route}
          mode={mode} setMode={setMode}
          config={config}
          theme={theme}
          material={material}
        />}
    </div>
    </FlowProvider>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
