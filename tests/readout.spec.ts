import { expect, test } from "@playwright/test";

test("offscreen updates settle without replay on return", async ({ page }) => {
  await page.goto("/#readout");
  await page.getByRole("button", { name: "进阶组合", exact: true }).click();
  const readout = page.locator(".fk-readout").first();
  await expect(readout.locator(".fk-roll")).toHaveCount(5);
  await readout.evaluate(node => { node.style.display = "none"; });
  await expect(readout.locator(".fk-roll")).toHaveCount(0);
  await page.getByRole("button", { name: "模拟更新", exact: true }).click();
  await expect(readout.locator("[aria-hidden]")).toHaveText("1,000.05");
  await readout.evaluate(node => { node.style.display = ""; });
  await expect(readout.locator(".fk-roll")).toHaveCount(6);
  expect(await readout.locator(".fk-roll > span").evaluateAll(nodes =>
    nodes.every(node => (node as HTMLElement).style.transform === "translateY(0%)"))).toBe(true);
});

test("count retargets while selection and keyboard focus stay current", async ({ page }) => {
  await page.goto("/#readout");
  const button = page.getByRole("button", { name: "切换次数" });
  const visual = page.locator(".fk-readout-value > [aria-hidden]");
  await expect(visual).toHaveText("1");
  await button.press("Enter");
  await expect(visual).toHaveText(/^[2-9]$/);
  const selected = await page.locator(".fk-readout").evaluate(node => {
    const selection = window.getSelection()!;
    selection.selectAllChildren(node);
    return selection.toString();
  });
  expect(selected).toBe("10 次");
  for (let i = 0; i < 5; i++) await button.press("Space");
  await expect(visual).toHaveText("1");
  await expect(button).toBeFocused();
});

test("nested defaults, carry, instant override and reduced motion on narrow screens", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/#readout");
  await page.getByRole("button", { name: "进阶组合", exact: true }).click();
  const update = page.getByRole("button", { name: "模拟更新", exact: true });
  const wheels = page.locator(".fk-roll > span");
  await expect(wheels).toHaveCount(5);
  await update.click();
  const visual = page.locator(".fk-readout-value > [aria-hidden]");
  await expect(visual.last()).toHaveText("1,000.05");
  await expect(page.locator(".fk-roll > span:not([style*='translateY(0%)'])").first()).toBeVisible();
  await expect(visual.nth(1)).toHaveText("+1,000.05");
  await expect.poll(() => wheels.evaluateAll(nodes => nodes.map(n => n.firstChild?.textContent).join(""))).toBe("100005");
  await update.click();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(wheels).toHaveCount(0);
  await expect(visual).toHaveText(["-12.34", "-12.34", "-12.34"]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole("button", { name: "代码", exact: true }).click();
  await expect(page.locator("pre")).toContainText("defaults={{ number:");
  await expect(page.locator("pre")).not.toContainText("../../packages");
});
