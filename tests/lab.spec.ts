import { test, expect, type Locator } from "@playwright/test";

async function fillsRow(highlight: Locator, row: Locator) {
  const bar = await highlight.boundingBox();
  const box = await row.boundingBox();
  return !!bar && !!box && Math.abs(bar.x - box.x) < 1 && Math.abs(bar.width - box.width) < 1
    && Math.abs(bar.height - box.height) < 1 && Math.abs(bar.y - box.y) < 1;
}

test("select previews separately from the committed choice", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "下拉选择" }).click();
  const select = page.getByRole("combobox");
  const position = () => select.evaluate(el => el.getBoundingClientRect().top + window.scrollY);
  const top = await position();
  await select.click();
  const speaker = page.getByRole("option", { name: "客厅音响" });
  const highlight = page.locator(".fk-options > .fk-selection");
  const selected = page.getByRole("option", { name: "无线耳机" });
  await expect.poll(() => fillsRow(highlight, selected)).toBe(true);
  await speaker.hover({ position: { x: 25, y: 8 } });
  await expect.poll(async () => (await highlight.boundingBox())!.y - (await speaker.boundingBox())!.y).toBeLessThan(-1);
  await speaker.hover({ position: { x: 25, y: 35 } });
  await expect.poll(async () => (await highlight.boundingBox())!.y - (await speaker.boundingBox())!.y).toBeGreaterThan(1);
  await speaker.hover();
  await expect.poll(() => fillsRow(highlight, speaker)).toBe(true);
  await expect(select).toHaveText("无线耳机");
  expect(await position()).toBeCloseTo(top, 0);
  await select.press("ArrowDown");
  await expect(page.getByRole("option", { selected: true })).toHaveText(/无线耳机/);
  await select.press("Escape");
  await expect(select).toHaveText("无线耳机");
  await select.press("Enter");
  await select.press("End");
  await select.press("Enter");
  await expect(select).toHaveText("书房音箱");
  await select.click();
  await page.getByRole("option", { name: "客厅音响" }).click();
  await expect(select).toHaveText("客厅音响");
  expect(await position()).toBeCloseTo(top, 0);
});

test("select highlight fills the active row with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#select");
  const select = page.getByRole("combobox");
  await select.click();
  const highlight = page.locator(".fk-options .fk-selection");
  for (const name of ["客厅音响", "书房音箱"]) {
    const row = page.getByRole("option", { name });
    await row.hover();
    await expect.poll(() => fillsRow(highlight, row)).toBe(true);
  }
  await select.press("ArrowUp");
  await expect.poll(async () => {
    const bar = await highlight.boundingBox();
    const row = await page.getByRole("option", { name: "客厅音响" }).boundingBox();
    return !!bar && !!row && Math.abs(bar.y - row.y) < 1;
  }).toBe(true);
});

test("dialog returns focus to trigger after Escape and backdrop", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "弹窗" }).click();
  const trigger = page.getByRole("button", { name: "详情" });
  const dialog = page.getByRole("dialog", { name: "曲目信息" });
  for (const escape of [true, false]) {
    await page.getByRole("button", { name: escape ? "居中淡入" : "来源展开" }).click();
    await trigger.click();
    await expect(dialog).toBeVisible();
    if (escape) {
      await expect(dialog.locator(".fk-dialog")).toHaveCSS("clip-path", "none");
    } else {
      await page.setViewportSize({ width: 390, height: 800 });
      await expect(dialog.locator(".fk-shade")).toHaveCSS("opacity", "0.4");
      await expect(dialog.locator(".fk-dialog")).toHaveCSS("clip-path", /inset\(0%.*22px/);
    }
    if (escape) await page.keyboard.press("Escape");
    else await page.mouse.click(10, 10);
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();
  }
});

