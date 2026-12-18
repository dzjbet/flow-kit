import { test, expect } from "@playwright/test";

test("button, tooltip, scrollbar and swipe examples follow all four sizes", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const picker = page.getByRole("group", { name: "全局控件尺寸" });
  for (const [size, height, grip, width] of [
    ["mini", 24, 2, 64], ["small", 28, 3, 72], ["medium", 36, 4, 88], ["large", 44, 6, 104],
  ] as const) {
    await page.goto("/#press");
    await picker.getByText(size).click();
    const buttons = page.locator(".press-demo button");
    await expect(buttons).toHaveCount(2);
    for (const button of await buttons.all()) {
      await expect(button).toHaveCSS("height", `${height}px`);
      await expect(button.locator(".fk-button-face")).toHaveCSS("height", `${size === "mini" ? 20 : height}px`);
    }
    await page.goto("/#tooltip");
    const tool = page.getByRole("button", { name: "新歌提醒" });
    await expect(tool).toHaveCSS("width", `${height}px`);
    await expect(tool).toHaveCSS("height", `${height}px`);
    await tool.hover();
    const tip = page.getByRole("tooltip");
    await expect(tip).toBeVisible();
    await expect(tip.locator("span")).toHaveCSS("padding-top", `${(height - 20) / 2}px`);
    await page.keyboard.press("Escape");
    await expect(tip).toBeHidden();
    await page.goto("/#scrollbar");
    await page.getByRole("button", { name: "双向", exact: true }).click();
    for (const axis of ["x", "y"]) {
      const thumb = page.locator(`.canvas .fk-scroll-${axis} > span`);
      await expect(thumb).toBeVisible();
      await expect(thumb).toHaveCSS(axis === "x" ? "height" : "width", "14px");
      expect(await thumb.evaluate((el, axis) => {
        const style = getComputedStyle(el, "::before");
        return axis === "x" ? style.height : style.width;
      }, axis)).toBe(`${grip}px`);
    }
    await page.goto("/#actions");
    const face = page.getByRole("group", { name: "Afterglow 操作" });
    await face.press("ArrowRight");
    await expect.poll(() => face.evaluate(el =>
      el.getBoundingClientRect().left - el.parentElement!.getBoundingClientRect().left)).toBe(width);
    await face.press("Tab");
    await page.keyboard.press("Escape");
    await expect(face).toBeFocused();
    await expect(page.getByText("未收藏 · 未入队")).toBeVisible();
  }
});

test("sortable pitch follows size, keeps the reading position and cancels a live preview", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#sort");
  await page.getByRole("button", { name: "试试长列表" }).click();
  const picker = page.getByRole("group", { name: "全局控件尺寸" });
  const port = page.locator(".fk-scroll-list");
  const rows = page.locator(".fk-row");
  await port.evaluate(el => { el.scrollTop = 160; });
  await expect(rows.nth(2)).toBeInViewport();
  for (const [size, pitch] of [["large", 96], ["small", 60], ["medium", 80], ["mini", 48]] as const) {
    await picker.getByText(size).click();
    await expect(rows.first()).toHaveCSS("height", `${pitch}px`);
    await expect.poll(() => port.evaluate(el => el.scrollTop)).toBe(2 * pitch);
  }
  const grip = rows.nth(2).getByRole("button");
  const name = await grip.getAttribute("aria-label");
  await grip.hover();
  await page.mouse.down();
  const box = (await grip.boundingBox())!;
  await page.mouse.move(box.x + 10, box.y + 64, { steps: 5 });
  await expect(page.locator(".fk-held")).toHaveCount(1);
  await picker.getByText("large").evaluate(el => (el as HTMLElement).click());
  await expect(page.locator(".fk-held")).toHaveCount(0);
  await page.mouse.up();
  await expect(grip).toHaveAttribute("aria-label", name!);
  await grip.press("ArrowDown");
  await expect(rows.nth(3).getByRole("button")).toHaveAttribute("aria-label", name!);
});

