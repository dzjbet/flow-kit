import { expect, test } from "@playwright/test";

test("color validates HEX, previews RGB and confirms only the final draft", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#color");
  const trigger = page.getByRole("button", { name: "封面颜色 · #6850ED" });
  const field = page.getByRole("textbox", { name: "HEX" });
  const confirm = page.getByRole("button", { name: "确定", exact: true });
  await trigger.click();
  await field.fill("#ff01gg");
  await expect(confirm).toBeDisabled();
  await field.fill("#ff0100");
  const blue = page.getByRole("slider", { name: "蓝" });
  await blue.press("ArrowRight");
  await expect(field).toHaveValue("#FF0101");
  await blue.press("Escape");
  await expect(trigger).toBeFocused();
  await trigger.click();
  await expect(field).toHaveValue("#6850ED");
  await field.fill("#abc123");
  await expect(blue).toHaveValue("35");
  await confirm.click();
  await expect(page.getByRole("button", { name: "封面颜色 · #ABC123" })).toBeFocused();
});

test("time wheels discard edits on Escape and commit both columns together", async ({ page }) => {
  await page.goto("/#time");
  const trigger = page.getByRole("button", { name: "首播时间 · 19:30" });
  const hour = page.getByRole("spinbutton", { name: "小时" });
  const minute = page.getByRole("spinbutton", { name: "分钟" });
  await trigger.click();
  await hour.press("End");
  await minute.press("ArrowDown");
  await expect(page.getByText("23:31", { exact: true })).toBeVisible();
  await minute.press("Escape");
  await expect(trigger).toBeFocused();
  await trigger.click();
  await expect(hour).toHaveAttribute("aria-valuenow", "19");
  await expect(minute).toHaveAttribute("aria-valuenow", "30");
  await hour.press("Home");
  await minute.press("End");
  await page.getByRole("button", { name: "确定", exact: true }).click();
  await expect(page.getByRole("button", { name: "首播时间 · 00:59" })).toBeFocused();
});

test("looping time wraps independently, discards drafts and confirms seconds on narrow screens", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/#time");
  const trigger = page.getByRole("button", { name: "提醒时间 · 08:00:00" });
  const second = page.getByRole("spinbutton", { name: "秒" });
  await trigger.click();
  await second.hover();
  await page.mouse.wheel(0, -32);
  await expect(second).toHaveAttribute("aria-valuetext", "59");
  await expect.poll(() => second.evaluate(el => {
    const box = el.getBoundingClientRect();
    return Array.from(el.querySelectorAll("[data-selected]")).filter(row => {
      const rect = row.getBoundingClientRect();
      return Math.abs(rect.y + rect.height / 2 - box.y - box.height / 2) < 1;
    }).map(row => row.textContent);
  })).toEqual(["59"]);
  for (const key of ["ArrowDown", "ArrowUp", "ArrowDown", "ArrowUp", "ArrowDown"])
    await second.press(key);
  await expect(second).toHaveAttribute("aria-valuetext", "00");
  await second.press("ArrowUp");
  await second.press("Escape");
  await expect(trigger).toBeFocused();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await trigger.click();
  await expect(second).toHaveAttribute("aria-valuetext", "00");
  const box = (await second.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + 80);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2, box.y + 122, { steps: 4 });
  await page.mouse.up();
  await expect(page.getByText("08:00:59", { exact: true })).toBeVisible();
  await page.getByRole("spinbutton", { name: "分钟" }).press("ArrowUp");
  await page.getByRole("spinbutton", { name: "小时" }).press("End");
  await page.getByRole("spinbutton", { name: "小时" }).press("ArrowDown");
  await page.getByRole("button", { name: "确定", exact: true }).click();
  await expect(page.getByRole("button", { name: "提醒时间 · 00:59:59" })).toBeFocused();
});

test("date navigation respects bounds, cancels and selects leap day", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/#date");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const trigger = button("发行日期 · 2028-01-31");
  await trigger.click();
  await expect(button("2028-01-14")).toBeDisabled();
  await button("2028-01-31").press("Home");
  await expect(button("2028-01-15")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await trigger.click();
  await expect(button("2028-01-31")).toBeFocused();
  await page.keyboard.press("PageDown");
  await expect(button("2028-02-29")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(button("发行日期 · 2028-02-29")).toBeFocused();
});
