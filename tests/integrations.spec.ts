import { expect, test, type Page } from "@playwright/test";

async function integration(page: Page, id: string) {
  await page.goto(`/#${id}`);
  await page.getByRole("button", { name: "进阶组合", exact: true }).click();
}

test("remote autocomplete preserves alias matches and hides stale rows", async ({ page }) => {
  await integration(page, "autocomplete");
  const field = page.getByRole("combobox", { name: "输入 bj 查询北京" });
  await field.fill("bj");
  await expect(page.getByRole("option", { name: "北京" })).toBeVisible();
  await field.fill("!");
  await expect(page.getByRole("option")).toHaveCount(0);
  await expect(page.getByText("模拟查询失败")).toBeVisible();
  await field.fill("bj");
  await expect(page.getByRole("option", { name: "北京" })).toBeVisible();
  await field.press("ArrowDown");
  await field.press("Enter");
  await expect(field).toHaveValue("北京");
});

test("multi limit counts hidden selections and never silently truncates a batch", async ({ page }) => {
  await integration(page, "multi");
  const trigger = page.getByRole("button", { name: /收件人/ });
  await trigger.click();
  await expect(page.getByRole("button", { name: "全选匹配项" })).toBeDisabled();
  const search = page.getByRole("textbox", { name: "搜索收件人" });
  await search.fill("白");
  await page.getByRole("button", { name: "全选匹配项" }).click();
  await search.fill("");
  await expect(page.getByRole("checkbox", { name: "陈" })).toBeDisabled();
  await search.press("Escape");
  await expect(trigger).toContainText("@白");
});

test("ID select retains identity on reorder and filters without changing the form value", async ({ page }) => {
  await integration(page, "select");
  const city = page.getByRole("combobox", { name: "站点" });
  await page.getByRole("button", { name: "反转顺序" }).click();
  await expect(city).toHaveValue("上海");
  await city.click();
  await city.fill("无结果");
  await expect(page.getByText("没有匹配项")).toBeVisible();
  await expect(page.locator("input[name=city]")).toHaveValue("sh");
  await city.fill("杭");
  await city.press("Enter");
  await expect(page.locator("input[name=city]")).toHaveValue("hz");
  await page.getByRole("button", { name: "清空站点" }).click();
  await expect(page.locator("input[name=city]")).toHaveCount(0);
});
