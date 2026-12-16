import { test, expect } from "@playwright/test";

test("icon reverses repeatedly and ends on the current action", async ({ page }) => {
  await page.goto("/#icon");
  const play = page.locator(".icon-demo button").nth(1);
  for (let i = 0; i < 5; i++) await play.click();
  await expect(play).toHaveText("暂停");
  await expect(play.locator("path")).toHaveAttribute("d", /M5 4L10 4/);
});
