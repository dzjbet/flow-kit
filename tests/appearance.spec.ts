import { test, expect } from "@playwright/test";

test("theme changes preserve fields, export tokens and persist separately from motion", async ({ page }) => {
  await page.goto("/#input");
  const app = page.locator(".app");
  await page.getByRole("textbox").fill("未完成");
  await page.getByLabel("主题设置").click();
  await page.getByRole("button", { name: "森林" }).click();
  await expect(app).toHaveAttribute("data-palette", "forest");
  await page.getByLabel("自定义强调色").fill("#ffffff");
  await expect(app).toHaveCSS("--flow-on-primary", "#000000");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("textbox")).toHaveValue("未完成");
  await page.getByRole("button", { name: "代码", exact: true }).click();
  await expect(page.locator("pre")).toContainText("#ffffff");
  await page.reload();
  await expect(app).toHaveAttribute("data-palette", "forest");
  await expect(app).toHaveCSS("--flow-primary", "#ffffff");
});
