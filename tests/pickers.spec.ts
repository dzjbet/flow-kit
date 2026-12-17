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