test("toast swipes out only the targeted message", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "消息通知" }).click();
  const add = page.getByRole("button", { name: "模拟切歌" });
  await add.click();
  await add.click();
  const middle = page.getByText("正在播放 · Blue Hour", { exact: true });
  const below = page.getByText("正在播放 · Soft Focus", { exact: true });
  // The lower toast enters independently of the one being dragged.
  await expect(page.locator(".fk-toast").filter({ has: below })).toHaveCSS("transform", "none");
  await middle.hover();
  const box = (await middle.boundingBox())!;
  const before = (await below.boundingBox())!.y;
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 18, box.y + 10, { steps: 5 });
  await expect.poll(async () => (await below.boundingBox())!.y).toBeLessThan(before - 2);
  await page.mouse.up();
  await expect.poll(async () => (await below.boundingBox())!.y).toBeCloseTo(before, 0);
  await middle.hover();
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 120, box.y + 10, { steps: 8 });
  await page.mouse.up();
  await expect(middle).toHaveCount(0);
  await expect(page.locator(".fk-toast")).toHaveCount(2);
});

test("sheet expands, drags down and dismisses", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "弹窗" }).click();
  await page.getByRole("button", { name: "底部抽屉" }).click();
  await page.getByRole("button", { name: "查看队列" }).click();
  const modal = page.getByRole("dialog");
  await modal.getByRole("button", { name: "展开抽屉" }).press("Enter");
  const handle = modal.getByRole("button", { name: "收起一半" });
  await handle.hover();
  const box = (await handle.boundingBox())!;
  await page.mouse.down();
  await page.mouse.move(box.x + 80, box.y + 560, { steps: 10 });
  await page.mouse.up();
  await expect(modal).toHaveCount(0);
});

test("sheet stretches past the top and a held return does not toggle it", async ({ page }) => {
  await page.goto("/#sheet");
  await page.getByRole("button", { name: "查看队列" }).click();
  await page.getByRole("button", { name: "展开抽屉" }).press("Enter");
  const handle = page.getByRole("button", { name: "收起一半" });
  await handle.hover();
  const box = (await handle.boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.down();
  await page.mouse.move(x, y - 70, { steps: 5 });
  const top = (await handle.boundingBox())!.y;
  expect(top).toBeLessThan(box.y - 5);
  expect(top).toBeGreaterThan(box.y - 36);
  await page.mouse.move(x, y, { steps: 3 });
  await page.waitForTimeout(120);
  await page.mouse.up();
  await expect(handle).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "查看队列" })).toBeFocused();
});

test("slider snaps pointer but allows single keyboard steps", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "滑块", exact: true }).click();
  const slider = page.getByRole("slider", { name: "耳机音量" });
  const box = (await slider.boundingBox())!;
  await page.mouse.move(box.x + box.width * .65, box.y + 20);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * .51, box.y + 20, { steps: 5 });
  const thumb = page.locator(".fk-thumb");
  await expect(thumb).toHaveText("50%");
  await expect.poll(async () => (await thumb.boundingBox())!.width).toBeGreaterThan(24);
  await page.mouse.move(box.x + box.width * .45, box.y + 20, { steps: 4 });
  await expect.poll(async () => Number(await slider.inputValue())).toBeLessThan(48);
  await page.mouse.move(box.x + box.width * .49, box.y + 20, { steps: 4 });
  await page.mouse.up();
  await expect(slider).toHaveValue("50");
  await slider.press("ArrowRight");
  await expect(slider).toHaveValue("51");
});

test("wheel snaps, cancels and respects bounds", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "滚轮" }).click();
  const wheel = page.getByRole("spinbutton");
  const box = (await wheel.boundingBox())!;
  await page.mouse.move(box.x + 60, box.y + 105);
  await page.mouse.down();
  await page.mouse.move(box.x + 60, box.y + 20, { steps: 5 });
  await page.keyboard.press("Escape");
  await page.mouse.up();
  await expect(wheel).toHaveAttribute("aria-valuetext", "30 分钟");
  await wheel.press("Home");
  await wheel.press("ArrowUp");
  await expect(wheel).toHaveAttribute("aria-valuetext", "5 分钟");
  await wheel.hover();
  await page.mouse.wheel(0, 100);
  await expect(wheel).toHaveAttribute("aria-valuetext", "10 分钟");
});

