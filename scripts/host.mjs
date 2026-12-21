// Exercise the actual tarball and copied examples outside the repository.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { chromium, expect } from "@playwright/test";
import { build, preview } from "vite";

const root = realpathSync(mkdtempSync(join(tmpdir(), "flowkit-host-")));
const write = (file, contents) => writeFileSync(join(root, file), contents);
const options = { root, configFile: false, logLevel: "error", esbuild: { jsx: "automatic" } };
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE });
let server;
try {
  execFileSync("npm", ["pack", "--pack-destination", root], { stdio: "inherit", env: { ...process.env, npm_config_loglevel: "error" } });
  const tarball = readdirSync(root).find(n => n.endsWith(".tgz"));
  const deps = Object.fromEntries(["react", "react-dom", "motion", "@types/react", "@types/react-dom"].map(name =>
    [name, JSON.parse(readFileSync(`node_modules/${name}/package.json`, "utf8")).version]));
  write("package.json", JSON.stringify({ private: true, type: "module", dependencies: { ...deps, "@flowkit-ui/react": `file:${tarball}` } }));
  execFileSync("npm", ["install", "--ignore-scripts", "--prefer-offline", "--no-audit", "--no-fund"], { cwd: root, stdio: "inherit" });
  const cli = (...args) => execFileSync("npx", ["--offline", "@flowkit-ui/react", ...args], { cwd: root, encoding: "utf8" });
  const read = path => readFileSync(join(root, path), "utf8");
  write("AGENTS.md", "host rules");
  cli("init", "--agent=all", "--dry-run");
  expect(read("AGENTS.md")).toBe("host rules");
  cli("init", "--agent=all");
  const merged = read("AGENTS.md");
  expect(merged).toMatch(/^host rules[\s\S]*FlowKit UI/);
  expect(merged).toContain("共享高亮");
  expect(merged).toContain("途中反向");
  expect(read(".cursor/rules/flowkit.mdc")).toContain("alwaysApply: true");
  expect(read("CLAUDE.md")).toContain("FlowKit UI");
  for (const dir of [".agents", ".claude", ".cursor", ".opencode"])
    expect(read(`${dir}/skills/flow-interaction/references/react.md`)).toContain("FlowProvider");
  cli("init", "--agent=all");
  expect(read("AGENTS.md")).toBe(merged);
  write("probe.jsx", "const node = open && <FlowDialog><select /></FlowDialog>;");
  const findings = cli("check");
  expect(findings).toContain("FlowProvider");
  expect(findings).toContain("条件卸载");
  expect(findings).toContain("原生下拉");
  expect(() => cli("check", "--strict")).toThrow();
  write("probe.jsx", 'import { FlowRoot } from "./flowkit/FlowRoot"; const node = <FlowRoot />;');
  cli("check", "--strict");
  rmSync(join(root, "probe.jsx"));
  const page = await browser.newPage({ reducedMotion: "reduce" });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.goto(process.env.FLOWKIT_PREVIEW_URL || "http://127.0.0.1:4320");
  const button = name => page.getByRole("button", { name, exact: true });
  const routes = new Set();
  for (const name of ["基础组件", "交互实验室", "组合案例"]) {
    await button(name).click();
    await expect(button(name)).toHaveAttribute("aria-pressed", "true");
    const catalog = page.getByRole("navigation", { name: "组件" }).getByRole("button");
    for (const item of await catalog.all()) {
      await item.click();
      await expect(item).toHaveAttribute("aria-pressed", "true");
      const modes = await page.getByRole("group", { name: "组件用法" }).getByRole("button").all();
      for (const mode of modes.length ? modes : [null]) {
        if (mode && await mode.getAttribute("aria-pressed") !== "true") {
          await mode.click();
          await expect(mode).toHaveAttribute("aria-pressed", "true");
        }
        await button("代码").click();
        const route = await page.locator(".canvas").getAttribute("data-example");
        if (!/^[a-z0-9-]+$/.test(route) || routes.has(route)) throw Error(`Invalid example ${route}`);
        routes.add(route);
        write(`${route}.tsx`, await page.locator("pre code").innerText());
        const modes = page.getByRole("group", { name: "接入方式" });
        if (await modes.count()) {
          await modes.getByRole("button").nth(1).click();
          const advanced = `${route}-advanced`;
          routes.add(advanced);
          write(`${advanced}.tsx`, await page.locator("pre code").innerText());
          await modes.getByRole("button").first().click();
        }
        await button("预览").click();
      }
    }
  }
  console.log(`Checking ${routes.size} examples`);
  write("root-probe.tsx", `import { FlowRoot } from "./flowkit/FlowRoot";
    export default function Probe() {
      return <FlowRoot><input aria-label="draft" /></FlowRoot>;
    }`);
  // Instrument the consumer, without adding profiling code to the package.
  write("board-probe.tsx", `import { useState } from "react";
    import { FlowKanban, FlowProvider, presets } from "@flowkit-ui/react";
    import "@flowkit-ui/react/style.css";
    let renders = 0, commits = 0;
    Object.assign(window, { readRenders: () => renders, readCommits: () => commits });
    export default function Probe() {
      const [lanes, set] = useState([
        { id: "a", label: "A", cards: Array.from({length: 30}, (_, i) => "card-" + i) },
        { id: "b", label: "B", cards: [] as string[] },
      ]);
      return <FlowProvider config={presets.B}>
        <button onClick={() => set(lanes.slice(0, 1))}>Refresh</button>
        <FlowKanban label="Probe" lanes={lanes} onChange={next => { commits++; set(next); }} renderCard={id => {
          renders++;
          return id;
        }} />
      </FlowProvider>;
    }`);
  write("tsconfig.json", JSON.stringify({ compilerOptions: { jsx: "react-jsx", strict: true, skipLibCheck: true,
    target: "ES2022", module: "ESNext", moduleResolution: "Bundler", noEmit: true } }));
  execFileSync(join(process.cwd(), "node_modules/.bin/tsc"), [], { cwd: root, stdio: "inherit" });
  write("index.html", '<div id="app"></div><script type="module" src="/main.jsx"></script>');
  write("main.jsx", `import { createRoot } from "react-dom/client";
    const modules = import.meta.glob("./*.tsx");
    const {default: Example} = await modules["./" + location.hash.slice(1) + ".tsx"]();
    createRoot(document.querySelector("#app")).render(<Example />);`);
  await build(options);
  server = await preview({ ...options, preview: { host: "127.0.0.1", port: 0 } });
  for (const route of routes) {
    await page.goto(`${server.resolvedUrls.local[0]}?demo=${route}#${route}`);
    await page.locator("#app > div > *").first().waitFor({ state: "attached", timeout: 4000 })
      .catch(error => { throw Error(`${route}: ${errors.join("\n") || error.message}`); });
    if (errors.length) throw Error(`${route}: ${errors.join("\n")}`);
  }
  await page.goto(`${server.resolvedUrls.local[0]}?root#root-probe`);
  await page.getByLabel("draft").fill("keep");
  await button("外观设置").click();
  await button("海洋").click();
  await button("迷你").click();
  await page.keyboard.press("Escape");
  await expect(page.getByLabel("draft")).toHaveValue("keep");
  await page.reload();
  await expect(page.locator("#app > div")).toHaveAttribute("data-palette", "ocean");
  await expect(page.locator("#app > div")).toHaveAttribute("data-flow-size", "mini");
  await page.goto(`${server.resolvedUrls.local[0]}?board#board-probe`);
  const card = button("card-0");
  await card.hover();
  const box = await card.boundingBox();
  const x = box.x + box.width / 2, y = box.y + box.height / 2;
  await page.mouse.down();
  await expect(card).toHaveAttribute("data-held", "true");
  const renders = () => page.evaluate(() => window.readRenders());
  const before = await renders();
  await page.mouse.move(x + 120, y, { steps: 60 });
  await expect.poll(async () => (await card.boundingBox()).x - box.x).toBeCloseTo(120, 0);
  const extra = await renders() - before;
  console.log("30 cards, 60 moves within one slot, extra renderCard calls:", extra);
  expect(extra).toBe(0);
  await page.mouse.move(x + box.width, y);
  await expect.poll(async () => (await card.boundingBox()).x - box.x).toBeCloseTo(box.width, 0);
  // Simulate an external snapshot removing the previewed lane while captured.
  await button("Refresh").evaluate(el => el.click());
  await expect(card).toHaveAttribute("data-held", "false");
  await page.mouse.up();
  expect(await page.evaluate(() => window.readCommits())).toBe(0);
  await expect(card).toHaveAccessibleDescription(/^A，/);
  await card.press("ArrowDown");
  await expect(card).toHaveAccessibleDescription(/^A，第 2 项/);
  expect(await page.evaluate(() => window.readCommits())).toBe(1);
  if (errors.length) throw Error(errors.join("\n"));
  await server.close();
  server = undefined;
  for (const component of ["FlowButton", "FlowNumberField", "FlowKanban", "FlowVirtualList", "FlowTimeline"]) {
    write("main.jsx", `import { FlowProvider, ${component} } from "@flowkit-ui/react";
      import "@flowkit-ui/react/style.css"; window.example = [FlowProvider, ${component}];`);
    const result = await build({ ...options, build: { write: false, rollupOptions: {
      external: id => /^(react|react-dom|motion)(\/|$)/.test(id),
    } } });
    const sizes = result.output.map(o => [o.fileName, gzipSync(o.type === "chunk" ? o.code : o.source).length]);
    console.log(component, "gzip bytes excluding peers", Object.fromEntries(sizes));
  }
} finally {
  await server?.close();
  await browser.close();
  rmSync(root, { recursive: true, force: true });
}
