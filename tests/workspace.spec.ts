import { test, expect } from "@playwright/test";

test("decimal field keeps edits provisional and commits whole steps without drift", async ({ page }) => {
  await page.goto("/#number");
  const input = page.getByRole("spinbutton", { name: "倍速" });
  const accepted = page.locator(".workspace-demo strong");
  await input.fill("1.23");
  await expect(input).toHaveAttribute("aria-invalid", "true");
  await input.press("Enter");
  await expect(input).toHaveValue("1");
  await input.fill("1.15");
  await expect(accepted).toHaveText("播放速度 · 1×");
  await input.press("Enter");
  await input.press("ArrowUp");
  await expect(input).toHaveValue("1.2");
  await input.hover();
  await page.mouse.wheel(0, 50);
  await expect(input).toHaveValue("1.15");
  const handle = page.locator(".fk-scrub");
  await handle.hover();
  const box = (await handle.boundingBox())!;
  const x = box.x + box.width / 2, y = box.y + box.height / 2;
  await page.mouse.down();
  await page.mouse.move(x + 32, y);
  await expect(input).toHaveValue("1.35");
  await expect(accepted).toHaveText("播放速度 · 1.15×");
  await page.keyboard.press("Escape");
  await page.mouse.up();
  await expect(input).toHaveValue("1.15");
  await handle.hover();
  await page.mouse.down();
  await page.mouse.move(x + 32, y);
  await page.mouse.up();
  await expect(accepted).toHaveText("播放速度 · 1.35×");
});

test("fine wheel movement accumulates, drops reversed deltas and resets on blur", async ({ page }) => {
  await page.goto("/#number");
  const input = page.getByRole("spinbutton");
  await input.focus();
  const scroll = (...deltas: number[]) => input.evaluate((node, values) => {
    for (const deltaY of values)
      node.dispatchEvent(new WheelEvent("wheel", { bubbles: true, cancelable: true, deltaY }));
  }, deltas);
  await scroll(30, -24, -24);
  await expect(input).toHaveValue("1.05");
  await scroll(40);
  await input.blur();
  await input.focus();
  await scroll(12);
  await expect(input).toHaveValue("1.05");
});

test("range moves as a unit, clamps at the edge and cancels endpoint drags", async ({ page }) => {
  await page.goto("/#range");
  const low = page.getByRole("slider", { name: /下限/ });
  const high = page.getByRole("slider", { name: /上限/ });
  const band = page.locator('[data-part="band"]');
  await band.hover();
  const box = (await band.boundingBox())!;
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 2, box.y + 20);
  await page.mouse.up();
  await expect(low).toHaveAttribute("aria-valuenow", "60");
  await expect(high).toHaveAttribute("aria-valuenow", "120");
  await low.hover();
  await page.mouse.down();
  await page.mouse.move(box.x, box.y + 20);
  await expect(low).toHaveAttribute("aria-valuenow", "20");
  await expect(page.locator(".workspace-demo small")).toContainText("已选 60 秒");
  await page.keyboard.press("Escape");
  await page.mouse.up();
  await expect(low).toHaveAttribute("aria-valuenow", "60");
  await high.press("Home");
  await high.press("ArrowLeft");
  await expect(high).toHaveAttribute("aria-valuenow", "60");
  await low.press("ArrowLeft");
  await expect(low).toHaveAttribute("aria-valuenow", "59");
});

test("tabs preview, cancel, reorder and close without losing the selected identity", async ({ page }) => {
  await page.goto("/#workspace");
  const tabs = page.getByRole("tab");
  const grip = page.locator(".fk-tab-grip").first();
  for (const cancel of [true, false]) {
    await grip.hover();
    const box = (await grip.boundingBox())!;
    await page.mouse.down();
    await page.mouse.move(box.x + 143, box.y + 20, { steps: 5 });
    await expect(tabs.first()).toHaveText("收藏");
    if (cancel) await page.keyboard.press("Escape");
    await page.mouse.up();
    await expect(tabs.nth(cancel ? 0 : 1)).toHaveAttribute("aria-selected", "true");
  }
  await expect(page.getByRole("tabpanel")).toContainText("Afterglow");
  await tabs.nth(1).press("Alt+ArrowLeft");
  await expect(tabs.first()).toHaveText("收藏");
  await tabs.first().press("Delete");
  await expect(tabs.first()).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("tabpanel")).toContainText("Blue Hour");
  await tabs.first().press("End");
  await expect(tabs.last()).toBeInViewport();
});

test("tab neighbours hold their slot across midpoint jitter in both directions", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#workspace");
  const grips = page.locator(".fk-tab-grip");
  const first = (await grips.first().boundingBox())!;
  const second = (await grips.nth(1).boundingBox())!;
  const pitch = second.x - first.x;
  const move = (fraction: number) => page.mouse.move(first.x + first.width / 2 + pitch * fraction, first.y + 15);
  const neighbour = () => grips.nth(1).evaluate(el => el.getBoundingClientRect().left);
  await move(0);
  await page.mouse.down();
  for (const [cross, target] of [[.51, second.x], [.6, first.x], [.4, second.x]]) {
    await move(cross);
    await expect.poll(neighbour).toBeCloseTo(target, 0);
    for (const step of [.49, .51, .49, .51, .49]) await move(step);
    await expect.poll(neighbour).toBeCloseTo(target, 0);
  }
  await move(.65);
  await move(.49);
  await page.mouse.up();
  await expect(page.getByRole("tab").nth(1)).toHaveText("收藏");
});

