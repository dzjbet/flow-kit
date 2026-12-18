import { expect, test } from "@playwright/test";

test("frame sampling stops on request and keeps the measured trace", async ({ page }) => {
  await page.goto("/#number");
  await page.getByText("实测帧间隔").click();
  await page.getByRole("button", { name: "增加倍速" }).click();
  const probe = page.locator(".fk-probe");
  await expect(probe).toContainText("P95");
  await page.getByText("停止采样").click();
  await expect(probe.getByRole("img")).toBeVisible();
  await expect(page.getByRole("spinbutton")).toHaveValue("1.05");
});

test("shared route restores tuning without overwriting local preferences", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, "clipboard", {
    value: { writeText: (text: string) => sessionStorage.setItem("copy", text) },
  }));
  await page.goto("/?private=x#kanban");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await button("切换深色").click();
  await button("动效调节").click();
  await button("复制应用入口").click();
  expect(await page.evaluate(() => sessionStorage.copy)).toContain("FlowRoot");
  await button("复制分享链接").click();
  const url = await page.evaluate(() => sessionStorage.copy);
  expect(url).not.toContain("private");
  await page.evaluate(() => localStorage.clear());
  await page.goto(url);
  await expect(page.locator(".fk-board")).toBeVisible();
  await expect(page.locator(".app")).toHaveAttribute("data-theme", "dark");
  expect(await page.evaluate(() => localStorage.getItem("flowkit.studio.v1"))).toBeNull();
});

test("file marquee selects two items and archive keeps them together", async ({ page }) => {
  await page.goto("/#files");
  const rows = page.locator("[data-file]");
  const start = (await rows.first().boundingBox())!;
  const end = (await rows.nth(1).boundingBox())!;
  await page.mouse.move(start.x, start.y - 8);
  await page.mouse.down();
  await page.mouse.move(end.x + 80, end.y + 12, { steps: 5 });
  await page.mouse.up();
  await page.getByText("归档 2 项").click();
  await page.getByText("归档 (2)").click();
  await expect(rows).toHaveCount(2);
  await expect(rows.first()).toContainText("歌词.txt");
});

test("settings searches across groups without changing host material", async ({ page }) => {
  await page.goto("/#settings");
  await page.getByRole("combobox", { name: "局部材质" }).click();
  await page.getByRole("option", { name: "陶瓷" }).click();
  await expect(page.locator(".canvas [data-flow-material=ceramic]")).toHaveCount(1);
  await expect(page.locator(".app")).toHaveAttribute("data-flow-material", "solid");
  await page.getByLabel("搜索设置").fill("提醒");
  await expect(page.getByRole("switch", { name: "发行提醒" })).toBeVisible();
});

test("only explicit confirmation creates a simulated record", async ({ page }) => {
  await page.goto("/#trading");
  const review = page.getByRole("button", { name: "核对委托" });
  await review.click();
  await page.keyboard.press("Escape");
  await expect(page.locator(".canvas")).toContainText("模拟委托 0 笔");
  await review.click();
  await expect(page.getByRole("dialog")).toContainText("123.50");
  await page.getByText("确认记录模拟委托").click();
  await expect(page.locator(".canvas")).toContainText("模拟委托 1 笔");
});

test("project notes follow the task through a batch move", async ({ page }) => {
  await page.goto("/#projects");
  await page.getByLabel("封面", { exact: true }).check();
  await page.getByLabel("封面备注").fill("第二版");
  await page.getByLabel("文案", { exact: true }).check();
  await page.getByRole("button", { name: "交付", exact: true }).click();
  await page.getByText("移到列尾").click();
  await expect(page.locator(".canvas")).toContainText("交付 2 / 3");
  await page.getByLabel("封面", { exact: true }).check();
  await expect(page.getByLabel("封面备注")).toHaveValue("第二版");
});

test("kanban cancels across columns, drops in an empty column and returns by keyboard", async ({ page }) => {
  await page.goto("/#kanban");
  const card = page.getByRole("button", { name: "主唱" });
  await card.evaluate(el => el.addEventListener("gotpointercapture", e => {
    el.setAttribute("data-pointer", String((e as PointerEvent).pointerId));
  }));
  for (const cancel of [true, false]) {
    await card.hover();
    // Bringing a returning card into view can scroll the page in WebKit.
    const box = (await page.locator(".fk-board").boundingBox())!;
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * .85, box.y + 65, { steps: 6 });
    await expect(card).toHaveAccessibleDescription(/待录/);
    if (cancel) {
      const captured = () => card.evaluate(el => el.hasPointerCapture(Number(el.getAttribute("data-pointer"))));
      expect(await captured()).toBe(true);
      await page.keyboard.press("Escape");
      expect(await captured()).toBe(false);
    }
    await page.mouse.up();
    await expect(card).toHaveAccessibleDescription(cancel ? /待录/ : /完成/);
  }
  await card.press("ArrowLeft");
  await expect(card).toHaveAccessibleDescription(/混音/);
  await expect(card).toBeFocused();
});

test("zoom keeps the cursor and both endpoints independent", async ({ page }) => {
  await page.goto("/#timeline");
  const axis = page.locator(".fk-timeline");
  await axis.getByRole("button", { name: "4×" }).click();
  await axis.getByRole("slider").first().press("ArrowRight");
  await axis.getByRole("slider").last().press("ArrowLeft");
  await expect(axis).toContainText("游标 31 秒 · 选段 20 – 79 秒");
});

test("virtual navigation mounts a bounded slice and only commits on activation", async ({ page }) => {
  await page.goto("/#virtual");
  const list = page.getByRole("listbox");
  await list.press("End");
  await expect(list.getByRole("option").last()).toHaveText("录音 10000");
  expect(await list.getByRole("option").count()).toBeLessThan(15);
  await list.press("Escape");
  await expect(list.getByRole("option", { selected: true })).toContainText("录音 1");
  await list.press("End");
  await list.press("Enter");
  await expect(list.getByRole("option", { selected: true })).toContainText("录音 10000");
  for (const size of ["mini", "large"]) {
    await page.getByRole("group", { name: "全局控件尺寸" }).getByText(size).click();
    await expect(list.getByRole("option", { selected: true })).toBeInViewport();
    expect(await list.getByRole("option").count()).toBeLessThan(15);
  }
});