test("wheel drum projects by distance, follows the finger and accepts a foreshortened tap", async ({ page }) => {
  await page.goto("/#wheel");
  const wheel = page.getByRole("spinbutton");
  const center = wheel.getByText("30 分钟", { exact: true });
  const near = wheel.getByText("35 分钟", { exact: true });
  const far = wheel.getByText("40 分钟", { exact: true });
  const height = async (row: typeof center) => (await row.boundingBox())!.height;
  expect(await height(center)).toBeGreaterThan(await height(near));
  expect(await height(near)).toBeGreaterThan(await height(far));
  const box = (await wheel.boundingBox())!;
  await page.mouse.move(box.x + 80, box.y + 105);
  await page.mouse.down();
  await page.mouse.move(box.x + 80, box.y + 63, { steps: 5 });
  await expect.poll(async () => await height(near) - await height(center)).toBeGreaterThan(0);
  await expect(wheel).toHaveAttribute("aria-valuetext", "30 分钟");
  await page.keyboard.press("Escape");
  await page.mouse.up();
  await expect.poll(() => height(center)).toBeGreaterThan(46);
  const target = (await far.boundingBox())!;
  await page.mouse.click(target.x + target.width / 2, target.y + target.height / 2);
  await expect(wheel).toHaveAttribute("aria-valuetext", "40 分钟");
});

