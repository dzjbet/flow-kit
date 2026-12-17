import { test, expect } from "@playwright/test";

test("preview follows the pointer without selecting, versions keep sort and selection", async ({ page }) => {
  await page.goto("/#basic-table");
  const preview = page.locator(".fk-row-preview");
  const rows = page.locator("tbody tr");
  for (const i of [0, 3, 1, 2, 0]) await rows.nth(i).hover();
  await expect.poll(async () => Math.abs((await preview.boundingBox())!.y - (await rows.first().boundingBox())!.y)).toBeLessThan(1);
  await page.locator("thead").hover();
  await expect(preview).toHaveCSS("opacity", "0");
  await expect(page.locator("tbody :checked")).toHaveCount(0);
  await page.getByLabel("Tides", { exact: true }).check();
  await page.getByRole("button", { name: "播放次数" }).press("Enter");
  for (const name of ["高级", "流动"]) {
    await page.getByRole("button", { name, exact: true }).click();
    await expect(rows.first()).toContainText("Tides");
    await expect(rows.first().getByRole("checkbox")).toBeChecked();
  }
});

test("advanced column drag previews, cancels and commits independently of sorting", async ({ page }) => {
  await page.goto("/#basic-table");
  await page.getByText("高级", { exact: true }).click();
  const grip = page.getByLabel("移动歌曲列");
  const target = page.getByLabel("移动播放次数列");
  const first = page.locator("tbody tr").first().locator("td").nth(2);
  await grip.hover();
  await page.mouse.down();
  const box = (await target.boundingBox())!;
  await page.mouse.move(box.x + 10, box.y + 10);
  await expect(first).not.toHaveCSS("transform", "none");
  await page.keyboard.press("Escape");
  await page.mouse.up();
  await expect(first).toHaveCSS("transform", "none");
  await expect(first).toHaveText("Afterglow");
  await grip.dragTo(target);
  await expect(first).toHaveText("92");
  await grip.press("ArrowLeft");
  await expect(first).toHaveText("Afterglow");
  await expect(page.locator("th[aria-sort]")).toHaveCount(0);
  const handle = page.getByLabel("调整歌曲列宽");
  const width = async () => (await first.boundingBox())!.width;
  const before = await width();
  await handle.press("ArrowRight");
  expect(await width()).toBeCloseTo(before + 12, 0);
  await handle.dblclick();
  expect(await width()).toBeCloseTo(before, 0);
});

test("narrow table keeps expansion accessible with reduced motion and horizontal scroll", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#basic-table");
  await page.getByText("高级", { exact: true }).click();
  const toggle = page.getByLabel("展开详情 Afterglow");
  await toggle.press("Enter");
  await expect(page.getByText(/艺人 · Mira Lane/)).toBeVisible();
  await toggle.press("Escape");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(toggle).toBeFocused();
  const table = page.locator(".fk-table");
  const handle = page.getByLabel("调整歌曲列宽");
  for (let i = 0; i < 5; i++) await handle.press("ArrowRight");
  await table.evaluate(el => { el.scrollLeft = el.scrollWidth; });
  expect(await table.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
  await expect(page.getByLabel("Afterglow", { exact: true })).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});
