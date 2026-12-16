/// <reference types="vite/client" />
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { spring } from "motion";
import { motion } from "motion/react";
import {
  ArrowUpRight,
  Check,
  ChevronRight,
  CodeXml,
  Copy,
  Eye,
  Info,
  Moon,
  MousePointer2,
  RotateCcw,
  SlidersHorizontal,
  Sun,
  Waves,
} from "lucide-react";
import {
  FlowProvider,
  presets,
  defaults,
  cssTiming,
  useReducedMotion,
  type FlowConfig,
} from "../packages";
import { demos } from "./demos";
import mark from "../mark.svg";
import skill from "../skills/flow-interaction/SKILL.md?raw";
import "../packages/flow.css";
import "./style.css";

const controls = [
  ["stiffness", "刚度", 100, 800, 10],
  ["damping", "阻尼", 10, 70, 1],
  ["mass", "质量", 0.5, 2, 0.1],
] as const;
const modes = ["A", "B", "C"] as const;
const key = "flowkit.studio.v1";
function initial() {
  const fallback = { config: defaults, dark: false };
  try {
    const { config, dark } = JSON.parse(localStorage.getItem(key) || "{}");
    if (
      !["css", "motion"].includes(config?.engine) ||
      !controls.every(
        ([k, , min, max]) =>
          Number.isFinite(config[k]) && config[k] >= min && config[k] <= max,
      )
    )
      return fallback;
    return { config: config as FlowConfig, dark: dark === true };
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
    <button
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
    </button>
  );
}

