import { expect, test } from "@playwright/test";

test("pinch follows both touches and rolls back on touch cancellation", async ({ page, context }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 790 });
  await page.goto("/#image");
  await page.getByRole("button", { name: "暮色封面" }).click();
  const frame = page.locator(".fk-image-frame");
  await expect(frame.locator("img")).toHaveJSProperty("complete", true);
  const box = (await frame.boundingBox())!;
  const session = await context.newCDPSession(page);
  const touch = (type: string, gap?: number) => session.send("Input.dispatchTouchEvent", {
    type, touchPoints: gap ? [-gap, gap].map((dx, id) => ({
      id, x: box.x + box.width / 2 + dx, y: box.y + box.height / 2,
    })) : [],
  });
  const readout = page.locator(".fk-image-actions output");
  for (const cancel of [true, false]) {
    await touch("touchStart", 40);
    await touch("touchMove", 80);
    await expect(readout).toHaveText("200%");
    await touch(cancel ? "touchCancel" : "touchEnd");
    await expect(readout).toHaveText(cancel ? "100%" : "200%");
  }
});

test("image zoom pans, resets and restores thumbnail focus", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/#image");
  const thumb = page.getByRole("button", { name: "暮色封面" });
  await thumb.click();
  const frame = page.getByRole("group", { name: "图片缩放" });
  await frame.dblclick();
  const readout = page.locator(".fk-image-actions output");
  await expect(readout).toHaveText("200%");
  await frame.press("ArrowRight");
  await expect(frame.locator("img")).toHaveCSS("transform", /-40, 0\)/);
  await frame.press("0");
  await expect(readout).toHaveText("100%");
  await page.keyboard.press("Escape");
  await expect(thumb).toBeFocused();
});

test("rate separates hover and keyboard preview from accepted stars", async ({ page }) => {
  await page.goto("/#rate");
  const star = (n: number) => page.getByRole("button", { name: `${n} 星` });
  for (const n of [1, 5, 2, 4, 5]) await star(n).hover();
  await page.mouse.move(0, 0);
  await expect(star(3)).toHaveAttribute("aria-pressed", "true");
  await star(3).press("ArrowRight");
  await expect(star(4)).toBeFocused();
  await expect(page.locator(".fk-rate output")).toHaveText("3 / 5");
  await page.keyboard.press("Enter");
  await expect(page.locator(".fk-rate output")).toHaveText("4 / 5");
});

test("steps move only on activation and can go backwards", async ({ page }) => {
  await page.goto("/#steps");
  const current = page.locator('[aria-current="step"]');
  const last = page.getByRole("button", { name: /试听/ });
  await last.focus();
  await expect(current).toContainText("剪辑");
  await last.press("Enter");
  await expect(current).toContainText("试听");
  await page.getByRole("button", { name: /选曲/ }).click();
  await expect(current).toContainText("选曲");
});

test("transfer stages each column and excludes disabled rows", async ({ page }) => {
  await page.goto("/#transfer");
  const checkbox = (name: string) => page.getByRole("checkbox", { name });
  await checkbox("可选 2").press("Space");
  await expect(checkbox("Blue Sky")).not.toBeChecked();
  await expect(checkbox("已选 1")).toBeVisible();
  await page.getByRole("button", { name: "加入 →" }).click();
  await expect(checkbox("已选 2")).toBeVisible();
  await checkbox("Blue Hour").press("Space");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "← 移出" })).toBeDisabled();
});

test("tree select reopens only the selected path", async ({ page }) => {
  await page.goto("/#tree-select");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await button("分类 · 独立流行").click();
  await button("爵士").click();
  await expect(button("独立流行")).toHaveAttribute("aria-pressed", "true");
  await button("摇摆乐").click();
  await button("分类 · 摇摆乐").click();
  await expect(button("流行")).toHaveAttribute("aria-expanded", "false");
  await expect(button("摇摆乐")).toHaveAttribute("aria-pressed", "true");
});

test("upload waits for explicit action and can restart after cancellation", async ({ page }) => {
  await page.goto("/#upload");
  const zone = page.getByRole("group", { name: "模拟上传" });
  await zone.evaluate(node => {
    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(new File(["demo"], "first.txt"));
    node.dispatchEvent(new DragEvent("drop", { bubbles: true, dataTransfer }));
  });
  const start = zone.getByRole("button", { name: "上传" });
  await expect(zone.getByRole("status")).toHaveText("first.txt");
  await start.click();
  await expect(start).toBeDisabled();
  await expect(zone.getByRole("button", { name: "取消" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(zone.getByRole("button", { name: "选择文件" })).toBeFocused();
  await expect(start).toBeDisabled();
  await zone.locator("input").setInputFiles("README.md");
  const failure = page.getByRole("checkbox", { name: "模拟失败" });
  await failure.check();
  await start.click();
  await expect(zone.getByRole("status")).toHaveText("README.md 上传失败，请重试");
  await failure.uncheck();
  await start.click();
  await expect(zone.getByRole("status")).toHaveText("README.md 上传完成");
});

test("autocomplete keeps typed text on Escape and skips disabled songs", async ({ page }) => {
  await page.goto("/#autocomplete");
  const input = page.getByRole("combobox", { name: "曲名" });
  await input.fill("blu");
  await input.press("ArrowDown");
  await input.press("Escape");
  await expect(input).toHaveValue("blu");
  await input.press("ArrowDown");
  await input.press("ArrowDown");
  const option = page.getByRole("option", { name: "Blue Moon" });
  await expect.poll(() => option.evaluate(el => {
    const light = el.parentElement!.firstElementChild!;
    return Math.abs(el.getBoundingClientRect().top - light.getBoundingClientRect().top);
  })).toBeLessThan(1);
  await input.press("Enter");
  await expect(input).toHaveValue("Blue Moon");
  await input.fill("Hour");
  await page.getByRole("option", { name: "Blue Hour" }).click();
  await expect(input).toHaveValue("Blue Hour");
});

test("cascader visits branches without selecting them", async ({ page }) => {
  await page.goto("/#cascader");
  const trigger = page.getByRole("button", { name: "风格 · 流行 / 独立流行" });
  await trigger.click();
  for (const key of ["ArrowDown", "ArrowRight", "ArrowLeft", "ArrowRight"]) await page.keyboard.press(key);
  await expect(trigger).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "风格 · 爵士 / 冷爵士" })).toBeFocused();
});

test("date range discards partial edits and orders reversed endpoints", async ({ page }) => {
  await page.goto("/#date-range");
  const trigger = page.getByRole("button", { name: /巡演 · 2028-02-24/ });
  await trigger.click();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await trigger.click();
  await page.keyboard.press("PageDown");
  await page.keyboard.press("Enter");
  await page.keyboard.press("PageUp");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: /巡演 · 2028-02-24 – 2028-03-24/ })).toBeFocused();
});
