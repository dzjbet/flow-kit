import { test, expect } from "@playwright/test";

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