test("wheel fling can be caught mid-flight without selecting the finger's row", async ({ page }) => {
  await page.goto("/#wheel");
  const wheel = page.getByRole("spinbutton");
  const box = (await wheel.boundingBox())!;
  const x = box.x + box.width / 2;
  await page.mouse.move(x, box.y + 145);
  await page.mouse.down();
  await page.mouse.move(x, box.y + 61, { steps: 3 });
  await page.mouse.up();
  const target = Number(await wheel.getAttribute("aria-valuenow"));
  expect(target).toBeGreaterThan(8);
  const rows = wheel.locator("> div");
  const offset = () => rows.evaluate(el => new DOMMatrix(getComputedStyle(el).transform).m42);
  await expect.poll(offset).toBeLessThan(-7 * 42 - 2);
  await page.mouse.down();
  const caught = await offset();
  expect(caught).toBeGreaterThan(-target * 42 + 21);
  await page.evaluate(() => new Promise<void>(resolve =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  expect(await offset()).toBeCloseTo(caught, 0);
  await page.mouse.up();
  await expect(wheel).toHaveAttribute("aria-valuenow", String(Math.round(-caught / 42)));
  await expect.poll(offset).toBeCloseTo(-42 * Math.round(-caught / 42), 0);
});

test("wheel resists overscroll and does not fling after holding still", async ({ page }) => {
  await page.goto("/#wheel");
  const wheel = page.getByRole("spinbutton");
  const box = (await wheel.boundingBox())!;
  const x = box.x + box.width / 2;
  const offset = () => wheel.locator("> div").evaluate(el => new DOMMatrix(getComputedStyle(el).transform).m42);
  await wheel.press("Home");
  await expect.poll(offset).toBeCloseTo(0, 0);
  await page.mouse.move(x, box.y + 70);
  await page.mouse.down();
  await page.mouse.move(x, box.y + 155, { steps: 5 });
  await expect.poll(offset).toBeGreaterThan(0);
  expect(await offset()).toBeLessThan(42);
  await page.mouse.up();
  await expect.poll(offset).toBeCloseTo(0, 0);
  await page.mouse.down();
  await page.mouse.move(x, box.y + 71, { steps: 3 });
  await expect(wheel).toHaveAttribute("aria-valuenow", "0");
  // Deliberately hold longer than the velocity sampling window.
  await page.waitForTimeout(130);
  await page.mouse.up();
  await expect(wheel).toHaveAttribute("aria-valuenow", "2");
});

test("wheel fine scrolling settles once and is cancelled by Escape", async ({ page }) => {
  await page.goto("/#wheel");
  const wheel = page.getByRole("spinbutton");
  await wheel.hover();
  await page.mouse.wheel(0, 16);
  await page.mouse.wheel(0, 16);
  await expect(wheel).toHaveAttribute("aria-valuenow", "6");
  await wheel.focus();
  await page.mouse.wheel(0, 35);
  await wheel.press("Escape");
  await page.waitForTimeout(140);
  await expect(wheel).toHaveAttribute("aria-valuenow", "6");
});

test("wheel reduced motion never adds momentum", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#wheel");
  const wheel = page.getByRole("spinbutton");
  const box = (await wheel.boundingBox())!;
  await page.mouse.move(box.x + 90, box.y + 145);
  await page.mouse.down();
  await page.mouse.move(box.x + 90, box.y + 61, { steps: 3 });
  await page.mouse.up();
  await expect(wheel).toHaveAttribute("aria-valuenow", "7");
  await expect(wheel.locator("[data-selected=true]")).toHaveText("40 分钟");
});

test("sort follows a reversal and cancels outside", async ({ page }) => {
  await page.goto("/#sort");
  const list = page.getByRole("list");
  const box = (await list.boundingBox())!;
  const x = box.x + box.width / 2;
  const pitch = (await list.locator(".fk-row").first().boundingBox())!.height;
  const y = box.y + pitch / 2;
  const order = list.locator(".track strong");
  const row = list.locator(".fk-held");
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 55, y + 220, { steps: 8 });
  await expect.poll(() => row.locator(".fk-item").evaluate(el =>
    new DOMMatrix(getComputedStyle(el).transform).b)).toBeGreaterThan(.005);
  await page.mouse.move(x, y + pitch + 2, { steps: 3 });
  await expect.poll(async () => (await row.boundingBox())!.y - box.y).toBeCloseTo(pitch + 2, 0);
  await expect(order.first()).toHaveText("Afterglow");
  await page.mouse.up();
  await expect(order.nth(1)).toHaveText("Afterglow");
  await order.nth(1).hover();
  await page.mouse.down();
  await page.mouse.move(box.x - 10, y + 220, { steps: 6 });
  await expect(list.locator(".fk-slot")).toHaveCSS("opacity", "0");
  await page.mouse.up();
  await expect(order.nth(1)).toHaveText("Afterglow");
});

for (const reducedMotion of ["no-preference", "reduce"] as const) {
  test(`${reducedMotion} drag preview, escape and keyboard`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await page.goto("/");
    const grip = page.getByRole("button", { name: "移动 Afterglow" });
    const order = page.locator(".track strong");
    for (const cancel of [true, false]) {
      const from = (await (cancel ? grip : order.first()).boundingBox())!;
      const x = from.x + from.width / 2;
      const y = from.y + from.height / 2;
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x, y + 165, { steps: 10 });
      await expect(page.locator(".fk-held")).toHaveCount(1);
      await expect(order.first()).toHaveText("Afterglow");
      if (cancel) await page.keyboard.press("Escape");
      await page.mouse.up();
      await expect(order.nth(cancel ? 0 : 2)).toHaveText("Afterglow");
      await expect(page.locator(".fk-held")).toHaveCount(0);
      await grip.hover();
    }
    await grip.press("ArrowUp");
    await expect(order.nth(1)).toHaveText("Afterglow");
    await page.getByTitle("重置示例").click();
    await expect(order.first()).toHaveText("Afterglow");
  });
}

