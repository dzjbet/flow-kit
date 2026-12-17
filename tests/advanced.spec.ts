import { test, expect } from "@playwright/test";

test("shared artwork moves between views and returns focus", async ({ page }) => {
  await page.goto("/#pages");
  const enter = page.getByRole("button", { name: "Night Drive" });
  const back = page.getByRole("button", { name: "返回" });
  await enter.click();
  await expect(back).toBeFocused();
  await expect(page.locator(".fk-page-large .cover")).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(enter).toBeFocused();
  await expect(page.locator(".fk-page-small .cover")).toHaveCount(1);
  await expect(back).toHaveCount(0);
});

test("reversing the shared artwork starts at its visible size and leaves one cover", async ({ page }) => {
  await page.goto("/#pages");
  const cover = page.locator(".fk-page-cover");
  const initial = (await cover.boundingBox())!.width;
  const jumps = await page.locator(".fk-pages").evaluate(async root => {
    const width = () => root.querySelector(".fk-page-cover")!.getBoundingClientRect().width;
    const jumps = [];
    for (let i = 0; i < 6; i++) {
      const before = width();
      root.querySelector<HTMLButtonElement>('div[aria-hidden=false] > button')!.click();
      await new Promise(requestAnimationFrame);
      jumps.push(Math.abs(width() - before));
      for (let j = 0; j < 4; j++) await new Promise(requestAnimationFrame);
    }
    return jumps;
  });
  expect(Math.max(...jumps)).toBeLessThan(30);
  await expect(cover).toHaveCount(1);
  await expect.poll(async () => (await cover.boundingBox())!.width).toBeCloseTo(initial, 0);
  await expect(page.getByRole("button", { name: "Night Drive" })).toBeFocused();
});

test("swipe exposes an action without executing it", async ({ page }) => {
  await page.goto("/#actions");
  const face = page.getByRole("group", { name: "Afterglow 操作" });
  const box = (await face.boundingBox())!;
  await face.hover();
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 96, box.y + 40, { steps: 8 });
  await page.mouse.up();
  await expect(page.getByText("未收藏 · 未入队")).toBeVisible();
  await page.getByRole("button", { name: "收藏", exact: true }).click();
  await expect(page.getByText("已收藏 · 未入队")).toBeVisible();
  await face.press("ArrowLeft");
  await face.press("Tab");
  await expect(page.getByRole("button", { name: "加入队列" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(face).toBeFocused();
});

test("elastic actions resist overscroll and cancel without performing an action", async ({ page }) => {
  await page.goto("/#actions");
  const face = page.getByRole("group", { name: "Afterglow 操作" });
  const box = (await face.boundingBox())!;
  const offset = async () => (await face.boundingBox())!.x - box.x;
  for (const direction of [1, -1]) {
    await face.hover();
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + direction * 160, box.y + 36, { steps: 8 });
    await expect.poll(async () => direction * await offset()).toBeGreaterThan(100);
    expect(Math.abs(await offset())).toBeLessThan(120);
    await page.keyboard.press("Escape");
    await page.mouse.up();
    await expect.poll(offset).toBeCloseTo(0, 0);
    await expect(page.getByText("未收藏 · 未入队")).toBeVisible();
  }
});

test("split releases to center then collapses and reopens", async ({ page }) => {
  await page.goto("/#split");
  const bar = page.getByRole("separator");
  const box = (await page.locator(".fk-split").boundingBox())!;
  await bar.hover();
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * .52, box.y + 60, { steps: 5 });
  await expect(bar).toHaveText("等分");
  await expect(page.locator(".split-status")).toContainText("左栏 42%");
  await page.mouse.up();
  await expect(bar).toHaveAttribute("aria-valuenow", "50");
  const panes = page.locator(".fk-split > div:not([role])");
  await expect.poll(async () => Math.abs((await panes.first().boundingBox())!.width -
    (await panes.last().boundingBox())!.width)).toBeLessThan(1);
  await bar.hover();
  await page.mouse.down();
  await page.mouse.move(box.x + 20, box.y + 60);
  await expect(bar).toHaveText("松手折叠");
  await page.keyboard.press("Escape");
  await page.mouse.up();
  await expect(page.locator(".split-status")).toContainText("左栏 50%");
  await expect(bar).toHaveAttribute("aria-valuenow", "50");
  await bar.press("Home");
  await expect(bar).toHaveAttribute("aria-valuenow", "0");
  await bar.press("Enter");
  await expect(bar).toHaveAttribute("aria-valuenow", "50");
});

