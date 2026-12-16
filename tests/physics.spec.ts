import { test, expect } from "@playwright/test";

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
