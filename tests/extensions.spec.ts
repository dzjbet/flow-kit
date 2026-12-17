import { expect, test } from "@playwright/test";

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
