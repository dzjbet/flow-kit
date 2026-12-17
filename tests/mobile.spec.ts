import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 375, height: 812 }, hasTouch: true, deviceScaleFactor: 2, reducedMotion: "reduce" });

test("touch activation stays single and preserves the task draft across a batch transfer", async ({ page }) => {
  await page.goto("/#switch");
  const toggle = page.getByRole("switch", { name: "自动播放" });
  for (let i = 0; i < 10; i++) {
    await toggle.tap();
    await expect(toggle).toBeChecked({ checked: i % 2 === 1 });
  }

  await page.goto("/#projects");
  const cover = page.getByLabel("封面", { exact: true });
  const note = page.getByLabel("封面备注");
  await cover.tap();
  await note.fill("二版");
  await page.getByRole("button", { name: "交付", exact: true }).tap();
  await page.getByRole("button", { name: "移到列尾" }).tap();
  await expect(page.locator(".canvas")).toContainText("交付 1 / 3");
  await cover.tap();
  await expect(note).toHaveValue("二版");
});

test("touch dismissal and reopening preserve the simulated confirmation boundary", async ({ page }) => {
  await page.goto("/#trading");
  const review = page.getByRole("button", { name: "核对委托" });
  const dialog = page.getByRole("dialog", { name: "核对模拟委托" });
  await review.tap();
  await dialog.getByRole("button", { name: "取消", exact: true }).tap();
  await expect(page.locator(".canvas")).toContainText("模拟委托 0 笔");
  await review.tap();
  await expect(dialog).toContainText("123.50");
  await dialog.getByRole("button", { name: "确认记录模拟委托" }).tap();
  await expect(page.locator(".canvas")).toContainText("模拟委托 1 笔");
});
