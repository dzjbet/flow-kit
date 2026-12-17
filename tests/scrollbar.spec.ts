import { expect, test } from "@playwright/test";

test("switching from a deep catalog entry hides the bar only when the new list fits", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto("/#sort");
  const nav = page.getByRole("navigation", { name: "组件" });
  const bar = page.locator(".fk-sidebar .fk-scroll-y");
  await expect(bar).toBeVisible();
  await expect.poll(() => nav.evaluate(el => el.scrollTop)).toBeGreaterThan(0);
  await page.getByRole("button", { name: "交互实验室", exact: true }).click();
  await expect(nav.getByRole("button", { name: "跨列看板" })).toBeVisible();
  await expect.poll(() => nav.evaluate(el => el.scrollHeight - el.clientHeight)).toBe(0);
  await expect(bar).toBeHidden();
  await page.setViewportSize({ width: 1440, height: 540 });
  await expect(bar).toBeVisible();
  await page.setViewportSize({ width: 1440, height: 960 });
  await expect(bar).toBeHidden();
  await page.getByRole("button", { name: "基础组件", exact: true }).click();
  await expect(bar).toBeVisible();
});

test("catalog keeps its selection and width through drag, Escape and a second grip", async ({ page }) => {
  await page.setViewportSize({ width: 1360, height: 760 });
  await page.goto("/#press");
  await page.getByRole("button", { name: "固定侧栏" }).click();
  const nav = page.getByRole("navigation", { name: "组件" });
  const thumb = page.locator(".fk-sidebar .fk-scroll-y > span");
  const scroll = () => nav.evaluate(el => el.scrollTop);
  await thumb.hover();
  await expect(page.locator(".fk-sidebar .fk-scroll-x")).toBeHidden();
  const before = await nav.evaluate(el => el.clientWidth);
  const box = (await thumb.boundingBox())!;
  const size = () => thumb.evaluate(el => getComputedStyle(el, "::before").width);
  await expect.poll(size).toBe("7px");
  await page.mouse.down();
  await page.mouse.move(box.x + 7, box.y + box.height / 2 + 70);
  await expect.poll(scroll).toBeGreaterThan(100);
  await expect.poll(size).toBe("9px");
  await page.keyboard.press("Escape");
  await page.mouse.up();
  await expect.poll(scroll).toBe(0);
  await thumb.hover();
  await page.mouse.down();
  await page.mouse.move(box.x + 7, 759);
  await page.mouse.up();
  expect(await nav.evaluate(el => el.scrollHeight - el.clientHeight - el.scrollTop)).toBeLessThan(1);
  expect(await nav.evaluate(el => el.clientWidth)).toBe(before);
  await expect(page).toHaveURL(/#press$/);
});

test("native keyboard scroll, both axes and changing content stay synchronized", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#scrollbar");
  const region = page.getByRole("region", { name: "试听曲目" });
  const vertical = page.locator(".canvas .fk-scroll-y > span");
  const horizontal = page.locator(".canvas .fk-scroll-x > span");
  await expect(horizontal).toBeHidden();
  await region.press("End");
  await expect.poll(async () => {
    const port = (await region.boundingBox())!, thumb = (await vertical.boundingBox())!;
    return port.y + port.height - thumb.y - thumb.height;
  }).toBeCloseTo(3, 0);
  await page.getByRole("button", { name: "双向", exact: true }).click();
  await expect(vertical).toBeVisible();
  await horizontal.hover();
  const box = (await horizontal.boundingBox())!;
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 50, box.y + 7);
  await page.mouse.up();
  expect(await region.evaluate(el => el.scrollLeft)).toBeGreaterThan(50);
  await region.evaluate(el => el.firstElementChild!.replaceChildren());
  await expect(vertical).toBeHidden();
  await expect(horizontal).toBeVisible();
  await page.emulateMedia({ forcedColors: "active" });
  await expect(horizontal).toBeHidden();
  // Compare to a bare port: some headless environments suppress all native bars.
  const nativeWidth = await page.evaluate(() => {
    const port = document.body.appendChild(document.createElement("div"));
    port.style.overflow = "scroll";
    const width = getComputedStyle(port).scrollbarWidth;
    port.remove();
    return width;
  });
  await expect(region).toHaveCSS("scrollbar-width", nativeWidth);
  await region.evaluate(el => { el.scrollLeft = 0; });
  await region.press("ArrowRight");
  await expect.poll(() => region.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
});

test("wheel over the handle and interrupted touch drags only scroll the inner port", async ({ page, context, browserName }) => {
  test.skip(browserName !== "chromium", "Uses touch injection through CDP");
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/#scrollbar");
  const region = page.getByRole("region", { name: "试听曲目" });
  const thumb = page.locator(".canvas .fk-scroll-y > span");
  const offset = () => region.evaluate(el => el.scrollTop);
  await thumb.hover();
  const top = await page.evaluate(() => scrollY);
  await page.mouse.wheel(0, 60);
  await expect.poll(offset).toBe(60);
  const session = await context.newCDPSession(page);
  for (const end of ["touchCancel", "touchEnd"] as const) {
    const box = (await thumb.boundingBox())!;
    const point = { x: box.x + 7, y: box.y + box.height / 2 };
    const before = await offset();
    await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [point] });
    await session.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ ...point, y: point.y + 30 }] });
    await expect.poll(offset).toBeGreaterThan(before);
    await session.send("Input.dispatchTouchEvent", { type: end, touchPoints: [] });
    await expect(page.locator(".canvas .fk-scroll-y")).not.toHaveAttribute("data-held");
  }
  expect(await page.evaluate(() => scrollY)).toBe(top);
});
