import { expect, test, type Page } from "@playwright/test";

async function integration(page: Page, id: string) {
  await page.goto(`/#${id}`);
  await page.getByRole("button", { name: "进阶组合", exact: true }).click();
}

test("lab API and copied source reflect live configuration on narrow screens", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await integration(page, "select");
  await page.getByRole("button", { name: "搜索关" }).click();
  await page.getByRole("button", { name: "API 与接入参数" }).click();
  const docs = page.locator(".api-panel");
  await expect(docs.getByText("getValue?", { exact: true })).toBeVisible({ timeout: 15000 });
  await docs.getByRole("button", { name: "English" }).click();
  await page.getByRole("button", { name: "代码", exact: true }).click();
  await expect(page.locator("pre")).toContainText('locale="en-US"');
  await expect(page.locator("pre")).toContainText("<Integration enabled={false}");
  await expect(page.locator("pre")).not.toContainText("../../packages");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("local form sizing preserves native input size, edits and independent dialog controls", async ({ page }) => {
  await integration(page, "input");
  const input = page.getByRole("textbox", { name: "歌单" });
  const preview = page.locator(".fk-dialog-trigger", { hasText: "预览" });
  await expect(input).toHaveAttribute("size", "24");
  await input.fill("晚风");
  for (const [mode, height] of [["开", "28px"], ["关", "44px"]]) {
    await page.getByRole("button", { name: `紧凑${mode}` }).click();
    await expect(input).toHaveValue("晚风");
    await expect(page.locator(".fk-input")).toHaveCSS("height", height);
    await expect(page.locator(".fk-multi-trigger")).toHaveCSS("height", height);
    await expect(preview).toHaveCSS("height", "36px");
    await preview.click();
    await expect(page.getByRole("button", { name: "返回编辑" })).toHaveCSS("height", height);
    await page.keyboard.press("Escape");
    await expect(preview).toBeFocused();
  }
});

test("nested provider inherits physics, scopes locale and keeps local overrides and focus", async ({ page }) => {
  await integration(page, "time");
  const trigger = page.getByRole("button", { name: /Reminder/ });
  await trigger.click();
  await page.getByRole("spinbutton", { name: "Seconds" }).press("ArrowUp");
  await page.getByRole("button", { name: "Confirm", exact: true }).click();
  await expect(trigger).toContainText("08:00:59");
  const glass = page.getByRole("button", { name: "Glass", exact: true });
  await glass.focus();
  await glass.press("Enter");
  await expect(glass).toBeFocused();
  await expect(glass).toHaveAttribute("data-size", "small");
  await expect(trigger).toContainText("08:00:59");
  await page.getByRole("button", { name: /Meeting/ }).click();
  await expect(page.getByRole("spinbutton")).toHaveCount(2);
  const minute = page.getByRole("spinbutton", { name: "Minutes" });
  await minute.press("Home");
  await minute.press("ArrowUp");
  await expect(minute).toHaveAttribute("aria-valuetext", "00");
  await minute.press("Escape");
  await page.getByRole("button", { name: "英文关" }).click();
  await trigger.click();
  await expect(page.getByRole("spinbutton", { name: "秒" })).toHaveAttribute("aria-valuetext", "59");
});

test("grouped menu shortcuts only activate while open and return focus", async ({ page }) => {
  await integration(page, "context");
  const trigger = page.getByRole("button", { name: "文档操作" });
  await trigger.press("a");
  await expect(page.getByText("操作：未执行")).toBeVisible();
  await trigger.click();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("menuitem", { name: "归档" })).toBeFocused();
  await page.keyboard.press("a");
  await expect(trigger).toBeFocused();
  await expect(page.getByText("操作：archive")).toBeVisible();
});

test("server table never slices the fetched page twice and resets page through the host", async ({ page }) => {
  await integration(page, "basic-table");
  const table = page.getByRole("table", { name: "模拟远端站点" });
  await page.getByRole("button", { name: "下一页" }).click();
  await expect(table).toHaveAttribute("aria-busy", "true");
  await expect(table.getByText("站点 3")).toBeVisible();
  const sort = table.getByRole("button", { name: "编号" });
  await sort.click();
  await expect(table.getByText("站点 1")).toBeVisible();
  await sort.click();
  await expect(table.getByText("站点 5")).toBeVisible();
  await expect(table.getByRole("columnheader")).toHaveAttribute("aria-sort", "descending");
});

test("sheet keyboard moves one custom stop at a time without dismissing", async ({ page }) => {
  await integration(page, "sheet");
  await page.getByRole("button", { name: "打开分档抽屉" }).click();
  const handle = page.locator(".fk-handle");
  for (const [key, height] of [["ArrowUp", 350], ["ArrowUp", 500], ["ArrowDown", 350],
    ["ArrowDown", 200], ["ArrowDown", 200]] as const) {
    await handle.press(key);
    await expect.poll(async () => (await page.locator(".fk-sheet").boundingBox())!.height).toBeCloseTo(height, 0);
  }
});

