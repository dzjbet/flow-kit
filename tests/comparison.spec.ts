import { test, expect } from "@playwright/test";

test("comparison shares a clock across presets, scrubs curves and preserves the example", async ({ page }) => {
  await page.goto("/#number");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await button("增加倍速").click();
  await button("手感对比").click();
  const lanes = page.locator(".compare-lanes > div");
  const time = page.getByRole("slider", { name: "对比时间" });
  await expect(lanes).toHaveCount(3);
  await button("0.25×").click();
  await button("同步重播").click();
  await expect.poll(async () => Number(await time.inputValue())).toBeGreaterThan(20);
  await button("暂停").click();
  const paused = await time.inputValue();
  await button("速度").click();
  await expect(lanes.first()).toContainText("px/s");
  await expect(time).toHaveValue(paused);
  await button("回弹").click();
  await time.fill("220");
  await expect(lanes.first().locator("span")).toHaveText("0.0 px");
  await expect(lanes.last().locator("span")).not.toHaveText("0.0 px");
  await page.getByLabel("刚度").press("ArrowRight");
  await expect(lanes).toHaveCount(4);
  await expect(time).toHaveValue("220");
  await button("1×").click();
  await button("继续").click();
  await expect(time).toHaveValue("1200");
  await button("预览").click();
  await expect(page.getByRole("spinbutton")).toHaveValue("1.05");
});

test("reduced motion uses a manual comparison timeline on narrow screens", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#command");
  await page.getByRole("button", { name: "手感对比" }).click();
  await page.keyboard.press("Control+k");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  const time = page.getByLabel("对比时间");
  await expect(time).toHaveValue("0");
  await time.press("End");
  await expect(time).toHaveValue("1200");
  await page.getByRole("button", { name: "回到起点" }).click();
  await expect(time).toHaveValue("0");
  expect(await page.locator(".stage").evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
});

test("favorites store base parameters and tuning mode and never overwrite a duplicate", async ({ page }) => {
  await page.goto("/#select");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await button("统一参数").click();
  await page.getByLabel("刚度").press("ArrowRight");
  await page.locator(".favorites summary").click();
  await page.getByLabel("收藏名称").fill("测试手感");
  await button("收藏参数").click();
  await button("恢复默认参数").click();
  await page.getByLabel("收藏名称").fill("测试手感");
  await button("收藏参数").click();
  await expect(page.getByRole("alert")).toContainText("同名");
  await page.reload();
  await page.locator(".favorites summary").click();
  await button("应用 测试手感").click();
  await expect(page.locator(".curve small")).toHaveText("400 / 30 / 1");
  await expect(button("统一参数")).toHaveAttribute("aria-pressed", "true");
  await button("删除 测试手感").click();
  await page.reload();
  await expect(page.locator(".favorites summary")).toContainText("0");
  await expect(page.getByLabel("刚度")).toHaveValue("400");
});

test("clip drafts follow track IDs across close, reopen, reorder and reset", async ({ page }) => {
  await page.goto("/#studio");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await button("收起曲目").click();
  await button("增加倍速").click();
  await page.getByRole("slider", { name: /选段.*下限/ }).press("ArrowRight");
  await expect(page.getByRole("status")).toContainText("00:16 – 01:15 · 预计 56.2 秒");
  await button("关闭余晖").click();
  await expect(page.getByRole("status")).toContainText("60.0 秒");
  await button("打开曲目").click();
  await page.getByRole("option", { name: /Afterglow/ }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("tab", { name: "余晖" }).press("Alt+ArrowLeft");
  await expect(page.getByRole("tab").first()).toHaveText("余晖");
  await expect(page.getByRole("status")).toContainText("56.2 秒");
  await page.getByTitle("重置示例").click();
  await expect(page.getByRole("status")).toContainText("60.0 秒");
});