test("reversing the separator and losing focus restores the accepted width", async ({ page }) => {
  await page.goto("/#split");
  const bar = page.getByRole("separator");
  for (const key of ["End", "Home", "End", "Home", "Enter"]) await bar.press(key);
  await bar.hover();
  const { x, y, width } = (await page.locator(".fk-split").boundingBox())!;
  await page.mouse.down();
  for (const p of [.95, .1, .97]) await page.mouse.move(x + width * p, y + 20);
  await expect(bar).toHaveAttribute("aria-valuenow", "80");
  await page.evaluate(() => window.dispatchEvent(new Event("blur")));
  await page.mouse.up();
  await expect(bar).toHaveAttribute("aria-valuenow", "50");
  await expect.poll(async () => (await bar.boundingBox())!.x + 9).toBeCloseTo(x + width / 2, 0);
});

test("board reversals track the pointer, reject outside drops and let a returning card be caught", async ({ page }) => {
  await page.goto("/#kanban");
  const card = page.getByRole("button", { name: "主唱" });
  await card.hover();
  const board = (await page.locator(".fk-board").boundingBox())!;
  const origin = (await card.boundingBox())!;
  const x = origin.x + origin.width / 2, y = origin.y + origin.height / 2;
  const center = async () => {
    const box = (await card.boundingBox())!;
    return box.x + box.width / 2;
  };
  await page.mouse.down();
  for (let i = 0; i < 10; i++) {
    await page.mouse.move(x + (i % 2 ? 1 : 2) * board.width / 3, y);
  }
  await expect.poll(center).toBeCloseTo(x + board.width / 3, 0);
  await page.mouse.move(board.x + board.width + 12, y);
  await page.mouse.up();
  await expect(card).toHaveAccessibleDescription(/待录/);
  await expect.poll(center).toBeCloseTo(x, 0);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + board.width * 2 / 3, y);
  await expect.poll(center).toBeCloseTo(x + board.width * 2 / 3, 0);
  await page.keyboard.press("Escape");
  await page.mouse.up();
  await page.mouse.down();
  await expect(card).toHaveAttribute("data-held", "true");
  await page.mouse.up();
  await expect(card).toHaveAccessibleDescription(/待录/);
  await expect.poll(center).toBeCloseTo(x, 0);
});

test("touch cancellation leaves the original lane and permits a second grip", async ({ page, context }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#kanban");
  const card = page.getByRole("button", { name: "主唱" });
  await card.scrollIntoViewIfNeeded();
  const box = (await page.locator(".fk-board").boundingBox())!;
  const session = await context.newCDPSession(page);
  const point = (x: number) => ({ x: box.x + x * box.width, y: box.y + 65 });
  for (const cancel of [true, false]) {
    await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [point(.16)] });
    await session.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [point(.82)] });
    await expect(card).toHaveAttribute("data-held", "true");
    await session.send("Input.dispatchTouchEvent", { type: cancel ? "touchCancel" : "touchEnd", touchPoints: [] });
    await expect(card).toHaveAttribute("data-held", "false");
    await expect(card).toHaveAccessibleDescription(cancel ? /待录/ : /完成/);
  }
});

test("floating window cancels resizing and preserves size when minimized", async ({ page }) => {
  await page.goto("/#panel");
  const handle = page.getByRole("slider", { name: "迷你播放器宽度" });
  await handle.press("ArrowRight");
  await handle.hover();
  await page.mouse.down();
  const box = (await handle.boundingBox())!;
  await page.mouse.move(box.x + 95, box.y);
  await expect(handle).not.toHaveAttribute("aria-valuenow", "250");
  await page.keyboard.press("Escape");
  await page.mouse.up();
  await page.getByRole("button", { name: "最小化迷你播放器" }).click();
  await expect(page.locator(".fk-floating [inert]")).toHaveCSS("height", "0px");
  await page.getByRole("button", { name: "还原迷你播放器" }).click();
  await expect(handle).toHaveAttribute("aria-valuenow", "250");
});