function Curve({ config }: { config: FlowConfig }) {
  const { engine, ...physics } = config;
  const generator = spring({ ...physics, keyframes: [0, 1] });
  const { duration, curve } = cssTiming(config);
  const bezier = (t: number, a: number, b: number) =>
    3 * t * (1 - t) ** 2 * a + 3 * t * t * (1 - t) * b + t ** 3;
  const points = Array.from({ length: 161 }, (_, i) => {
    const t = i / 160;
    if (engine === "css")
      return [
        duration * bezier(t, curve[0], curve[2]),
        bezier(t, curve[1], curve[3]),
      ];
    return [t * 800, generator.next(t * 800).value];
  });
  if (engine === "css") points.push([800, 1]);
  const d = points
    .map(([ms, v], i) => `${i ? "L" : "M"}${ms * 0.35} ${86 - v * 48}`)
    .join(" ");
  return (
    <div className="curve">
      <div>
        <Waves />
        响应曲线<small>{engine === "css" ? "Bézier" : "Spring"}</small>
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
function Tuner({
  config,
  change,
}: {
  config: FlowConfig;
  change: (c: FlowConfig) => void;
}) {
  const active = modes.find((mode) =>
    controls.every(([k]) => config[k] === presets[mode][k]),
  );
  return (
    <aside className="panel tuner">
      <h2>
        <SlidersHorizontal />
        动效调节
        <button
          title="恢复默认参数"
          aria-label="恢复默认参数"
          onClick={() => change({ ...defaults, engine: config.engine })}
        >
          <RotateCcw />
        </button>
      </h2>
      <div className="settings">
        <h3>手感预设{!active && <small>自定义</small>}</h3>
        <div className="presets">
          {modes.map((m, i) => (
            <button
              key={m}
              aria-pressed={m === active}
              onClick={() => change({ ...presets[m], engine: config.engine })}
            >
              <b>{m}</b>
              {["克制", "丝滑", "弹性"][i]}
            </button>
          ))}
        </div>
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
        <Curve config={config} />
        <CopyButton label="复制配置" text={JSON.stringify(config, null, 2)} />
      </div>
    </aside>
  );
}

function Laboratory({
  config,
  change,
}: {
  config: FlowConfig;
  change: (c: FlowConfig) => void;
}) {
  const reduced = useReducedMotion();
  const [id, setId] = useState("sort");
  const [code, setCode] = useState(false);
  const [version, reset] = useState(0);
  const demo = demos.find((d) => d.id === id)!;
  const Example = demo.example;
  const source = `"use client";
import { useState } from "react";
import { FlowProvider, ${demo.api} } from "@flow-kit/react";
import "@flow-kit/react/style.css";

function Example() {
  ${demo.code}
}

export default function Demo() {
  return (
    <FlowProvider config={${JSON.stringify(config, null, 2).replaceAll("\n", "\n    ")}}>
      <Example />
    </FlowProvider>
  );
}`;
  return (
    <div className="workspace">
      <nav className="catalog" aria-label="组件">
        {["布局与导航", "控件与反馈"].map((group, i) => (
          <section key={group}>
            <h3>{group}</h3>
            {demos.slice(i * 3, i * 3 + 3).map((d) => (
              <button
                key={d.id}
                aria-pressed={d.id === id}
                onClick={() => {
                  setId(d.id);
                  setCode(false);
                }}
              >
                {d.id === id && (
                  <motion.span
                    className="nav-light"
                    layoutId="component"
                    transition={
                      reduced ? { duration: 0 } : { ...config, type: "spring" }
                    }
                  />
                )}
                <d.icon />
                {d.name}
                {d.id === id && <ChevronRight className="arrow" />}
              </button>
            ))}
          </section>
        ))}
      </nav>
      <main>
        <div className="heading">
          <div>
            <h1>
              {demo.name}
              <code>{demo.api}</code>
            </h1>
            <p>{demo.detail}</p>
          </div>
          <div className="engine" role="group" aria-label="动画引擎">
            {(["css", "motion"] as const).map((engine) => (
              <button
                key={engine}
                aria-pressed={engine === config.engine}
                onClick={() => change({ ...config, engine })}
              >
                {engine === "css" ? "原生 CSS" : "Motion"}
              </button>
            ))}
          </div>
        </div>
        <p className="reduced">系统已启用减少动态效果，预览直接切换状态。</p>
        <div className="bench">
          <section className="panel stage">
            <header>
              <button aria-pressed={!code} onClick={() => setCode(false)}>
                <Eye />
                预览
              </button>
              <button aria-pressed={code} onClick={() => setCode(true)}>
                <CodeXml />
                代码
              </button>
              {code ? (
                <CopyButton text={source} label="复制代码" />
              ) : (
                <button
                  className="restart"
                  onClick={() => reset(version + 1)}
                  title="重置示例"
                >
                  <RotateCcw />
                  重置
                </button>
              )}
            </header>
            <div className="canvas" hidden={code}>
              <FlowProvider config={config}>
                <Example key={id + version} />
              </FlowProvider>
            </div>
            {code ? (
              <pre>
                <code>{source}</code>
              </pre>
            ) : (
              <footer>
                <MousePointer2 />
                {demo.hint}
              </footer>
            )}
          </section>
          <Tuner config={config} change={change} />
        </div>
        <p className="explain">
          <Info />
          {config.engine === "motion"
            ? "Motion 使用物理弹簧。快速反向操作，感受速度如何衔接。"
            : "原生 CSS 使用固定时长与贝塞尔曲线近似同一组参数。"}{" "}
          切换引擎会保留示例状态。
        </p>
      </main>
    </div>
  );
}

const install = `npm install motion
npm install /path/to/flow-kit/flow-kit-react-0.1.0.tgz`;
function Docs({ rules }: { rules: boolean }) {
  return (
    <article className="docs">
      <h1>{rules ? "交互规范" : "接入指南"}</h1>
      {rules ? (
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
            在组件实验室调好参数，点击「代码」复制完整示例。示例只依赖组件包，不依赖实验室的皮肤和图标。
          </p>
          <p>
            通过 --flow-accent、--flow-surface、--flow-border、--flow-soft
            适配项目配色。排序列表按等高行设计，由调用方保存最终顺序。
          </p>
        </>
      )}
    </article>
  );
}

function App() {
  const [{ config, dark }, set] = useState(initial);
  const [tab, go] = useState(0);
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify({ config, dark }));
    } catch {
      /* session only */
    }
  }, [config, dark]);
  return (
    <div className="app" data-theme={dark ? "dark" : "light"}>
      <header className="top">
        <div className="brand">
          <img src={mark} alt="" />
          FlowKit<small>v0.1</small>
        </div>
        <nav>
          {["组件实验室", "接入指南", "交互规范"].map((name, i) => (
            <button
              key={i}
              aria-current={tab === i ? "page" : undefined}
              onClick={() => go(i)}
            >
              {name}
            </button>
          ))}
        </nav>
        <button
          className="theme"
          aria-label={dark ? "切换浅色" : "切换深色"}
          onClick={() => set({ config, dark: !dark })}
        >
          {dark ? <Sun /> : <Moon />}
        </button>
        <a
          href="https://gitee.com/Mdzj/flow-kit"
          target="_blank"
          rel="noreferrer"
        >
          Gitee
          <ArrowUpRight />
        </a>
      </header>
      <div hidden={tab !== 0}>
        <Laboratory
          config={config}
          change={(config) => set({ config, dark })}
        />
      </div>
      {tab !== 0 && <Docs rules={tab === 2} />}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