test("tab highlight follows the last selection through reversal, scrolling and reordering", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 810 });
  await page.goto("/#workspace");
  const selected = page.getByRole("tab", { selected: true });
  const highlight = page.locator(".fk-tabs > [role=tablist] > i");
  for (const key of ["End", "Home", "End", "Home", "End", "Alt+ArrowLeft"]) await selected.press(key);
  await expect(selected).toHaveText("下载");
  await expect(selected).toBeInViewport();
  await expect.poll(async () => {
    const light = (await highlight.boundingBox())!;
    const tab = (await selected.locator("..").boundingBox())!;
    return Math.abs(light.x - tab.x);
  }).toBeLessThan(1);
});

test("touch cancellation leaves tabs intact and the next drag can commit", async ({ page, context }) => {
  await page.setViewportSize({ width: 390, height: 790 });
  await page.goto("/#workspace");
  const session = await context.newCDPSession(page);
  const grip = page.locator(".fk-tab-grip").first();
  await grip.scrollIntoViewIfNeeded();
  const box = (await grip.boundingBox())!;
  const touch = (type: string, dx?: number) => session.send("Input.dispatchTouchEvent", {
    type, touchPoints: dx == null ? [] : [{ x: box.x + 10 + dx, y: box.y + 15 }],
  });
  const tabs = page.getByRole("tab");
  for (const cancel of [true, false]) {
    await touch("touchStart", 0);
    await touch("touchMove", 48);
    await touch("touchMove", 130);
    await expect(page.locator(".fk-tabs [data-held=true]")).toHaveCount(1);
    await touch(cancel ? "touchCancel" : "touchEnd");
    await expect(page.locator(".fk-tabs [data-held=true]")).toHaveCount(0);
    await expect(tabs.nth(cancel ? 0 : 1)).toHaveText("收藏");
    if (cancel) await expect.poll(async () => (await grip.boundingBox())!.x).toBeCloseTo(box.x, 0);
  }
});

test("command shortcut, disabled items, nested escape and keyboard selection", async ({ page }) => {
  await page.goto("/#command");
  const trigger = page.getByRole("button", { name: /查找命令/ });
  await trigger.focus();
  await page.keyboard.press("Control+k");
  const input = page.getByRole("combobox", { name: "搜索命令" });
  await expect(input).toBeFocused();
  await input.press("ArrowDown");
  await expect(page.getByRole("option", { selected: true })).toContainText("切换播放模式");
  await expect.poll(async () => {
    const active = (await page.getByRole("option", { selected: true }).boundingBox())!;
    const highlight = (await page.locator(".fk-menu-highlight").boundingBox())!;
    return Math.abs(active.y - highlight.y) + Math.abs(active.height - highlight.height);
  }).toBeLessThan(1);
  await input.press("Enter");
  await expect(page.getByRole("option")).toHaveCount(2);
  await input.press("Escape");
  await expect(page.getByRole("option")).toHaveCount(4);
  await input.fill("missing");
  await expect(page.getByText("没有匹配的命令")).toBeVisible();
  await input.fill("mode");
  await input.press("Enter");
  await input.press("ArrowDown");
  await input.press("Enter");
  await expect(page.getByRole("status")).toHaveText("模拟执行：随机播放");
  await expect(trigger).toBeFocused();
});

test("popover highlight follows the mouse and returns to the confirmed row", async ({ page }) => {
  await page.goto("/#popover");
  await page.getByRole("button", { name: /定时关闭/ }).click();
  const panel = page.getByRole("dialog", { name: "定时设置" });
  const rows = panel.getByRole("button");
  const highlight = panel.locator(".fk-selection");
  const distance = async (i: number) => Math.abs((await highlight.boundingBox())!.y - (await rows.nth(i).boundingBox())!.y);
  for (const i of [2, 1, 0, 1, 2]) await rows.nth(i).hover();
  await expect.poll(() => distance(2)).toBeLessThan(1);
  await expect(rows.nth(1)).toHaveAttribute("aria-pressed", "true");
  await page.mouse.move(0, 0);
  await expect.poll(() => distance(1)).toBeLessThan(1);
});

test("popover fits a clipped narrow host and separates dismissal from selection", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#popover");
  const trigger = page.getByRole("button", { name: /定时关闭/ });
  const panel = page.getByRole("dialog", { name: "定时设置" });
  await trigger.click();
  await expect(panel).toBeInViewport({ ratio: .99 });
  await page.keyboard.press("Tab");
  await expect(panel.getByRole("button").first()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await trigger.click();
  await page.mouse.click(2, 2);
  await expect(panel).toHaveCount(0);
  await expect(trigger).toContainText("30 分钟");
  await trigger.click();
  await panel.getByRole("button").first().click();
  await expect(trigger).toContainText("15 分钟");
  await expect(trigger).toBeFocused();
});
