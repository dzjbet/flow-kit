import { test, expect } from "@playwright/test";

test("tree blocks cycles, moves between groups and outdents", async ({ page }) => {
  await page.goto("/#tree");
  const grip = (name: string) => page.getByRole("button", { name: `移动 ${name}` });
  const order = page.locator(".fk-branch > span:last-child");
  await grip("通勤").dragTo(grip("Blue Hour"));
  await expect(order.first()).toHaveText("通勤");
  await grip("Afterglow").dragTo(grip("夜晚"));
  await expect(order.nth(3)).toHaveText("Afterglow");
  await grip("Afterglow").press("ArrowLeft");
  await expect(order.nth(4)).toHaveText("Afterglow");
  await grip("Afterglow").press("ArrowUp");
  await expect(order.nth(2)).toHaveText("Afterglow");
});

test("card artwork expands and previous details become inert", async ({ page }) => {
  await page.goto("/#card");
  const first = page.getByRole("button", { name: "Afterglow" });
  await first.click();
  await expect.poll(async () => (await first.locator(".cover").boundingBox())!.width).toBeGreaterThan(140);
  await page.getByRole("button", { name: "Blue Hour" }).click();
  await expect(first).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator(".fk-card [inert]")).toContainText("Mira Lane");
});
