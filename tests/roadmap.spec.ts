import { expect, test } from "@playwright/test";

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
