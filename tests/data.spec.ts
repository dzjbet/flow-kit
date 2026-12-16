import { test, expect } from "@playwright/test";

test("pager has a bounded window and a short last page", async ({ page }) => {
  await page.goto("/#pagination");
  const pager = page.getByRole("navigation", { name: "分页" });
  await expect(pager.getByRole("button")).toHaveCount(7);
  await expect(pager.getByLabel("上一页")).toBeDisabled();
  await pager.getByLabel("第 4 页").click();
  await page.keyboard.press("End");
  await expect(pager.getByLabel("下一页")).toBeDisabled();
  await expect(pager.getByLabel("第 24 页")).toBeFocused();
  await expect(page.locator(".data-summary")).toContainText("231–236");
  await page.keyboard.press("ArrowLeft");
  await expect(pager.getByLabel("第 23 页")).toHaveAttribute("aria-current", "page");
});