test("dialog custom title preserves accessible name and preview is not a submission", async ({ page }) => {
  await integration(page, "dialog");
  const trigger = page.getByRole("button", { name: "提醒 08:00:00" });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "编辑提醒" });
  await expect(dialog.locator(".fk-dialog")).toHaveCSS("width", "680px");
  await dialog.getByRole("spinbutton", { name: "秒" }).press("ArrowUp");
  await expect(dialog.getByText("提醒时间 · 08:00:59")).toBeVisible();
  await dialog.getByRole("button", { name: "关闭" }).click();
  await expect(trigger).toBeFocused();
});

test("external popover anchor restores focus and fits a narrow viewport", async ({ page }) => {
  await integration(page, "popover");
  const anchor = page.getByRole("button", { name: "站点说明" });
  await anchor.click();
  const panel = page.getByRole("dialog", { name: "站点说明" });
  await expect(panel).toBeFocused();
  await page.setViewportSize({ width: 320, height: 640 });
  await expect.poll(async () => {
    const box = (await panel.boundingBox())!;
    return box.x >= 0 && box.x + box.width <= 320;
  }).toBe(true);
  await panel.press("Escape");
  await expect(anchor).toBeFocused();
});

test("inline calendar skips disabled weekends and applies the same rule to shortcuts", async ({ page }) => {
  await integration(page, "date");
  const calendar = page.getByRole("group", { name: "预约" });
  await expect(calendar.getByRole("button", { name: "周末" })).toBeDisabled();
  await calendar.getByRole("button", { name: "2028-02-25" }).press("ArrowRight");
  await expect(calendar.getByRole("button", { name: "2028-02-28" })).toBeFocused();
  await calendar.getByRole("button", { name: "月底" }).click();
  await expect(page.getByText("预约日期：2028-02-29")).toBeVisible();
});

test("number formatting never rounds the submitted draft and empty is distinct from zero", async ({ page }) => {
  await integration(page, "number");
  const field = page.getByRole("spinbutton", { name: "单价" });
  await expect(field).toHaveValue("1.24");
  await field.focus();
  await expect(field).toHaveValue("1.235");
  await field.press("Tab");
  await expect(page.getByText("原值：1.235")).toBeVisible();
  await field.focus();
  await field.press("Control+a");
  await field.press("Backspace");
  await expect(field).toHaveValue("");
  await field.press("Enter");
  await expect(page.getByText("原值：未填")).toBeVisible();
  await field.press("ArrowUp");
  await expect(field).toHaveValue("0");
});

test("remote autocomplete preserves alias matches and hides stale rows", async ({ page }) => {
  await integration(page, "autocomplete");
  const field = page.getByRole("combobox", { name: "输入 bj 查询北京" });
  await field.fill("bj");
  await expect(page.getByRole("option", { name: "北京" })).toBeVisible();
  await field.fill("!");
  await expect(page.getByRole("option")).toHaveCount(0);
  await expect(page.getByText("模拟查询失败")).toBeVisible();
  await field.fill("bj");
  await expect(page.getByRole("option", { name: "北京" })).toBeVisible();
  await field.press("ArrowDown");
  await field.press("Enter");
  await expect(field).toHaveValue("北京");
});

test("multi limit counts hidden selections and never silently truncates a batch", async ({ page }) => {
  await integration(page, "multi");
  const trigger = page.getByRole("button", { name: /收件人/ });
  await trigger.click();
  await expect(page.getByRole("button", { name: "全选匹配项" })).toBeDisabled();
  const search = page.getByRole("textbox", { name: "搜索收件人" });
  await search.fill("白");
  await page.getByRole("button", { name: "全选匹配项" }).click();
  await search.fill("");
  await expect(page.getByRole("checkbox", { name: "陈" })).toBeDisabled();
  await search.press("Escape");
  await expect(trigger).toContainText("@白");
});

test("ID select retains identity on reorder and filters without changing the form value", async ({ page }) => {
  await integration(page, "select");
  const city = page.getByRole("combobox", { name: "站点" });
  await page.getByRole("button", { name: "反转顺序" }).click();
  await expect(city).toHaveValue("上海");
  await city.click();
  await city.fill("无结果");
  await expect(page.getByText("没有匹配项")).toBeVisible();
  await expect(page.locator("input[name=city]")).toHaveValue("sh");
  await city.fill("杭");
  await city.press("Enter");
  await expect(page.locator("input[name=city]")).toHaveValue("hz");
  await page.getByRole("button", { name: "清空站点" }).click();
  await expect(page.locator("input[name=city]")).toHaveCount(0);
});
