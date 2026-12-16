import { test, expect } from "@playwright/test";

test("navigation follows rapid reversals and stays aligned across axes", async ({ page }) => {
  await page.goto("/#nav");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  for (const mode of ["丝滑", "拉伸", "流体"]) {
    await page.getByRole("group", { name: "导航手感" }).getByText(mode).click();
    for (const title of ["电台", "专辑", "最近播放", "电台", "我的收藏"]) await button(title).click();
    await expect.poll(async () => {
      const light = (await page.locator(".nav-example .fk-selection").boundingBox())!;
      return Math.abs(light.y - (await button("我的收藏").boundingBox())!.y);
    }).toBeLessThan(1);
  }
  await page.reload();
  await expect(button("流体")).toHaveAttribute("aria-pressed", "true");
  for (const width of [1400, 375]) {
    await page.setViewportSize({ width, height: 780 });
    await page.goto(width === 1400 ? "/#wheel" : "/#sort");
    await expect.poll(async () => {
      const light = (await page.locator(".nav-light").boundingBox())!;
      const active = (await page.locator(".catalog [aria-pressed=true]").boundingBox())!;
      return light && active ? Math.hypot(light.x - active.x, light.y - active.y) : Infinity;
    }).toBeLessThan(1);
  }
});
