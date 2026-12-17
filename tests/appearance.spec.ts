import { test, expect } from "@playwright/test";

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
  await trigger.click();
  await expect(panel.getByRole("button", { name: /C\s*弹性/ })).toHaveAttribute("aria-pressed", "true");
});

test("embedded appearance previews until save and discards cancellation", async ({ page }) => {
  await page.goto("/#appearance");
  await page.getByRole("button", { name: "进阶组合" }).click();
  const edit = page.getByRole("button", { name: "编辑外观" });
  await edit.click();
  const forest = page.getByRole("button", { name: "森林" });
  await forest.click();
  await expect(forest).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Escape");
  await expect(edit).toBeFocused();
  await edit.click();
  await expect(forest).toHaveAttribute("aria-pressed", "false");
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
