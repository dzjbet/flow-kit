import { test, expect } from "@playwright/test";

test("spatial disclosure yields on press and follows rapid reversals without losing focus", async ({ page }) => {
  await page.goto("/#expand");
  const panel = page.getByRole("button", { name: "离线收听" });
  const width = (await panel.boundingBox())!.width;
  await panel.hover();
  await page.mouse.down();
  await expect.poll(async () => (await panel.boundingBox())!.width).toBeLessThan(width - 1);
  await expect(panel).toHaveAttribute("aria-expanded", "true");
  await page.mouse.up();
  for (let i = 0; i < 5; i++) await panel.press("Enter");
  await expect(panel).toHaveAttribute("aria-expanded", "true");
  await expect(panel).toBeFocused();
  await expect(page.getByRole("button", { name: "自动下载" })).toBeVisible();
});

test("disclosure closes one level at a time and preserves nested preferences", async ({ page }) => {
  await page.goto("/#expand");
  const download = page.getByRole("button", { name: "自动下载" });
  const offline = page.getByRole("button", { name: "离线收听" });
  const wifi = page.getByRole("switch", { name: "仅 Wi-Fi" });
  await download.click();
  await wifi.click();
  await wifi.press("Escape");
  await expect(download).toBeFocused();
  await expect(wifi).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(offline).toBeFocused();
  await expect(download).toHaveCount(0);
  await offline.click();
  await download.click();
  await expect(wifi).not.toBeChecked();
});

test("corner presses tilt in opposite directions without moving the hit target", async ({ page }) => {
  await page.goto("/#press");
  const button = page.locator(".press-demo .fk-button").first();
  const box = (await button.boundingBox())!;
  for (const side of [-1, 1]) {
    await page.mouse.move(box.x + box.width * (.5 + side * .38), box.y + box.height / 2);
    await page.mouse.down();
    await expect.poll(() => button.locator(".fk-button-face").evaluate((el, sign) =>
      new DOMMatrix(getComputedStyle(el).transform).m31 * sign, side)).toBeGreaterThan(.03);
    expect(await button.boundingBox()).toEqual(box);
    await page.mouse.move(box.x - 20, box.y);
    await page.mouse.up();
  }
  await expect(button).toHaveText("加入收藏");
});

test("magnetic face yields without moving the button or firing on drag out", async ({ page }) => {
  await page.goto("/#press");
  const button = page.getByRole("button", { name: "加入收藏" });
  const box = (await button.boundingBox())!;
  const offset = () => button.locator(".fk-button-face").evaluate(el =>
    new DOMMatrix(getComputedStyle(el).transform).m41);
  await page.mouse.move(box.x + box.width - 6, box.y + 15);
  await expect.poll(offset).toBeGreaterThan(2);
  expect(await button.boundingBox()).toEqual(box);
  await page.mouse.down();
  await page.mouse.move(box.x - 20, box.y);
  await page.mouse.up();
  await expect.poll(offset).toBeCloseTo(0, 0);
  await button.press("Space");
  await expect(page.getByRole("button", { name: "已收藏" })).toBeVisible();
});

test("dock lifts neighbours without moving hit targets or activating on preview", async ({ page }) => {
  await page.goto("/#dock");
  const buttons = page.locator(".fk-dock button");
  const radio = buttons.nth(1);
  const before = (await radio.boundingBox())!;
  const scale = (i: number) => buttons.nth(i).locator("span").evaluate(el =>
    new DOMMatrix(getComputedStyle(el).transform).a);
  await radio.hover();
  await expect.poll(() => scale(1)).toBeGreaterThan(1.35);
  await expect.poll(() => scale(0)).toBeGreaterThan(1.1);
  expect(await radio.boundingBox()).toEqual(before);
  await expect(buttons.nth(2)).toHaveAttribute("aria-pressed", "true");
  await page.evaluate(() => window.dispatchEvent(new Event("blur")));
  await expect.poll(() => scale(1)).toBeCloseTo(1, 2);
  await radio.press("ArrowLeft");
  await expect(buttons.first()).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(buttons.first()).toHaveAttribute("aria-pressed", "true");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await buttons.last().hover();
  await expect.poll(() => scale(4)).toBe(1);
});

test("island preserves paused progress across scenes and restores focus", async ({ page }) => {
  await page.goto("/#island");
  const control = page.locator(".fk-island > button");
  await control.click();
  const mode = page.getByRole("group", { name: "模拟状态" });
  await mode.getByText("下载").click();
  const bar = page.getByRole("progressbar");
  await expect.poll(() => bar.evaluate(el => Number(el.getAttribute("value")))).toBeGreaterThan(0);
  await page.getByRole("button", { name: "暂停", exact: true }).click();
  const value = await bar.getAttribute("value");
  await mode.getByText("收藏").click();
  await mode.getByText("下载").click();
  await expect(bar).toHaveAttribute("value", value!);
  await page.getByRole("button", { name: "继续", exact: true }).press("Escape");
  await expect(control).toBeFocused();
  await expect(control).toHaveAttribute("aria-expanded", "false");
});

test("gallery reverses to its source, preserving focus and host state", async ({ page }) => {
  await page.goto("/#gallery");
  const title = page.getByRole("button", { name: "Night Drive", exact: true });
  const box = (await title.boundingBox())!;
  await title.click();
  await page.keyboard.press("Escape");
  await expect(title).toBeFocused();
  await title.click();
  await expect(page.getByRole("button", { name: "Afterglow" })).toHaveCount(0);
  await page.getByRole("button", { name: "收藏专辑" }).click();
  await page.keyboard.press("Escape");
  await expect(title).toBeFocused();
  await expect.poll(async () => (await title.boundingBox())!.x).toBeCloseTo(box.x, 0);
  await title.click();
  await expect(page.getByRole("button", { name: "已收藏" })).toBeVisible();
});
