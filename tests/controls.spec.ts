import { test, expect } from "@playwright/test";

test("a busy button retains width and accessible name and blocks activation", async ({ page }) => {
  await page.goto("/#press");
  const action = page.getByRole("button", { name: "加入收藏" });
  const box = (await action.boundingBox())!;
  await page.getByText("模拟等待").click();
  await expect(action).toBeDisabled();
  await expect(action).toHaveAttribute("aria-busy", "true");
  expect((await action.boundingBox())!.width).toBe(box.width);
  await page.mouse.click(box.x + 20, box.y + 20);
  await page.getByText("结束等待").click();
  await action.press("Enter");
  await expect(page.getByRole("button", { name: "已收藏" })).toBeVisible();
});
