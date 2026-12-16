import { test, expect } from "@playwright/test";

test("dirty dialog keeps draft and only the top layer handles Escape", async ({ page }) => {
  await page.goto("/#dialog");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await button("详情").click();
  const field = page.getByRole("textbox", { name: "曲目名称" });
  await field.fill("夜航");
  await page.keyboard.press("Escape");
  await page.mouse.click(8, 8);
  await expect(field).toHaveValue("夜航");
  await button("取消").click();
  await expect(button("继续编辑")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(button("取消")).toBeFocused();
  await expect(field).toHaveValue("夜航");
  await button("保存修改").click();
  await expect(button("详情")).toBeFocused();
  await expect(page.locator(".album-demo .track strong")).toHaveText("夜航");
});
