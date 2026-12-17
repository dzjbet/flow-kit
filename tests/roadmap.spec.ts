import { expect, test } from "@playwright/test";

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