test("floating panel docks and cancels to its last edge", async ({ page }) => {
  await page.goto("/#panel");
  const button = page.getByRole("button", { name: "移动迷你播放器" });
  const start = (await button.boundingBox())!;
  await button.press("ArrowRight");
  await button.hover();
  const dock = (await button.boundingBox())!;
  expect(dock.x).toBeGreaterThan(start.x + 100);
  await page.mouse.down();
  await page.mouse.move(start.x + 12, start.y + 150, { steps: 6 });
  await page.keyboard.press("Escape");
  await page.mouse.up();
  await expect.poll(async () => (await button.boundingBox())!.x).toBeCloseTo(dock.x, 0);
});

test("elastic docking keeps the whole player inside its parent throughout the spring", async ({ page }) => {
  await page.goto("/#panel");
  await page.getByRole("button", { name: "动效调节" }).click();
  await page.getByRole("button", { name: /C\s*弹性/ }).click();
  await page.keyboard.press("Escape");
  const panel = page.locator(".fk-floating");
  const limits = await panel.evaluate(async el => {
    const bounds = el.parentElement!.getBoundingClientRect();
    el.querySelector("button")!.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    const samples: number[] = [];
    const start = performance.now();
    do {
      await new Promise(requestAnimationFrame);
      samples.push(el.getBoundingClientRect().right - bounds.right);
    } while (performance.now() - start < 650);
    return { peak: Math.max(...samples), end: samples.at(-1)! };
  });
  expect(limits.peak).toBeLessThan(1);
  expect(Math.abs(limits.end)).toBeLessThan(1);
});

test("hover opens a temporary group, Escape restores it, and a drop can target a revealed child", async ({ page }) => {
  await page.goto("/#tree");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await button("收起 通勤").click();
  for (const cancel of [true, false]) {
    await button("移动 Soft Focus").hover();
    await page.mouse.down();
    const group = (await button("移动 通勤").boundingBox())!;
    await page.mouse.move(group.x + 18, group.y + 21, { steps: 8 });
    await expect(button("移动 Blue Hour")).toBeVisible();
    if (cancel) await page.keyboard.press("Escape");
    else {
      const child = (await button("移动 Blue Hour").boundingBox())!;
      await page.mouse.move(child.x + 18, child.y + 10);
    }
    await page.mouse.up();
    if (cancel) {
      await expect(button("展开 通勤")).toBeVisible();
      await expect(button("移动 Blue Hour")).toHaveCount(0);
    }
  }
  await expect(page.locator(".fk-branch > span:last-of-type")).toHaveText(
    ["通勤", "Afterglow", "Soft Focus", "Blue Hour", "夜晚", "Night Drive"]);
});

test("horizontal drag changes one tree level only after release", async ({ page }) => {
  await page.goto("/#tree");
  const grip = page.getByRole("button", { name: "移动 Soft Focus" });
  const row = page.locator(".fk-branch").filter({ has: grip });
  for (const direction of [1, -1]) {
    await grip.hover();
    const box = (await grip.boundingBox())!;
    await page.mouse.down();
    await page.mouse.move(box.x + 18 + direction * 30, box.y + 21, { steps: 5 });
    await expect(row).toHaveCSS("padding-left", direction > 0 ? "0px" : "18px");
    await page.mouse.up();
    await expect(row).toHaveCSS("padding-left", direction > 0 ? "18px" : "0px");
  }
});

test("tree blocks cycles, moves between groups and outdents", async ({ page }) => {
  await page.goto("/#tree");
  const grip = (name: string) => page.getByRole("button", { name: `移动 ${name}` });
  const order = page.locator(".fk-branch > span:last-of-type");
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