test("touch: swipe scrolls, long press on title reorders", async ({ page, context }) => {
  await page.setViewportSize({ width: 390, height: 720 });
  await page.goto("/");
  const session = await context.newCDPSession(page);
  const order = page.locator(".track strong");
  const touch = async (type: "touchStart" | "touchMove" | "touchEnd", dy = 0) => {
    await session.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: type === "touchEnd" ? [] : [{ x, y: y + dy }],
    });
  };
  const box = (await order.first().boundingBox())!;
  const x = box.x + 10, y = box.y + 6;
  await touch("touchStart");
  await expect(page.locator(".fk-held")).toHaveCount(1);
  await touch("touchMove", 70);
  await touch("touchMove", 155);
  await touch("touchEnd");
  await expect(order.nth(2)).toHaveText("Afterglow");
  await touch("touchStart");
  await touch("touchMove", -40);
  await touch("touchMove", -100);
  await touch("touchEnd");
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
  await expect(order.nth(2)).toHaveText("Afterglow");
});

test("configuration, handoff and controls", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await button("动效调节").click();
  await page.getByRole("button", { name: /C\s*弹性/ }).click();
  await page.getByLabel("刚度").press("ArrowRight");
  await button("复制配置").click();
  await expect
    .poll(() => page.evaluate(() => navigator.clipboard.readText()))
    .toContain("310");
  await page.reload();
  await button("动效调节").click();
  await expect(page.getByLabel("刚度")).toHaveValue("310");
  await page.keyboard.press("Escape");
  await button("代码").click();
  await expect(page.locator("pre")).toContainText("310");
  await button("选择器").click();
  for (const item of ["电台", "专辑", "我的收藏"]) await button(item).click();
  await expect(button("我的收藏")).toHaveAttribute("aria-pressed", "true");
  await button("折叠面板").click();
  await button("无损音质").click();
  await expect(button("离线收听")).toHaveAttribute("aria-expanded", "false");
  await button("动效调节").click();
  await button("恢复默认参数").click();
  await expect(page.getByLabel("刚度")).toHaveValue("390");
  await page.keyboard.press("Escape");
  await expect(button("无损音质")).toHaveAttribute("aria-expanded", "true");
  await button("选择器").click();
  await button("分段选择").click();
  await button("无损").click();
  await expect(page.locator(".quality")).toContainText("96 kHz");
  await button("开关").click();
  const toggle = page.getByRole("switch", { name: "自动播放" });
  await toggle.click();
  await expect(toggle).not.toBeChecked();
  await button("按钮").click();
  await button("加入收藏").click();
  await expect(button("已收藏")).toBeVisible();
  await button("设计规范").click();
  await button("交互规范").click();
  await expect(page.locator("article")).toContainText("flow-interaction");
});

test("deep links select the parent entry and switching usage updates the open code view", async ({ page }) => {
  await page.goto("/#tree");
  const parent = page.getByRole("button", { name: "拖拽排序", exact: true });
  await expect(parent).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "代码", exact: true }).click();
  await expect(page.locator("pre")).toContainText("<SortableTree");
  await page.getByRole("button", { name: "列表排序" }).press("Enter");
  await expect(page.locator("pre")).toContainText("<SortableList");
  await page.goBack();
  await expect(page.locator("pre")).toContainText("<SortableTree");
  await expect(parent).toHaveAttribute("aria-pressed", "true");
});

test("basic table keeps the selected song when sorting without loading the library", async ({ page }) => {
  await page.goto("/#basic-table");
  await page.getByLabel("Tides").check();
  await page.getByRole("button", { name: /播放次数/ }).click();
  await expect(page.locator("tbody tr").first()).toContainText("Tides");
  await page.getByText("舒展", { exact: true }).click();
  await expect(page.locator(".fk-table")).toHaveAttribute("data-compact", "false");
  await page.getByRole("button", { name: /播放次数/ }).click();
  await expect(page.locator("tbody tr").last()).toContainText("Tides");
  await expect(page.getByLabel("Tides")).toBeChecked();
  await expect(page.getByRole("button", { name: "生成歌单" })).toHaveCount(0);
});

