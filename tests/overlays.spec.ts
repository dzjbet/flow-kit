import { test, expect } from "@playwright/test";

test("context menu clamps to viewport, skips disabled actions and restores focus", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/#context");
  const trigger = page.getByRole("button", { name: "Blue Hour 操作" });
  const menu = page.getByRole("menu");
  await trigger.click({ button: "right", position: { x: 190, y: 40 } });
  await expect(menu).toBeInViewport({ ratio: .99 });
  await expect(page.getByRole("menuitem", { name: "收藏曲目" })).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("menuitem", { name: "下一首播放" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await expect(page.getByRole("status")).toContainText("未加入队列");
  await trigger.press("Shift+F10");
  await page.keyboard.press("End");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status")).toContainText("已加入队列");
  await trigger.click();
  await page.getByRole("menuitem", { name: "收藏曲目" }).click();
  await expect(page.getByRole("status")).toContainText("已收藏");
});

test("tooltip is described before hover, follows focus and escapes a clipping panel", async ({ page }) => {
  await page.goto("/#tooltip");
  const bell = page.getByRole("button", { name: "新歌提醒" });
  const tip = page.getByRole("tooltip");
  await expect(bell).toHaveAccessibleDescription("开启新歌提醒");
  await page.locator(".tip-tools").evaluate(el => el.style.overflow = "hidden");
  await bell.hover();
  await expect(tip).toHaveCount(0);
  await expect(tip).toBeVisible();
  await tip.hover();
  await page.keyboard.press("Escape");
  await expect(tip).toHaveCount(0);
  await bell.press("Tab");
  await expect(tip).toHaveText("开启云端同步");
  await page.keyboard.press("Enter");
  await expect(tip).toHaveText("关闭云端同步");
});

test("grouped tooltips reuse the surface through quick reversals and keep actions idle", async ({ page }) => {
  await page.goto("/#tooltip");
  const buttons = page.locator(".tip-tools button");
  const tip = page.getByRole("tooltip");
  await buttons.first().hover();
  await expect(tip).toBeVisible();
  const surface = await tip.elementHandle();
  const lineCounts = tip.evaluate(node => new Promise<number[]>(resolve => {
    const samples: number[] = [];
    const range = document.createRange();
    const sample = () => {
      range.selectNodeContents(node.querySelector("span")!);
      samples.push(range.getClientRects().length);
      if (samples.length === 24) resolve(samples);
      else requestAnimationFrame(sample);
    };
    sample();
  }));
  for (const i of [2, 1, 0, 1, 2]) {
    await buttons.nth(i).hover();
    expect(await surface!.textContent()).toContain(["新歌提醒", "云端同步", "电台模式"][i]);
  }
  expect(Math.max(...await lineCounts)).toBe(1);
  await expect(tip.locator("span")).toHaveCSS("opacity", "1");
  await expect(page.locator(".tip-tools [aria-pressed=true]")).toHaveCount(0);
  await expect.poll(async () => {
    const box = (await tip.boundingBox())!;
    const anchor = (await buttons.last().boundingBox())!;
    return Math.abs(box.x + box.width / 2 - anchor.x - anchor.width / 2);
  }).toBeLessThan(1);
  await page.mouse.move(0, 0);
  await expect(tip).toHaveCount(0);
});

test("compact stack keeps the newest card above older and departing cards", async ({ page }) => {
  await page.goto("/#toast");
  await page.getByRole("button", { name: "自动收拢" }).click();
  const add = page.getByRole("button", { name: "模拟切歌" });
  for (let i = 0; i < 5; i++) await add.click();
  const latest = page.locator(".fk-toast:not([inert]) .fk-toast-content:not([inert])");
  await expect(latest).toHaveCount(1);
  await expect.poll(() => latest.evaluate(node => {
    const box = node.getBoundingClientRect();
    const front = document.elementFromPoint(box.left + box.width / 2, box.top + 5);
    return front?.closest(".fk-toast") === node.closest(".fk-toast");
  })).toBe(true);
});

test("compact notifications expose older actions only while browsing", async ({ page }) => {
  await page.goto("/#toast");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await button("自动收拢").click();
  await button("收藏").click();
  await button("模拟切歌").click();
  const toggle = page.locator(".fk-toast-toggle");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(button("撤销")).toHaveCount(0);
  await page.locator(".fk-toasts").hover();
  await expect(button("撤销")).toBeVisible();
  await button("撤销").focus();
  await page.mouse.move(0, 0);
  await page.waitForTimeout(300);
  await expect(button("撤销")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.press("Enter");
  await button("撤销").focus();
  await toggle.focus();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.press("Enter");
  await button("撤销").press("Enter");
  await expect(button("收藏")).toBeEnabled();
  await expect(page.locator(".fk-toast")).toHaveCount(2);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await button("平铺").click();
  await expect(toggle).toHaveCount(0);
  await expect(page.locator(".fk-toast[inert]")).toHaveCount(0);
  await button("收藏").click();
  await button("清空").click();
  await expect(page.locator(".fk-toast")).toHaveCount(0);
  await expect(button("已收藏")).toBeDisabled();
});

test("notification focus pauses expiration; undo and timeout have different effects", async ({ page }) => {
  await page.goto("/#toast");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await button("收藏").click();
  await button("撤销").focus();
  const progress = page.locator(".fk-toast-content i");
  const scale = () => progress.evaluate(el => new DOMMatrix(getComputedStyle(el).transform).a);
  const frozen = await scale();
  await page.waitForTimeout(250);
  expect(await scale()).toBeCloseTo(frozen, 2);
  await button("撤销").click();
  await expect(button("收藏")).toBeEnabled();
  await button("收藏").click();
  await expect(button("撤销")).toBeVisible();
  await expect(button("撤销")).toHaveCount(0, { timeout: 6500 });
  await expect(button("已收藏")).toBeDisabled();
});

test("sheet depth follows the handle and a top-edge touch can only fold the list", async ({ page, context }) => {
  const errors: string[] = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/#sheet");
  await page.getByRole("button", { name: "查看队列" }).click();
  const handle = page.locator(".fk-handle");
  const sheet = page.locator(".fk-sheet");
  const body = page.locator(".fk-sheet-body");
  const height = async () => (await sheet.boundingBox())!.height;
  const scale = () => page.locator(".fk-sheet-background").evaluate(el =>
    new DOMMatrix(getComputedStyle(el).transform).a);
  await expect.poll(height).toBeCloseTo(310, 0);
  await expect.poll(scale).toBeCloseTo(.97, 2);
  await handle.press("Enter");
  await expect.poll(height).toBeCloseTo(620, 0);
  await expect.poll(scale).toBeCloseTo(.94, 2);
  await expect(sheet).toHaveCSS("border-top-left-radius", "14px");
  const session = await context.newCDPSession(page);
  async function pull() {
    for (const y of [340, 370, 400, 440, 500, 560, 620, 690, 740, 0]) {
      await session.send("Input.dispatchTouchEvent", {
        type: y === 340 ? "touchStart" : y ? "touchMove" : "touchEnd",
        touchPoints: y ? [{ x: 140, y }] : [],
      });
    }
  }
  await body.evaluate(el => { el.scrollTop = 120; });
  await pull();
  await expect.poll(() => body.evaluate(el => el.scrollTop)).toBe(0);
  await expect(handle).toHaveAttribute("aria-expanded", "true");
  await pull();
  await expect(handle).toHaveAttribute("aria-expanded", "false");
  await expect.poll(height).toBeCloseTo(310, 0);
  await page.keyboard.press("Escape");
  await expect(sheet).toHaveCount(0);
  await expect.poll(scale).toBe(1);
  expect(errors).toEqual([]);
});

test("locked sheet stays open while its list scrolls, with explicit exit", async ({ page }) => {
  await page.goto("/#sheet");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await button("查看队列").click();
  await button("锁定抽屉").click();
  await button("展开抽屉").press("ArrowUp");
  await button("收起一半").press("ArrowDown");
  await page.keyboard.press("Escape");
  await page.mouse.click(10, 10);
  await expect(button("展开抽屉")).toBeVisible();
  await page.getByText("Moonrise", { exact: true }).scrollIntoViewIfNeeded();
  await expect(button("完成")).toBeInViewport();
  await button("完成").click();
  await expect(button("查看队列")).toBeFocused();
});

test("reduced motion releases the modal and restores focus on every close", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#dialog");
  const trigger = page.getByRole("button", { name: "详情" });
  for (let i = 0; i < 2; i++) {
    await trigger.click();
    await expect(page.locator(".fk-dialog")).toHaveCSS("transform", "none");
    await page.keyboard.press("Escape");
    await expect(page.locator("dialog[open]")).toHaveCount(0);
    await expect(trigger).toBeFocused();
  }
});

test("reopening a dialog during exit keeps the same focused editor", async ({ page }) => {
  await page.goto("/#dialog");
  const trigger = page.getByRole("button", { name: "详情" });
  await trigger.click();
  const field = page.getByRole("textbox", { name: "曲目名称" });
  await field.focus();
  const reused = await field.evaluate(async input => {
    const dialog = input.closest("dialog")!;
    const button = dialog.parentElement!.querySelector<HTMLButtonElement>(".fk-dialog-trigger")!;
    // Simulate a controlled host reversing open before the exiting layer is removed.
    dialog.dispatchEvent(new Event("cancel", { cancelable: true }));
    await new Promise(requestAnimationFrame);
    const exiting = dialog.inert;
    button.click();
    await new Promise(requestAnimationFrame);
    return exiting && dialog.open && !dialog.inert && input.isConnected;
  });
  expect(reused).toBe(true);
  await expect(field).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
});

test("dirty dialog keeps draft and only the top layer handles Escape", async ({ page }) => {
  await page.goto("/#dialog");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await button("详情").click();
  const field = page.getByRole("textbox", { name: "曲目名称" });
  await field.fill("夜航");
  await page.keyboard.press("Escape");
  await page.mouse.click(8, 8);
  await expect(field).toHaveValue("夜航");
  await button("取消").click();
  await expect(button("继续编辑")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(button("取消")).toBeFocused();
  await expect(field).toHaveValue("夜航");
  await button("保存修改").click();
  await expect(button("详情")).toBeFocused();
  await expect(page.locator(".album-demo .track strong")).toHaveText("夜航");
  await button("详情").click();
  await field.fill("未保存");
  await button("取消").click();
  await button("放弃修改").click();
  await expect(button("详情")).toBeFocused();
  await expect(page.locator(".album-demo .track strong")).toHaveText("夜航");
});
