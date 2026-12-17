import { expect, test } from "@playwright/test";

test("cascader visits branches without selecting them", async ({ page }) => {
  await page.goto("/#cascader");
  const trigger = page.getByRole("button", { name: "风格 · 流行 / 独立流行" });
  await trigger.click();
  for (const key of ["ArrowDown", "ArrowRight", "ArrowLeft", "ArrowRight"]) await page.keyboard.press(key);
  await expect(trigger).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "风格 · 爵士 / 冷爵士" })).toBeFocused();
});

test("date range discards partial edits and orders reversed endpoints", async ({ page }) => {
  await page.goto("/#date-range");
  const trigger = page.getByRole("button", { name: /巡演 · 2028-02-24/ });
  await trigger.click();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await trigger.click();
  await page.keyboard.press("PageDown");
  await page.keyboard.press("Enter");
  await page.keyboard.press("PageUp");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: /巡演 · 2028-02-24 – 2028-03-24/ })).toBeFocused();
});