test("skeleton, toast and dialog scale without losing undo or focus", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const picker = page.getByRole("group", { name: "全局控件尺寸" });
  for (const [size, cover, toast, width, close] of [
    ["mini", 34, 38, 320, 24], ["small", 38, 42, 360, 24],
    ["medium", 46, 58, 420, 32], ["large", 54, 74, 480, 40],
  ] as const) {
    await page.goto("/#skeleton");
    await picker.getByText(size).click();
    await page.getByText("慢 · 1.1s").click();
    await expect(page.locator(".album-placeholder i").first()).toHaveCSS("height", `${cover}px`);
    await page.goto("/#toast");
    await expect(page.locator(".fk-toast-face")).toHaveCSS("height", `${toast}px`);
    await page.getByRole("button", { name: "收藏", exact: true }).click();
    await page.getByRole("button", { name: "撤销", exact: true }).click();
    await expect(page.getByRole("button", { name: "收藏", exact: true })).toBeEnabled();
    await page.goto("/#dialog");
    const trigger = page.getByRole("button", { name: "详情", exact: true });
    await trigger.click();
    await expect(page.locator(".fk-dialog")).toHaveCSS("width", `${width}px`);
    await expect(page.locator(".fk-dialog .fk-close")).toHaveCSS("width", `${close}px`);
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
  }
});

test("tree and board use the current pitch and discard drags on a size change", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const picker = page.getByRole("group", { name: "全局控件尺寸" });
  for (const id of ["tree", "kanban"]) {
    await page.goto(`/#${id}`);
    const tree = id === "tree";
    const rows = page.locator(tree ? ".fk-branch" : ".fk-board > button");
    for (const [size, treePitch, boardPitch] of [
      ["mini", 32, 40], ["small", 40, 48], ["medium", 50, 58], ["large", 60, 68],
    ] as const) {
      await picker.getByText(size).click();
      const pitch = tree ? treePitch : boardPitch;
      await expect(rows.first()).toHaveCSS("height", `${tree ? pitch : pitch - 8}px`);
      await expect.poll(() => rows.evaluateAll(els =>
        els[1].getBoundingClientRect().top - els[0].getBoundingClientRect().top)).toBeCloseTo(pitch, 0);
    }
    const grip = page.getByRole("button", { name: tree ? "移动 Soft Focus" : "主唱", exact: true });
    const before = await rows.allTextContents();
    await grip.hover();
    const box = (await grip.boundingBox())!;
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2 + (tree ? -120 : 68), { steps: 4 });
    await picker.getByText("mini").evaluate(el => (el as HTMLElement).click());
    await page.mouse.up();
    expect(await rows.allTextContents()).toEqual(before);
    if (tree) {
      await grip.press("ArrowUp");
      await expect(rows.last()).not.toContainText("Soft Focus");
    } else {
      await expect(grip).toHaveAccessibleDescription(/待录，第 1 项/);
      await grip.press("ArrowRight");
      await expect(grip).toHaveAccessibleDescription(/混音/);
    }
  }
});

test("narrow previews scale artwork, panel controls and sheet without changing snap height", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const picker = page.getByRole("group", { name: "全局控件尺寸" });
  for (const [id, selector, mini, large] of [
    ["gallery", ".fk-gallery-slot", 120, 220], ["pages", ".fk-page-small", 36, 66],
    ["icon", ".icon-demo svg", 14, 30], ["dashboard", ".fk-widget", 72, 132],
    ["panel", ".fk-floating > button:first-child", 30, 50], ["transfer", ".fk-transfer .fk-scroll", 120, 200],
  ] as const) {
    await page.goto(`/#${id}`);
    for (const size of ["mini", "large"]) {
      await picker.getByText(size).click();
      await expect(page.locator(selector).first()).toHaveCSS("height", `${size === "mini" ? mini : large}px`);
    }
  }
  await page.goto("/#projects");
  const board = page.locator(".fk-board");
  await expect(board).toBeVisible();
  expect(await board.evaluate(el => el.getBoundingClientRect().right <= el.closest(".fk-split")!.getBoundingClientRect().right + 1)).toBe(true);
  await page.goto("/#sheet");
  for (const size of ["mini", "large"]) {
    await picker.getByText(size).click();
    const trigger = page.getByRole("button", { name: "查看队列" });
    await trigger.click();
    await expect(page.locator(".fk-sheet")).toHaveCSS("height", "310px");
    await expect(page.locator(".fk-sheet .fk-close")).toHaveCSS("width", size === "mini" ? "24px" : "40px");
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
  }
});