test("new demos fit a narrow screen and expose matching code", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto("/");
  const catalog = page.getByRole("navigation", { name: "组件" }).getByRole("button");
  const seen = new Set<string>();
  for (const [channel, count] of [["基础组件", 37], ["交互实验室", 10], ["组合案例", 8]] as const) {
    await page.getByRole("button", { name: channel }).click();
    await expect(catalog).toHaveCount(count);
    for (let i = 0; i < count; i++) {
      await catalog.nth(i).click();
      await expect(catalog.nth(i)).toHaveAttribute("aria-pressed", "true");
      const modes = page.getByRole("group", { name: "组件用法" }).getByRole("button");
      for (let j = 0; j < Math.max(1, await modes.count()); j++) {
        if (j) {
          await page.getByRole("button", { name: "预览", exact: true }).click();
          await modes.nth(j).click();
          await expect(modes.nth(j)).toHaveAttribute("aria-pressed", "true");
        }
        seen.add(page.url());
        const api = await page.locator("h1 code").innerText();
        expect(await page.locator(".canvas").evaluate(el => el.scrollWidth <= el.clientWidth), api).toBe(true);
        await page.getByRole("button", { name: "代码", exact: true }).click();
        await expect(page.locator("pre")).toContainText(`<${api}`);
      }
    }
  }
  expect(seen.size).toBe(62);
});

test("small screens and both themes", async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    if (width === 390)
      await page.getByRole("button", { name: "切换深色" }).click();
    await expect(page.locator(".fk-row")).toHaveCount(4);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({
      path: info.outputPath(`${width}.png`),
      fullPage: true,
    });
  }
});

test("immersive preview preserves the draft, toolbar focus and reading position", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/#input");
  const input = page.getByRole("textbox");
  await input.fill("未完成的歌单");
  await page.evaluate(() => window.scrollTo(0, 150));
  const before = await page.evaluate(() => scrollY);
  const enter = page.getByRole("button", { name: "沉浸预览", exact: true });
  await enter.click();
  await expect(page.getByRole("navigation", { name: "组件" })).toBeHidden();
  await expect(input).toHaveValue("未完成的歌单");
  await page.keyboard.press("Escape");
  await expect(enter).toBeFocused();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(before);
  await expect(input).toHaveValue("未完成的歌单");
});

test("preview widths preserve edits and scroll inside the frame on smaller screens", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#input");
  const field = page.getByRole("textbox");
  await field.fill("保留草稿");
  await page.getByRole("button", { name: "沉浸预览", exact: true }).click();
  for (const [label, width] of [["手机 390", 390], ["平板 768", 768], ["桌面 1280", 1280], ["自适应", 320]] as const) {
    await page.getByRole("button", { name: label, exact: true }).click();
    await expect(page.locator(".canvas")).toHaveCSS("width", `${width}px`);
    await expect.poll(() => page.locator(".preview-frame").evaluate(el => el.scrollLeft)).toBe((width - 320) / 2);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await expect(field).toHaveValue("保留草稿");
  }
});

test("component search previews without navigating and opens alternate demos across channels", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/#dock");
  const trigger = page.getByRole("button", { name: "查找组件" });
  const input = page.getByRole("combobox", { name: "搜索组件" });
  await trigger.click();
  await input.fill("拖拽");
  await input.press("ArrowDown");
  await input.press("Escape");
  await expect(trigger).toBeFocused();
  await expect(page).toHaveURL(/#dock$/);
  await page.keyboard.press("Control+k");
  await expect(input).toHaveValue("");
  await input.fill("sortabletree");
  await expect(page.getByRole("option", { name: /嵌套拖拽/ })).toHaveAttribute("aria-selected", "true");
  await input.press("Enter");
  await expect(page).toHaveURL(/#tree$/);
  await expect(page.locator("h1")).toContainText("SortableTree");
});
