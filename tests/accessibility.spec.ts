import { expect, test } from "@playwright/test";

test("interactive surfaces have no serious or critical automated accessibility violations", async ({ page }) => {
  test.setTimeout(60000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
  for (const route of ["split", "number", "dock", "panel", "virtual", "timeline", "kanban", "projects", "trading", "files", "settings"]) {
    await page.goto(`/#${route}`);
    await expect(page.locator(".canvas")).toHaveAttribute("data-example", route);
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const findings = await page.evaluate(async () => {
      const results = await (window as Window & { axe: typeof import("axe-core") }).axe.run(".canvas");
      return results.violations.filter(v => v.impact === "serious" || v.impact === "critical")
        .map(v => [v.id, v.nodes.map(n => n.target)]);
    });
    expect.soft(findings, route).toEqual([]);
  }
});
