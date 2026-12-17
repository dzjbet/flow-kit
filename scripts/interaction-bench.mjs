// Run against a fixed production build, separately from the parallel test suite.
import { chromium } from "@playwright/test";

const baseURL = process.env.FLOWKIT_PREVIEW_URL || "http://127.0.0.1:4320";
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE });
const round = n => Math.round(n * 100) / 100;
function stats(values) {
  if (!values.length) throw new Error("No samples captured");
  values.sort((a, b) => a - b);
  const percentile = p => round(values[Math.ceil(values.length * p) - 1]);
  return { count: values.length, median: percentile(.5), p95: percentile(.95), max: percentile(1) };
}

try {
  const page = await browser.newPage({ viewport: { width: 1360, height: 960 }, hasTouch: true });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Performance.enable");
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.goto(`${baseURL}/#sort`);
  const row = page.locator(".fk-row").first();
  const handle = row.locator(".fk-grip");
  await handle.scrollIntoViewIfNeeded();
  const box = await handle.boundingBox();
  const x = Math.round(box.x + box.width / 2);
  const y = Math.round(box.y + box.height / 2);
  const touch = (type, dy = 0) => cdp.send("Input.dispatchTouchEvent", {
    type, touchPoints: type === "touchEnd" ? [] : [{ x, y: y + dy }],
  });
  async function metrics() {
    const { metrics } = await cdp.send("Performance.getMetrics");
    return Object.fromEntries(metrics.map(m => [m.name, m.value]));
  }
  const rest = () => page.evaluate(() => new Promise(resolve =>
    requestAnimationFrame(() => requestAnimationFrame(resolve))));
  console.log({ chromium: browser.version(), baseURL });
  await page.waitForTimeout(800);
  const idle = await metrics();
  await page.waitForTimeout(1000);
  const end = await metrics();
  console.log({ idleMs: round((end.Timestamp - idle.Timestamp) * 1000),
    taskMs: round((end.TaskDuration - idle.TaskDuration) * 1000),
    layouts: end.LayoutCount - idle.LayoutCount, styles: end.RecalcStyleCount - idle.RecalcStyleCount });
  // Measure event delivery to the first observable DOM displacement, not scanout.
  for (const busy of [false, true]) {
    const latency = [];
    for (let i = 0; i < 20; i++) {
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.locator(".fk-held").waitFor();
      await row.evaluate((el, busy) => {
        window.dragLatency = new Promise(resolve => {
          const timeout = setTimeout(() => resolve(null), 2000);
          el.addEventListener("pointermove", () => {
            clearTimeout(timeout);
            const start = performance.now();
            const top = el.getBoundingClientRect().top;
            // Controlled main-thread contention only in this isolated test page.
            if (busy) while (performance.now() - start < 12) { /* 12 ms workload */ }
            requestAnimationFrame(function check() {
              const elapsed = performance.now() - start;
              if (Math.abs(el.getBoundingClientRect().top - top) > 1) resolve(elapsed);
              else if (elapsed > 1000) resolve(null);
              else requestAnimationFrame(check);
            });
          }, { capture: true, once: true });
        });
      }, busy);
      await page.mouse.move(x, y + 12);
      const delay = await page.evaluate(() => window.dragLatency);
      if (delay == null) throw new Error("Missing first drag frame");
      latency.push(delay);
      await page.keyboard.press("Escape");
      await page.mouse.up();
      await handle.hover();
    }
    console.log({ loadMs: busy ? 12 : 0, firstShiftMs: stats(latency) });
  }
  for (const input of ["mouse", "touch", "synthetic-120"]) {
    const finger = input === "touch";
    const origin = (await row.boundingBox()).y;
    if (input === "synthetic-120") {
      await handle.evaluate(el => el.addEventListener("pointerdown", e => {
        window.dragPointer = e.pointerId;
      }, { once: true }));
    }
    if (finger) await touch("touchStart");
    else {
      await page.mouse.move(x, y);
      await page.mouse.down();
    }
    await page.locator(".fk-held").waitFor();
    // Compare the row's layout position to the last input at each frame boundary.
    // This includes scheduling lag and intentional magnetic offset, not display latency.
    const before = await metrics();
    await row.evaluate((el, { origin, y }) => {
      const frames = [], offsets = [];
      let last, pointer = y, moves = 0, frame, travel = 0;
      function move(e) {
        moves++;
        pointer = e.clientY;
      }
      function tick(now) {
        if (moves) {
          if (last !== undefined) frames.push(now - last);
          last = now;
          const dy = el.getBoundingClientRect().top - origin;
          travel = Math.max(travel, dy);
          offsets.push(Math.abs(dy - (pointer - y)));
        }
        frame = requestAnimationFrame(tick);
      }
      document.addEventListener("pointermove", move, true);
      frame = requestAnimationFrame(tick);
      window.finishSample = () => {
        cancelAnimationFrame(frame);
        document.removeEventListener("pointermove", move, true);
        delete window.finishSample;
        return { frames, offsets, moves, travel };
      };
    }, { origin, y });
    if (input === "synthetic-120") {
      // Real mouse capture, then timed DOM events. This does not emulate a 120 Hz display.
      await row.locator(".fk-item").evaluate(async (el, { x, y }) => {
        const start = performance.now();
        for (let i = 1; i <= 240; i++) {
          await new Promise(resolve => setTimeout(resolve, Math.max(0, start + i * 1000 / 120 - performance.now())));
          el.dispatchEvent(new PointerEvent("pointermove", {
            bubbles: true, pointerType: "mouse", pointerId: window.dragPointer, isPrimary: true, buttons: 1,
            clientX: x, clientY: y + 180 * (1 - Math.abs(i % 120 - 60) / 60),
          }));
        }
      }, { x, y });
    } else {
      for (let i = 1; i <= 120; i++) {
        const dy = 6 * (30 - Math.abs(i % 60 - 30));
        if (finger) await touch("touchMove", dy);
        else await page.mouse.move(x, y + dy);
      }
    }
    const sample = await page.evaluate(() => window.finishSample());
    const after = await metrics();
    await rest();
    const residual = Math.abs((await row.boundingBox()).y - origin);
    if (residual > 1 || sample.travel < 150) throw new Error(`${input}: lost drag`);
    console.log(input, { moves: sample.moves, residualPx: round(residual),
      layouts: after.LayoutCount - before.LayoutCount, styles: after.RecalcStyleCount - before.RecalcStyleCount,
      layoutMs: round((after.LayoutDuration - before.LayoutDuration) * 1000),
      styleMs: round((after.RecalcStyleDuration - before.RecalcStyleDuration) * 1000),
      frameIntervalMs: stats(sample.frames), trackingPx: stats(sample.offsets) });
    await page.keyboard.press("Escape");
    if (finger) await touch("touchEnd");
    else await page.mouse.up();
    await page.locator(".fk-held").waitFor({ state: "detached" });
    await handle.hover();
  }

  // Each route gets a fresh document, with the same return screen at every checkpoint.
  const routes = { workspace: ".fk-tab-grip", pagination: ".fk-pagination", pages: ".fk-pages",
    context: ".fk-context-trigger", command: ".workspace-demo button" };
  for (const [route, selector] of Object.entries(routes)) {
    if (process.argv.includes("--drag-only")) break;
    if (route !== "workspace") {
      if (!process.argv.includes("--all-routes")) break;
      await page.reload();
      await handle.waitFor();
    }
    let previous = 0;
    for (const cycles of route === "workspace" ? [10, 50, 150, 300] : [12, 72, 132]) {
      await page.evaluate(async ({ count, route, selector }) => {
        async function show(hash, target) {
          location.replace(`#${hash}`);
          const start = performance.now();
          while (!document.querySelector(target)) {
            if (performance.now() - start > 5000) throw new Error(`Navigation to ${hash} failed`);
            await new Promise(requestAnimationFrame);
          }
        }
        for (let i = 0; i < count; i++) {
          await show(route, selector);
          if (route === "context" || route === "command") {
            document.querySelector(selector).click();
            await new Promise(requestAnimationFrame);
          }
          await show("sort", ".fk-grip");
        }
      }, { count: cycles - previous, route, selector });
      previous = cycles;
      await page.waitForTimeout(700);
      await cdp.send("HeapProfiler.collectGarbage");
      const data = await metrics();
      console.log({ route, cycles, heapMiB: round(data.JSHeapUsedSize / 1048576),
        nodes: data.Nodes, listeners: data.JSEventListeners });
    }
  }
  if (errors.length) throw new Error(errors.join("\n"));
} finally {
  await browser.close();
}
