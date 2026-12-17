import { expect, test } from "@playwright/test";

test("only explicit confirmation creates a simulated record", async ({ page }) => {
  await page.goto("/#trading");
  const review = page.getByRole("button", { name: "核对委托" });
  await review.click();
  await page.keyboard.press("Escape");
  await expect(page.locator(".canvas")).toContainText("模拟委托 0 笔");
  await review.click();
  await expect(page.getByRole("dialog")).toContainText("123.50");
  await page.getByText("确认记录模拟委托").click();
  await expect(page.locator(".canvas")).toContainText("模拟委托 1 笔");
});

test("project notes follow the task through a batch move", async ({ page }) => {
  await page.goto("/#projects");
  await page.getByLabel("封面", { exact: true }).check();
  await page.getByLabel("封面备注").fill("第二版");
  await page.getByLabel("文案", { exact: true }).check();
  await page.getByRole("button", { name: "交付", exact: true }).click();
  await page.getByText("移到列尾").click();
  await expect(page.locator(".canvas")).toContainText("交付 2 / 3");
  await page.getByLabel("封面", { exact: true }).check();
  await expect(page.getByLabel("封面备注")).toHaveValue("第二版");
});

test("kanban cancels across columns, drops in an empty column and returns by keyboard", async ({ page }) => {
  await page.goto("/#kanban");
  const card = page.getByRole("button", { name: "主唱" });
  const box = (await page.locator(".fk-board").boundingBox())!;
  for (const cancel of [true, false]) {
    await card.hover();
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * .85, box.y + 65, { steps: 6 });
    await expect(card).toHaveAccessibleDescription(/待录/);
    if (cancel) await page.keyboard.press("Escape");
    await page.mouse.up();
    await expect(card).toHaveAccessibleDescription(cancel ? /待录/ : /完成/);
  }
  await card.press("ArrowLeft");
  await expect(card).toHaveAccessibleDescription(/混音/);
  await expect(card).toBeFocused();
});

test("zoom keeps the cursor and both endpoints independent", async ({ page }) => {
  await page.goto("/#timeline");
  const axis = page.locator(".fk-timeline");
  await axis.getByRole("button", { name: "4×" }).click();
  await axis.getByRole("slider").first().press("ArrowRight");
  await axis.getByRole("slider").last().press("ArrowLeft");
  await expect(axis).toContainText("游标 31 秒 · 选段 20 – 79 秒");
});

test("virtual navigation mounts a bounded slice and only commits on activation", async ({ page }) => {
  await page.goto("/#virtual");
  const list = page.getByRole("listbox");
  await list.press("End");
  await expect(list.getByRole("option").last()).toHaveText("录音 10000");
  expect(await list.getByRole("option").count()).toBeLessThan(15);
  await list.press("Escape");
  await expect(list.getByRole("option", { selected: true })).toContainText("录音 1");
  await list.press("End");
  await list.press("Enter");
  await expect(list.getByRole("option", { selected: true })).toContainText("录音 10000");
});
