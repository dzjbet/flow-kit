import { test, expect } from "@playwright/test";

test("dashboard drag, cancel and explicit persistence", async ({ page }) => {
  await page.goto("/#dashboard");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const first = page.locator(".fk-widget").first();
  await button("编辑布局").click();
  await button("移动 收藏").dragTo(button("移动 播放"));
  await expect(first).toContainText("收藏");
  await expect(page.locator(".fk-widget-slot")).toHaveCount(0);
  await button("取消").click();
  await expect(first).toContainText("播放");
  await button("编辑布局").click();
  await button("移动 收藏").press("ArrowUp");
  await button("加宽 收藏").click();
  await button("保存").click();
  await page.reload();
  await expect(first).toContainText("收藏");
  await expect(first).toHaveAttribute("data-wide", "true");
});

test("wide dashboard tile follows the grip across rows and Escape restores the draft", async ({ page }) => {
  await page.goto("/#dashboard");
  await page.getByRole("button", { name: "编辑布局" }).click();
  const handle = page.getByRole("button", { name: "移动 播放" });
  const target = page.getByRole("button", { name: "移动 时长" });
  await handle.hover();
  const start = (await handle.boundingBox())!;
  const end = (await target.boundingBox())!;
  await page.mouse.down();
  await page.mouse.move(start.x + start.width / 2, end.y + start.height / 2, { steps: 6 });
  await expect.poll(async () => (await handle.boundingBox())!.y).toBeCloseTo(end.y, 0);
  await expect(page.locator(".fk-widget-slot")).toHaveAttribute("data-wide", "true");
  await page.keyboard.press("Escape");
  await page.mouse.up();
  await expect(page.locator(".fk-widget-slot")).toHaveCount(0);
  await expect.poll(async () => (await handle.boundingBox())!.y).toBeCloseTo(start.y, 0);
  await expect(page.locator(".fk-widget").first()).toContainText("播放");
});

test("skeleton skips fast loads, interrupts on error and recovers", async ({ page }) => {
  await page.goto("/#skeleton");
  const shell = page.locator("[aria-busy]");
  await page.getByRole("button", { name: "快 · 60ms" }).click();
  await expect(shell).toHaveAttribute("aria-busy", "false", { timeout: 350 });
  await page.getByRole("button", { name: "慢 · 1.1s" }).click();
  await expect(page.locator(".fk-placeholder")).toBeVisible();
  await page.getByRole("button", { name: "失败" }).click();
  await expect(page.getByRole("alert")).toContainText("加载失败");
  await page.getByRole("button", { name: "快 · 60ms" }).click();
  await expect(shell).toContainText("Blue Hour");
});

test("icon reverses repeatedly and ends on the current action", async ({ page }) => {
  await page.goto("/#icon");
  const play = page.locator(".icon-demo button").nth(1);
  for (let i = 0; i < 5; i++) await play.click();
  await expect(play).toHaveText("暂停");
  await expect(play.locator("path")).toHaveAttribute("d", /M5 4L10 4/);
});
