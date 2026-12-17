import { expect, test } from "@playwright/test";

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
  await zone.getByRole("button", { name: "取消" }).click();
  await expect(start).toBeDisabled();
  await zone.locator("input").setInputFiles("README.md");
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
