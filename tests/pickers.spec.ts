import { expect, test } from "@playwright/test";

test("date navigation respects bounds, cancels and selects leap day", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/#date");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const trigger = button("发行日期 · 2028-01-31");
  await trigger.click();
  await expect(button("2028-01-14")).toBeDisabled();
  await button("2028-01-31").press("Home");
  await expect(button("2028-01-15")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await trigger.click();
  await expect(button("2028-01-31")).toBeFocused();
  await page.keyboard.press("PageDown");
  await expect(button("2028-02-29")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(button("发行日期 · 2028-02-29")).toBeFocused();
});
