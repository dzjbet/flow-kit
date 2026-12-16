import { test, expect } from "@playwright/test";

test("card artwork expands and previous details become inert", async ({ page }) => {
  await page.goto("/#card");
  const first = page.getByRole("button", { name: "Afterglow" });
  await first.click();
  await expect.poll(async () => (await first.locator(".cover").boundingBox())!.width).toBeGreaterThan(140);
  await page.getByRole("button", { name: "Blue Hour" }).click();
  await expect(first).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator(".fk-card [inert]")).toContainText("Mira Lane");
});