test("theme size, lab preview, copied source and saved preference agree without resetting edits", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#input");
  const field = page.getByRole("textbox");
  const surface = page.locator(".canvas .fk-input");
  await field.fill("编辑中");
  const trigger = page.getByRole("button", { name: "主题设置" });
  await trigger.click();
  const options = page.getByRole("group", { name: "控件尺寸", exact: true });
  await options.getByText("迷你").hover();
  await expect(surface).toHaveCSS("height", "36px");
  await options.getByText("迷你").press("Enter");
  await expect(options.getByRole("button").first()).toHaveCSS("height", "24px");
  await expect(page.locator(".appearance .fk-swatches button").first()).toHaveCSS("height", "24px");
  await expect(surface).toHaveCSS("height", "24px");
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await expect(field).toHaveValue("编辑中");
  const preview = page.getByRole("group", { name: "全局控件尺寸" });
  await expect(preview.getByText("mini")).toHaveAttribute("aria-pressed", "true");
  await preview.getByText("large").click();
  await expect(surface).toHaveCSS("height", "44px");
  await expect(field).toHaveValue("编辑中");
  await page.getByRole("button", { name: "代码", exact: true }).click();
  await expect(page.locator("pre")).toContainText('<FlowProvider size="large"');
  await page.reload();
  await expect(surface).toHaveCSS("height", "44px");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("wheel pitch and switch midpoint follow size without committing a new value", async ({ page }) => {
  await page.goto("/#wheel");
  const preview = page.getByRole("group", { name: "全局控件尺寸" });
  const wheel = page.getByRole("spinbutton");
  for (const [size, pitch, font] of [["mini", 28, 12], ["small", 34, 14], ["large", 50, 18], ["medium", 42, 16]] as const) {
    await preview.getByText(size).click();
    await expect(wheel).toHaveAttribute("aria-valuenow", "5");
    await expect(wheel).toHaveCSS("height", `${pitch * 5}px`);
    await expect(wheel.locator("[data-selected=true]")).toHaveCSS("font-size", `${font}px`);
    await expect.poll(() => wheel.locator("> div").evaluate(el =>
      new DOMMatrix(getComputedStyle(el).transform).m42)).toBeCloseTo(-5 * pitch, 0);
  }
  await page.goto("/#switch");
  const toggle = page.getByRole("switch", { name: "新歌提醒" });
  for (const [size, width, height] of [
    ["mini", 28, 16], ["small", 34, 20], ["medium", 44, 24], ["large", 56, 32],
  ] as const) {
    await preview.getByText(size).click();
    const track = toggle.locator(".fk-switch-track");
    await expect(track).toHaveCSS("width", `${width}px`);
    await expect(track).toHaveCSS("height", `${height}px`);
    await expect(toggle.locator(".fk-knob")).toHaveCSS("width", `${width - height}px`);
    await expect(toggle.locator(".fk-knob")).toHaveCSS("height", `${width - height}px`);
    const box = (await toggle.boundingBox())!;
    expect(box.height).toBe(Math.max(24, height));
    expect(box.width).toBe(width);
    await page.mouse.move(box.x + height / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + width / 2, box.y + box.height / 2);
    await expect(toggle.locator(".fk-switch-fill")).toHaveCSS("opacity", "0.5");
    await page.keyboard.press("Escape");
    await page.mouse.up();
    await expect(toggle).not.toBeChecked();
    if (height < 24) {
      await toggle.click({ position: { x: width / 2, y: 1 } });
      await expect(toggle).toBeChecked();
      await toggle.press("Space");
      await expect(toggle).not.toBeChecked();
    }
  }
});

test("compact controls scale together without changing numeric values or accepting a date preview", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#number");
  await page.getByRole("group", { name: "全局控件尺寸" }).getByText("small").click();
  await expect(page.locator(".canvas .fk-number").first()).toHaveCSS("height", "28px");
  await expect(page.getByRole("spinbutton", { name: "倍速" })).toHaveValue("1");
  await page.goto("/#slider");
  await expect(page.locator(".canvas .fk-slider").first()).toHaveCSS("height", "28px");
  await page.goto("/#date");
  const trigger = page.getByRole("button", { name: "发行日期 · 2028-01-31" });
  await expect(trigger).toHaveCSS("height", "28px");
  await trigger.click();
  const day = page.getByRole("button", { name: "2028-01-31", exact: true });
  await expect(day).toHaveCSS("height", "28px");
  await day.press("PageDown");
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
});

