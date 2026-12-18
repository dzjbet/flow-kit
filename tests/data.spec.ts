import { test, expect, type Locator } from "@playwright/test";

async function fillsRow(highlight: Locator, row: Locator) {
  const bar = await highlight.boundingBox();
  const box = await row.boundingBox();
  return !!bar && !!box && Math.abs(bar.x - box.x) < 1 && Math.abs(bar.width - box.width) < 1
    && Math.abs(bar.height - box.height) < 1 && Math.abs(bar.y - box.y) < 1;
}

test("library combines filters and builds an independent playlist from hidden selections", async ({ page }) => {
  await page.goto("/#table");
  await page.getByLabel("选择 Afterglow").check();
  await page.locator(".fk-multi-trigger").click();
  await page.getByLabel("Theo Vale").check();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "氛围" }).click();
  await expect(page.locator("tbody tr")).toHaveCount(1);
  await page.getByLabel("全选本页").check();
  await page.getByText("生成歌单", { exact: true }).click();
  await page.getByText("清空选择", { exact: true }).click();
  await page.getByText("重置筛选", { exact: true }).click();
  await expect(page.locator(".fk-tree")).toContainText("Blue Hour");
  await expect(page.locator(".fk-tree")).toContainText("Afterglow");
  await expect(page.locator(".table-summary")).toContainText("跨页已选 0 首");
});

test("collapsed group keeps descendants across moves and opens on valid drop", async ({ page }) => {
  await page.goto("/#tree");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await button("收起 通勤").click();
  await expect(button("移动 Blue Hour")).toHaveCount(0);
  await button("移动 通勤").press("ArrowDown");
  await expect(page.locator(".fk-branch").first()).toContainText("夜晚");
  await button("移动 Soft Focus").dragTo(button("移动 通勤"));
  await expect(button("收起 通勤")).toBeVisible();
  await expect(page.locator(".fk-branch > span:last-of-type")).toHaveText(
    ["夜晚", "Night Drive", "通勤", "Soft Focus", "Afterglow", "Blue Hour"]);
});

test("multi-select keeps the trigger stable while tags make room and overflow", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 740 });
  await page.goto("/#multi");
  const trigger = page.locator(".fk-multi-trigger");
  const before = await trigger.boundingBox();
  await trigger.click();
  await page.getByText("全选匹配项", { exact: true }).click();
  await expect(trigger).toContainText("+2");
  await expect(trigger).toHaveAccessibleName(/Sol Atlas/);
  await page.getByLabel("Mira Lane", { exact: true }).uncheck();
  await expect(trigger).toContainText("June Park");
  await expect(trigger).toContainText("+1");
  expect(await trigger.boundingBox()).toEqual(before);
  await page.keyboard.press("Escape");
  await expect(trigger).toHaveAccessibleName("艺人 · Theo Vale、June Park、Sol Atlas");
});

test("multi-select batches visible choices without replacing hidden or disabled values", async ({ page }) => {
  await page.goto("/#multi");
  const trigger = page.locator(".fk-multi-trigger");
  await trigger.click();
  const input = page.getByRole("textbox", { name: "搜索艺人" });
  await expect(input).toBeFocused();
  await input.fill("theo");
  await page.getByText("全选匹配项", { exact: true }).click();
  await input.fill("");
  await expect(page.getByRole("checkbox", { name: "Mira Lane" })).toBeChecked();
  await expect(page.getByRole("checkbox", { name: "Theo Vale" })).toBeChecked();
  await expect(page.getByLabel(/Guest/)).toBeDisabled();
  await input.press("ArrowDown");
  await page.keyboard.press("Space");
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveText(/Theo Vale/);
  await expect(trigger).not.toContainText("Mira");
});

test("multi-select highlight follows hover, focus and reduced motion", async ({ page }) => {
  await page.goto("/#multi");
  await page.locator(".fk-multi-trigger").click();
  const list = page.locator(".fk-multi-list");
  const highlight = page.locator(".fk-multi-highlight");
  const labels = list.locator("label");
  const theo = labels.filter({ hasText: "Theo Vale" });
  const rowBox = (await theo.boundingBox())!;
  await theo.hover({ position: { x: 40, y: 4 } });
  await expect.poll(async () => (await highlight.boundingBox())!.y - (await theo.boundingBox())!.y).toBeLessThan(-1);
  await theo.hover({ position: { x: 40, y: rowBox.height - 4 } });
  await expect.poll(async () => (await highlight.boundingBox())!.y - (await theo.boundingBox())!.y).toBeGreaterThan(1);
  await theo.hover();
  await expect.poll(() => fillsRow(highlight, theo)).toBe(true);

  const search = page.getByRole("textbox", { name: "搜索艺人" });
  await search.focus();
  await search.press("ArrowDown");
  await expect(page.getByLabel("Mira Lane", { exact: true })).toBeFocused();
  await expect.poll(() => fillsRow(highlight, labels.first())).toBe(true);
  await page.keyboard.press("ArrowDown");
  await expect.poll(() => fillsRow(highlight, theo)).toBe(true);

  await page.emulateMedia({ reducedMotion: "reduce" });
  const sol = labels.filter({ hasText: "Sol Atlas" });
  await sol.hover();
  await expect.poll(() => fillsRow(highlight, sol)).toBe(true);
});

