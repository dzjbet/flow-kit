import { test, expect } from "@playwright/test";

test("shared artwork moves between views and returns focus", async ({ page }) => {
  await page.goto("/#pages");
  const enter = page.getByRole("button", { name: "Night Drive" });
  const back = page.getByRole("button", { name: "返回" });
  await enter.click();
  await expect(back).toBeFocused();
  await expect(page.locator(".fk-page-large .cover")).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(enter).toBeFocused();
  await expect(page.locator(".fk-page-small .cover")).toHaveCount(1);
  await expect(back).toHaveCount(0);
});

test("swipe exposes an action without executing it", async ({ page }) => {
  await page.goto("/#actions");
  const face = page.getByRole("group", { name: "Afterglow 操作" });
  const box = (await face.boundingBox())!;
  await face.hover();
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 96, box.y + 40, { steps: 8 });
  await page.mouse.up();
  await expect(page.getByText("未收藏 · 未入队")).toBeVisible();
  await page.getByRole("button", { name: "收藏", exact: true }).click();
  await expect(page.getByText("已收藏 · 未入队")).toBeVisible();
  await face.press("ArrowLeft");
  await face.press("Tab");
  await expect(page.getByRole("button", { name: "加入队列" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(face).toBeFocused();
});

test("elastic actions resist overscroll and cancel without performing an action", async ({ page }) => {
  await page.goto("/#actions");
  const face = page.getByRole("group", { name: "Afterglow 操作" });
  const box = (await face.boundingBox())!;
  const offset = async () => (await face.boundingBox())!.x - box.x;
  for (const mode of ["橡皮筋", "标准"]) {
    await page.getByText(mode, { exact: true }).click();
    await face.hover();
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + 160, box.y + 36, { steps: 8 });
    if (mode === "橡皮筋") {
      await expect.poll(offset).toBeGreaterThan(100);
      expect(await offset()).toBeLessThan(120);
    } else await expect.poll(offset).toBeCloseTo(88, 0);
    await page.keyboard.press("Escape");
    await page.mouse.up();
    await expect.poll(offset).toBeCloseTo(0, 0);
    await expect(page.getByText("未收藏 · 未入队")).toBeVisible();
  }
});

test("split releases to center then collapses and reopens", async ({ page }) => {
  await page.goto("/#split");
  const bar = page.getByRole("separator");
  const box = (await page.locator(".fk-split").boundingBox())!;
  await bar.hover();
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * .52, box.y + 60, { steps: 5 });
  await expect(bar).toHaveText("等分");
  await expect(page.locator(".split-status")).toContainText("左栏 42%");
  await page.mouse.up();
  await expect(bar).toHaveAttribute("aria-valuenow", "50");
  const panes = page.locator(".fk-split > div:not([role])");
  await expect.poll(async () => Math.abs((await panes.first().boundingBox())!.width -
    (await panes.last().boundingBox())!.width)).toBeLessThan(1);
  await bar.hover();
  await page.mouse.down();
  await page.mouse.move(box.x + 20, box.y + 60);
  await expect(bar).toHaveText("松手折叠");
  await page.keyboard.press("Escape");
  await page.mouse.up();
  await expect(page.locator(".split-status")).toContainText("左栏 50%");
  await expect(bar).toHaveAttribute("aria-valuenow", "50");
  await bar.press("Home");
  await expect(bar).toHaveAttribute("aria-valuenow", "0");
  await bar.press("Enter");
  await expect(bar).toHaveAttribute("aria-valuenow", "50");
});

test("floating panel docks and cancels to its last edge", async ({ page }) => {
  await page.goto("/#panel");
  const button = page.getByRole("button", { name: "移动迷你播放器" });
  const start = (await button.boundingBox())!;
  await button.press("ArrowRight");
  await button.hover();
  const dock = (await button.boundingBox())!;
  expect(dock.x).toBeGreaterThan(start.x + 100);
  await page.mouse.down();
  await page.mouse.move(start.x + 12, start.y + 150, { steps: 6 });
  await page.keyboard.press("Escape");
  await page.mouse.up();
  await expect.poll(async () => (await button.boundingBox())!.x).toBeCloseTo(dock.x, 0);
});

test("tree blocks cycles, moves between groups and outdents", async ({ page }) => {
  await page.goto("/#tree");
  const grip = (name: string) => page.getByRole("button", { name: `移动 ${name}` });
  const order = page.locator(".fk-branch > span:last-of-type");
  await grip("通勤").dragTo(grip("Blue Hour"));
  await expect(order.first()).toHaveText("通勤");
  await grip("Afterglow").dragTo(grip("夜晚"));
  await expect(order.nth(3)).toHaveText("Afterglow");
  await grip("Afterglow").press("ArrowLeft");
  await expect(order.nth(4)).toHaveText("Afterglow");
  await grip("Afterglow").press("ArrowUp");
  await expect(order.nth(2)).toHaveText("Afterglow");
});

test("card artwork expands and previous details become inert", async ({ page }) => {
  await page.goto("/#card");
  const first = page.getByRole("button", { name: "Afterglow" });
  await first.click();
  await expect.poll(async () => (await first.locator(".cover").boundingBox())!.width).toBeGreaterThan(140);
  await page.getByRole("button", { name: "Blue Hour" }).click();
  await expect(first).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator(".fk-card [inert]")).toContainText("Mira Lane");
});
