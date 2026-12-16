import { test, expect } from "@playwright/test";

test("notification focus pauses expiration; undo and timeout have different effects", async ({ page }) => {
  await page.goto("/#toast");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await button("收藏").click();
  await button("撤销").focus();
  const progress = page.locator(".fk-toast-content i");
  const scale = () => progress.evaluate(el => new DOMMatrix(getComputedStyle(el).transform).a);
  const frozen = await scale();
  await page.waitForTimeout(250);
  expect(await scale()).toBeCloseTo(frozen, 2);
  await button("撤销").click();
  await expect(button("收藏")).toBeEnabled();
  await button("收藏").click();
  await expect(button("撤销")).toBeVisible();
  await expect(button("撤销")).toHaveCount(0, { timeout: 6500 });
  await expect(button("已收藏")).toBeDisabled();
});

test("locked sheet stays open while its list scrolls, with explicit exit", async ({ page }) => {
  await page.goto("/#sheet");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await button("查看队列").click();
  await button("锁定抽屉").click();
  await button("展开抽屉").press("ArrowUp");
  await button("收起一半").press("ArrowDown");
  await page.keyboard.press("Escape");
  await page.mouse.click(10, 10);
  await expect(button("展开抽屉")).toBeVisible();
  await page.getByText("Moonrise", { exact: true }).scrollIntoViewIfNeeded();
  await expect(button("完成")).toBeInViewport();
  await button("完成").click();
  await expect(button("查看队列")).toBeFocused();
});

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