test("filters combine without shifting other options and preserve disabled choices", async ({ page }) => {
  await page.goto("/#filters");
  const button = (name: string) => page.getByRole("button", { name });
  const jazz = button("爵士");
  const position = await jazz.boundingBox();
  await button("流行").click();
  await jazz.press("Space");
  await expect(page.getByRole("status")).toContainText("33 首");
  await expect(button("摇滚")).toBeDisabled();
  await expect.poll(() => jazz.boundingBox()).toEqual(position);
  await button("清除筛选").click();
  await expect(page.getByRole("status")).toContainText("47 首");
});

test("search holds composition, flushes Enter once and cancels stale text", async ({ page }) => {
  await page.goto("/#search");
  const field = page.getByRole("textbox");
  const status = page.getByRole("status");
  await field.dispatchEvent("compositionstart");
  await field.fill("月");
  await page.waitForTimeout(320);
  await expect(status).toContainText("已查询 0 次");
  await field.dispatchEvent("compositionend");
  await expect(status).toContainText("已查询 1 次 · 1 条");
  await field.fill("Blue");
  await field.press("Enter");
  await expect(status).toContainText("已查询 2 次");
  await field.fill("nothing");
  await field.press("Escape");
  await page.waitForTimeout(320);
  await expect(status).toContainText("已查询 3 次 · 3 条");
  await expect(field).toHaveValue("");
});

test("select-all affects only this page, global sort returns to page one", async ({ page }) => {
  await page.goto("/#table");
  const all = page.getByRole("checkbox", { name: "全选本页" });
  await page.getByLabel("选择 Afterglow").check();
  expect(await all.evaluate(el => (el as HTMLInputElement).indeterminate)).toBe(true);
  await page.getByLabel("第 2 页").click();
  await all.check();
  await expect(page.locator(".table-summary")).toContainText("已选 5 首");
  await all.uncheck();
  await expect(page.locator(".table-summary")).toContainText("已选 1 首");
  await page.getByRole("button", { name: "播放次数" }).click();
  await expect(page.locator(".fk-pagination [aria-current]")).toHaveText("1");
  await expect(page.locator("tbody tr").nth(1)).toContainText("Drift");
  await page.getByRole("button", { name: "播放次数" }).click();
  await expect(page.getByLabel("选择 Afterglow")).toBeChecked();
});

test("pagination keeps state across sizes and only commits confirmed page limits", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#pagination");
  const card = page.locator(".demo-card");
  const select = card.getByRole("combobox");
  const last = card.getByLabel("末页");
  await last.click();
  for (const [size, height, icon] of [["mini", 24, 14], ["small", 28, 16], ["medium", 36, 18], ["large", 44, 20], ["small", 28, 16]] as const) {
    await page.getByRole("group", { name: "全局控件尺寸" }).getByRole("button", { name: size }).click();
    await expect(select).toHaveCSS("height", `${height}px`);
    await expect(last).toHaveCSS("height", `${height}px`);
    await expect(last).toHaveCSS("width", `${height}px`);
    await expect(last.locator("svg")).toHaveCSS("width", `${icon}px`);
    await expect(card.getByLabel("第 24 页")).toHaveCSS("height", `${height}px`);
    await expect(last).toBeDisabled();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  await select.click();
  await select.press("ArrowDown");
  await select.press("Escape");
  await expect(select).toBeFocused();
  await expect(select).toContainText("10 条");
  await expect(last).toBeDisabled();
  await select.click();
  await card.getByRole("option", { name: "50 条 / 页" }).click();
  await expect(select).toBeFocused();
  await expect(card.locator(".data-summary")).toContainText("1–50");
  await expect(card.getByLabel("首页")).toBeDisabled();
});

test("pager has a bounded window and a short last page", async ({ page }) => {
  await page.goto("/#pagination");
  const pager = page.getByRole("navigation", { name: "分页" });
  await expect(pager.getByRole("button")).toHaveCount(7);
  await expect(pager.getByLabel("上一页")).toBeDisabled();
  await pager.getByLabel("第 4 页").click();
  for (const key of ["ArrowRight", "ArrowRight", "ArrowLeft", "ArrowRight", "ArrowLeft"]) {
    await page.keyboard.press(key);
  }
  await expect(pager.getByLabel("第 5 页")).toBeFocused();
  await expect(pager.locator(".fk-page-window button")).toHaveText(["3", "4", "5", "6", "7"]);
  await page.keyboard.press("End");
  await expect(pager.getByLabel("下一页")).toBeDisabled();
  await expect(pager.getByLabel("第 24 页")).toBeFocused();
  await expect(page.locator(".data-summary")).toContainText("231–236");
  await page.keyboard.press("ArrowLeft");
  await expect(pager.getByLabel("第 23 页")).toHaveAttribute("aria-current", "page");
});