test("appearance panel persists only its own settings and keeps the input mounted", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#appearance");
  const canvas = page.locator(".canvas");
  const scope = canvas.locator("[data-palette]").first();
  const field = canvas.getByRole("textbox");
  await field.fill("draft");
  const trigger = canvas.getByRole("button", { name: "外观设置" });
  await trigger.click();
  const panel = canvas.getByRole("dialog");
  await panel.getByRole("button", { name: "小", exact: true }).click();
  await expect(canvas.locator(".fk-input")).toHaveCSS("height", "28px");
  await panel.getByRole("button", { name: "海洋" }).click();
  await panel.getByRole("button", { name: "切换深色" }).click();
  await panel.getByRole("button", { name: /C\s*弹性/ }).click();
  await panel.getByRole("button", { name: /缎面金属/ }).click();
  expect(await panel.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await expect(field).toHaveValue("draft");
  await expect(page.locator(".app")).toHaveAttribute("data-palette", "aurora");
  await page.reload();
  await expect(scope).toHaveAttribute("data-palette", "ocean");
  await expect(scope).toHaveAttribute("data-theme", "dark");
  await expect(scope).toHaveAttribute("data-flow-material", "metal");
  await expect(canvas.locator(".fk-input")).toHaveCSS("height", "28px");
  await trigger.click();
  await expect(panel.getByRole("button", { name: /C\s*弹性/ })).toHaveAttribute("aria-pressed", "true");
});

test("embedded appearance previews until save and discards cancellation", async ({ page }) => {
  await page.goto("/#appearance");
  await page.getByRole("button", { name: "进阶组合" }).click();
  const edit = page.getByRole("button", { name: "编辑外观" });
  await edit.click();
  const forest = page.getByRole("button", { name: "森林" });
  const large = page.getByRole("button", { name: "大", exact: true });
  await large.click();
  await expect(large).toHaveAttribute("aria-pressed", "true");
  await forest.click();
  await expect(forest).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Escape");
  await expect(edit).toBeFocused();
  await edit.click();
  await expect(forest).toHaveAttribute("aria-pressed", "false");
  await expect(large).toHaveAttribute("aria-pressed", "false");
  await forest.click();
  await page.getByRole("button", { name: "保存", exact: true }).click();
  await expect(page.locator(".canvas")).toContainText("已保存：forest");
  await expect(page.locator(".app")).toHaveAttribute("data-palette", "aurora");
});

test("compact deep links expose the current tab and keep the popover in its panel", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/#select");
  const tab = page.getByRole("button", { name: "下拉选择" });
  await expect(tab).toBeInViewport({ ratio: .95 });
  await page.getByRole("combobox").click();
  await expect(page.getByRole("listbox")).toBeInViewport({ ratio: .98 });
  await page.goto("/#input");
  await expect(page.getByRole("button", { name: "输入框" })).toBeInViewport({ ratio: .95 });
  await expect(page.getByRole("textbox")).toBeVisible();
});

test("hover sidebar leaves content stationary unless push mode is chosen", async ({ page }) => {
  await page.goto("/");
  const rail = page.locator(".fk-sidebar-panel");
  const main = page.locator("main");
  const origin = (await main.boundingBox())!.x;
  await rail.hover();
  await expect(rail).toHaveCSS("width", "224px");
  expect((await main.boundingBox())!.x).toBe(origin);
  await page.getByLabel("主题设置").click();
  await page.getByRole("button", { name: "推移" }).click();
  await expect(rail).toHaveCSS("width", "68px");
  await rail.hover();
  await expect.poll(async () => (await main.boundingBox())!.x).toBeGreaterThan(origin + 100);
  await page.getByLabel("固定侧栏", { exact: true }).click();
  await page.reload();
  await expect(rail).toHaveCSS("width", "224px");
});

