import { test, expect } from "@playwright/test";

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
