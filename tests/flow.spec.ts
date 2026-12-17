import { test, expect } from "@playwright/test";

test("wheel marks only signal feedback, switching physics keeps the accepted value", async ({ page }) => {
  await page.goto("/#wheel");
  const wheel = page.getByRole("spinbutton");
  await page.getByText("刻度音 · 关").click();
  const box = (await wheel.boundingBox())!;
  await page.mouse.move(box.x + 70, box.y + 140);
  await page.mouse.down();
  await page.mouse.move(box.x + 70, box.y + 56, { steps: 6 });
  await expect(wheel).toHaveAttribute("aria-valuenow", "5");
  await page.keyboard.press("Escape");
  await page.mouse.up();
  await wheel.press("ArrowDown");
  await page.getByRole("button", { name: "动效调节" }).click();
  await page.getByRole("button", { name: /C\s*弹性/ }).click();
  await page.keyboard.press("Escape");
  await expect(wheel).toHaveAttribute("aria-valuenow", "6");
  await expect.poll(() => wheel.locator("> div").evaluate(el =>
    new DOMMatrix(getComputedStyle(el).transform).m42)).toBeCloseTo(-252, 0);
  await page.getByText("刻度音 · 开").click();
});

test("wheel brakes on pixel reversal and accepts a fresh line step after focus loss", async ({ page }) => {
  await page.goto("/#wheel");
  const wheel = page.getByRole("spinbutton");
  await wheel.hover();
  const initial = Number(await wheel.getAttribute("aria-valuenow"));
  for (const dy of [16, 16, -16, -16]) await page.mouse.wheel(0, dy);
  await page.waitForTimeout(150);
  await expect(wheel).toHaveAttribute("aria-valuenow", String(initial));
  await page.mouse.wheel(0, 32);
  await page.evaluate(() => window.dispatchEvent(new Event("blur")));
  await wheel.evaluate(el => el.dispatchEvent(new WheelEvent("wheel", {
    bubbles: true, cancelable: true, deltaY: -1, deltaMode: WheelEvent.DOM_DELTA_LINE,
  })));
  await page.waitForTimeout(150);
  await expect(wheel).toHaveAttribute("aria-valuenow", String(initial - 1));
});

test("keyboard sorting keeps the focused track visible through rapid reversals", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/#sort");
  await page.getByText("试试长列表", { exact: true }).click();
  const grip = page.getByRole("button", { name: "移动 Afterglow" });
  const viewport = page.locator(".fk-scroll-list");
  await grip.focus();
  for (const [key, position] of [["ArrowDown", 7], ["ArrowUp", 1]] as const) {
    for (let i = 0; i < 6; i++) await page.keyboard.press(key);
    await expect(page.getByRole("status")).toContainText(`Afterglow → ${position} / 12`);
    await expect(grip).toBeFocused();
    await expect.poll(async () => {
      const box = (await viewport.boundingBox())!;
      const row = (await grip.boundingBox())!;
      return row.y >= box.y && row.y + row.height <= box.y + box.height;
    }).toBe(true);
  }
});

test("stationary edge drag scrolls and commits once, comparison retains order", async ({ page }) => {
  await page.goto("/#sort");
  await page.getByText("试试长列表", { exact: true }).click();
  const viewport = page.locator(".fk-scroll-list");
  const box = (await viewport.boundingBox())!;
  await page.getByText("Afterglow", { exact: true }).hover();
  await page.mouse.down();
  await page.mouse.move(box.x + 80, box.y + box.height - 6);
  await expect.poll(() => viewport.evaluate(el => el.scrollTop)).toBeGreaterThan(300);
  await expect(page.locator(".track strong").first()).toHaveText("Afterglow");
  await page.mouse.up();
  await page.getByText("经典", { exact: true }).click();
  await expect(page.locator(".track strong").first()).toHaveText("Blue Hour");
  await expect(page.getByRole("status")).toContainText("Afterglow →");
});

test("navigation follows rapid reversals and stays aligned across axes", async ({ page }) => {
  await page.goto("/#nav");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  for (const mode of ["丝滑", "拉伸", "流体"]) {
    await page.getByRole("group", { name: "导航手感" }).getByText(mode).click();
    for (const title of ["电台", "专辑", "最近播放", "电台", "我的收藏"]) await button(title).click();
    await expect.poll(async () => {
      const light = (await page.locator(".nav-example .fk-selection").boundingBox())!;
      return Math.abs(light.y - (await button("我的收藏").boundingBox())!.y);
    }).toBeLessThan(1);
  }
  await page.reload();
  await expect(button("流体")).toHaveAttribute("aria-pressed", "true");
  await page.goto("/#tabs");
  await button("无损").click();
  await expect(page.locator(".quality")).toContainText("96 kHz");
  await expect(page.locator(".demo-card .fk-selection")).toHaveCSS("border-radius", "999px");
  await button("拉伸").click();
  await expect(button("无损")).toHaveAttribute("aria-pressed", "true");
  for (const width of [1400, 375]) {
    await page.setViewportSize({ width, height: 780 });
    await page.goto(width === 1400 ? "/#wheel" : "/#sort");
    await expect.poll(async () => {
      const light = (await page.locator(".nav-light").boundingBox())!;
      const active = (await page.locator(".catalog [aria-pressed=true]").boundingBox())!;
      return light && active ? Math.hypot(light.x - active.x, light.y - active.y) : Infinity;
    }).toBeLessThan(1);
  }
});
