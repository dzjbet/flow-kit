import { test, expect } from "@playwright/test";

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
