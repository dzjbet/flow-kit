import { test, expect } from "@playwright/test";

test("input shakes on rejected submit, keeps focus and respects reduced motion", async ({ page }) => {
  await page.goto("/#input");
  const field = page.getByRole("textbox");
  const shell = page.locator(".fk-input");
  await field.press("Enter");
  await expect.poll(() => shell.evaluate(el => Math.abs(new DOMMatrix(getComputedStyle(el).transform).m41)),
    { intervals: [16, 32] }).toBeGreaterThan(.2);
  await expect(field).toBeFocused();
  await field.fill("夜航");
  await field.press("Enter");
  await expect(field).toHaveAccessibleDescription("名称校验通过");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await field.fill("");
  await field.press("Enter");
  await expect(field).toHaveAccessibleDescription("请填写歌单名称");
  await expect(shell).toHaveCSS("transform", "none");
});

test("table sorts numbers and keeps selected IDs through filtering", async ({ page }) => {
  await page.goto("/#table");
  const first = page.locator("tbody tr").first();
  const checked = page.getByRole("checkbox", { name: "选择 Afterglow" });
  await checked.check();
  const sort = page.getByRole("button", { name: "播放次数" });
  await sort.click();
  await expect(first).toContainText("Soft Focus");
  await sort.click();
  await expect(first).toContainText("Blue Hour");
  await expect(checked).toBeChecked();
  const search = page.getByRole("textbox");
  const top = (await search.boundingBox())!.y;
  await search.fill("不存在");
  await expect(first).toHaveText("没有匹配的歌曲");
  expect((await search.boundingBox())!.y).toBeCloseTo(top, 0);
  await page.getByRole("button", { name: "清空搜索歌曲或艺人" }).click();
  await expect(checked).toBeChecked();
  await expect(first).toContainText("Blue Hour");
});

test("input keeps the caret, blur validates and clear returns focus", async ({ page }) => {
  await page.goto("/#input");
  const input = page.getByRole("textbox", { name: "歌单名称" });
  await input.press("Tab");
  await expect(input).toHaveAccessibleDescription("请填写歌单名称");
  await input.fill("我的歌单");
  await input.press("ArrowLeft");
  await page.keyboard.insertText("曲");
  await expect(input).toHaveValue("我的歌曲单");
  await expect(input).toHaveAccessibleDescription("最多 24 个字符");
  await page.getByRole("button", { name: "清空歌单名称" }).click();
  await expect(input).toBeFocused();
  await expect(input).toHaveValue("");
});