test("component tuning adapts actual response but keeps base physics", async ({ page }) => {
  await page.goto("/#select");
  const curve = page.locator(".curve small");
  const settings = page.getByRole("button", { name: "动效调节" });
  await settings.click();
  await expect(curve).toHaveText("605 / 37 / 0.68");
  await page.getByRole("button", { name: "统一参数" }).click();
  await expect(curve).toHaveText("390 / 30 / 1");
  await page.reload();
  await settings.click();
  await expect(curve).toHaveText("390 / 30 / 1");
  await page.getByRole("button", { name: "组件专属" }).click();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "弹窗", exact: true }).click();
  await page.getByRole("button", { name: "底部抽屉" }).click();
  await settings.click();
  await expect(curve).toHaveText("351 / 34 / 1.26");
  await expect(page.getByLabel("刚度")).toHaveValue("390");
});

test("theme panel closes on focus exit and restores focus on Escape", async ({ page }) => {
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "主题设置" });
  const panel = page.getByRole("dialog", { name: "外观" });
  await trigger.click();
  await expect(panel).toBeFocused();
  await panel.getByRole("button", { name: "恢复默认配色" }).press("Tab");
  await expect(page.getByRole("button", { name: "切换深色" })).toBeFocused();
  await expect(panel).toHaveCount(0);
  await trigger.click();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await expect(panel).toHaveCount(0);
});

test("theme reveal can be interrupted and reduced motion skips snapshots", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("主题设置").click();
  const app = page.locator(".app");
  await page.getByRole("button", { name: "海洋" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-fk-theme-effect", "reveal");
  await page.getByRole("button", { name: "樱花" }).click();
  await expect(app).toHaveAttribute("data-palette", "sakura");
  await expect(page.locator("html")).not.toHaveAttribute("data-fk-theme-effect");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.getByRole("button", { name: "纯黑" }).click();
  await expect(app).toHaveCSS("background-color", "rgb(0, 0, 0)");
  await expect(page.locator("html")).not.toHaveAttribute("data-fk-theme-effect");
});

test("material changes preserve edits, scope nested overrides and reach copied examples", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#input");
  const field = page.getByRole("textbox");
  await field.fill("未完成");
  const trigger = page.getByRole("button", { name: "材质", exact: true });
  await trigger.click();
  const panel = page.getByRole("dialog", { name: "选择材质" });
  const metal = panel.getByRole("button", { name: /缎面金属/ });
  const surface = page.locator(".demo-card .fk-input");
  const original = await surface.evaluate(el => getComputedStyle(el).boxShadow);
  await metal.hover();
  await expect(panel.getByRole("button", { name: /柔和实体/ })).toHaveAttribute("aria-pressed", "true");
  await metal.press("Enter");
  await expect(surface).not.toHaveCSS("box-shadow", original);
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await expect(field).toHaveValue("未完成");
  await surface.evaluate(el => el.parentElement!.setAttribute("data-flow-material", "solid"));
  await expect(surface).toHaveCSS("box-shadow", original);
  await page.getByRole("button", { name: "代码", exact: true }).click();
  await expect(page.locator("pre")).toContainText('data-flow-material="metal"');
  await page.reload();
  await expect(page.locator(".app")).toHaveAttribute("data-flow-material", "metal");
});

test("theme changes preserve fields, export tokens and persist separately from motion", async ({ page }) => {
  await page.goto("/#input");
  const app = page.locator(".app");
  await page.getByRole("textbox").fill("未完成");
  await page.getByLabel("主题设置").click();
  await page.getByRole("button", { name: "森林" }).click();
  await expect(app).toHaveAttribute("data-palette", "forest");
  await page.getByLabel("自定义强调色").fill("#ffffff");
  await expect(app).toHaveCSS("--flow-on-primary", "#000000");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("textbox")).toHaveValue("未完成");
  await page.getByRole("button", { name: "代码", exact: true }).click();
  await expect(page.locator("pre")).toContainText("#ffffff");
  await page.reload();
  await expect(app).toHaveAttribute("data-palette", "forest");
  await expect(app).toHaveCSS("--flow-primary", "#ffffff");
});
