import { test, expect } from "@playwright/test";

test("form captures accepted values, locks during save and retries the same draft", async ({ page }) => {
  await page.goto("/#form");
  const form = page.getByRole("form", { name: "播放方案" });
  const title = form.getByRole("textbox");
  const quality = form.getByRole("combobox");
  const fade = form.getByRole("slider");
  const toggle = form.getByRole("switch");
  const submit = form.getByRole("button", { name: "保存方案" });
  await title.fill("");
  await submit.click();
  await expect(title).toBeFocused();
  await title.fill("通勤");
  await quality.press("a");
  await expect(quality).toHaveText("FLAC · 无损");
  await quality.press("Enter");
  await toggle.click();
  await fade.press("ArrowRight");
  await expect(fade).toHaveAttribute("aria-valuetext", "6 秒");
  await form.getByRole("checkbox").check();
  await submit.click();
  for (const control of [title, quality, fade, toggle, submit]) await expect(control).toBeDisabled();
  await expect(form.getByRole("status")).toContainText("保存失败");
  await expect(title).toHaveValue("通勤");
  await form.getByText("重试", { exact: true }).click();
  await expect(form.getByRole("status")).toContainText("通勤 · aac · 6s · 单曲");
  await form.getByText("重置方案").click();
  await expect(toggle).toBeChecked();
  await expect(title).toHaveValue("夜间收听");
});

test("free slider retains near-mark input and changing the mode never commits", async ({ page }) => {
  await page.goto("/#slider");
  await page.getByText("自由", { exact: true }).click();
  const slider = page.getByRole("slider", { name: "耳机音量" });
  const box = (await slider.boundingBox())!;
  await page.mouse.click(box.x + box.width * .51, box.y + 20);
  await expect(slider).toHaveValue("51");
  await page.getByText("刻度磁吸", { exact: true }).click();
  await expect(slider).toHaveValue("51");
});

test("progressive slider resists leaving a mark but allows precise keyboard steps", async ({ page }) => {
  await page.goto("/#slider");
  const slider = page.getByRole("slider", { name: "耳机音量" });
  const box = (await slider.boundingBox())!;
  const move = (percent: number) => page.mouse.move(box.x + box.width * percent / 100, box.y + 20);
  await move(65);
  await page.mouse.down();
  for (const [at, value] of [[53, 53], [52, 50], [53, 50], [54, 54], [50, 50]]) {
    await move(at);
    await expect(slider).toHaveValue(String(value));
  }
  await page.mouse.up();
  await slider.press("ArrowLeft");
  await expect(slider).toHaveValue("49");
  await page.getByText("刻度磁吸", { exact: true }).click();
  await expect(slider).toHaveValue("49");
});

test("select ignores offline options for mouse and keyboard", async ({ page }) => {
  await page.goto("/#select");
  const select = page.getByRole("combobox");
  await select.click();
  const offline = page.getByRole("option", { name: /离线/ });
  await expect(offline).toBeDisabled();
  // Wait for the opening clip to expose the disabled row before forcing a click.
  await offline.hover();
  await offline.click({ force: true });
  await expect(select).toHaveText("无线耳机");
  await expect(select).toHaveAttribute("aria-expanded", "true");
  await select.press("ArrowDown");
  await select.press("Enter");
  await expect(select).toHaveText("客厅音响");
});

test("elastic switch previews the midpoint without changing the accepted value", async ({ page }) => {
  await page.goto("/#switch");
  const toggle = page.getByRole("switch", { name: "新歌提醒" });
  const box = (await toggle.boundingBox())!;
  await page.mouse.move(box.x + 14, box.y + 14);
  await page.mouse.down();
  await page.mouse.move(box.x + 24, box.y + 14, { steps: 5 });
  await expect(toggle.locator(".fk-switch-fill")).toHaveCSS("opacity", "0.5");
  await expect.poll(async () => (await toggle.locator(".fk-knob").boundingBox())!.width).toBeGreaterThan(25);
  await expect(toggle).not.toBeChecked();
  await page.mouse.up();
  await expect(toggle).toBeChecked();
  await page.getByText("跟手拖动", { exact: true }).click();
  await expect(toggle).toBeChecked();
  await expect(toggle.locator(".fk-switch-fill")).toHaveCount(0);
});

test("switch drag is provisional, cancels with Escape, and releases exactly once", async ({ page }) => {
  await page.goto("/#switch");
  const toggle = page.getByRole("switch", { name: "自动播放" });
  const box = (await toggle.boundingBox())!;
  for (const cancel of [true, false]) {
    await page.mouse.move(box.x + 34, box.y + 14);
    await page.mouse.down();
    await page.mouse.move(box.x + 14, box.y + 14, { steps: 5 });
    if (cancel) await toggle.press("Enter");
    await expect(toggle).toBeChecked();
    if (cancel) await page.keyboard.press("Escape");
    await page.mouse.up();
    await expect(toggle).toBeChecked({ checked: cancel });
  }
  await toggle.press("Space");
  await expect(toggle).toBeChecked();
  await toggle.click();
  await expect(toggle).not.toBeChecked();
});

test("invalid button submit focuses the native input and count matches maxLength units", async ({ page }) => {
  await page.goto("/#input");
  const field = page.getByRole("textbox");
  await page.getByText("检查名称").click();
  await expect(field).toBeFocused();
  await field.fill("夜航🎵");
  await expect(page.locator(".fk-count")).toHaveText("4 / 24");
  await expect(field).toHaveAccessibleDescription("最多 24 个字符");
  await page.getByRole("button", { name: "清空歌单名称" }).click();
  await expect(page.locator(".fk-count")).toHaveText("0 / 24");
});

test("a busy button retains width and accessible name and blocks activation", async ({ page }) => {
  await page.goto("/#press");
  const action = page.getByRole("button", { name: "加入收藏" });
  const box = (await action.boundingBox())!;
  await page.getByText("模拟等待").click();
  await expect(action).toBeDisabled();
  await expect(action).toHaveAttribute("aria-busy", "true");
  expect((await action.boundingBox())!.width).toBe(box.width);
  await page.mouse.click(box.x + 20, box.y + 20);
  await page.getByText("结束等待").click();
  await action.press("Enter");
  await expect(page.getByRole("button", { name: "已收藏" })).toBeVisible();
});
test("mixed checkbox selects only eligible reminders and supports keyboard reversal", async ({ page }) => {
  await page.goto("/#checkbox");
  const all = page.getByRole("checkbox", { name: "全部提醒" });
  const required = page.getByRole("checkbox", { name: /系统通知/ });
  await expect(all).toBeChecked({ indeterminate: true });
  await all.press("Space");
  await expect(all).toBeChecked();
  await expect(page.locator(".fk-checkbox input:enabled:checked")).toHaveCount(4);
  await page.getByText("歌单更新", { exact: true }).click();
  await expect(all).toBeChecked({ indeterminate: true });
  await all.click();
  await all.click();
  await expect(page.locator(".fk-checkbox input:enabled:checked")).toHaveCount(0);
  await expect(required).toBeDisabled();
  await expect(required).toBeChecked();
});
