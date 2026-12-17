import { expect, test } from "@playwright/test";

test("AI guide copies the visible scenario and resets feedback when switching", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.addInitScript(() => Object.defineProperty(navigator, "clipboard", {
    value: { writeText: (text: string) => sessionStorage.setItem("copied", text) },
  }));
  await page.goto("/#install");
  await expect(page.locator(".docs pre").first()).toHaveText("npm install @flowkit-ui/react motion@12");
  await page.getByRole("button", { name: "打开 AI 接入指南" }).click();
  await expect(page).toHaveURL(/#ai$/);
  await expect(page.getByRole("heading", { name: "AI 接入指南" })).toBeInViewport();
  const texts = new Set();
  for (const name of ["全面重构", "精简接入", "日常开发"]) {
    await page.getByRole("button", { name, exact: true }).press("Enter");
    const text = await page.locator(".agent-prompt").innerText();
    await page.getByRole("button", { name: "复制提示词" }).click();
    await expect(page.getByRole("button", { name: "已复制" })).toBeVisible();
    expect(await page.evaluate(() => sessionStorage.copied)).toBe(text);
    expect(text).toContain("@flowkit-ui/react check");
    texts.add(text);
  }
  expect(texts.size).toBe(3);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
