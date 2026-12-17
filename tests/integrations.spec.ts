import { expect, test, type Page } from "@playwright/test";

async function integration(page: Page, id: string) {
  await page.goto(`/#${id}`);
  await page.getByRole("button", { name: "进阶组合", exact: true }).click();
}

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
