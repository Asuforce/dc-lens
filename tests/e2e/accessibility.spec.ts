import AxeBuilder from "@axe-core/playwright";
import { expect } from "@playwright/test";
import { test } from "./fixtures.ts";
import { fill } from "./helpers.ts";

for (const colorScheme of ["light", "dark"] as const) {
  for (const width of [375, 1280]) {
    test(`axe ${colorScheme} ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 667 });
      await page.emulateMedia({ colorScheme });
      await page.goto("/");
      const scan = () =>
        new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
      expect((await scan()).violations).toEqual([]);
      await fill(page);
      await page
        .getByLabel("計算モード")
        .and(page.locator("input, select"))
        .selectOption("detailed");
      await page
        .getByLabel("一時金で受け取る場合の課税も試算する")
        .and(page.locator("input, select"))
        .check();
      await page.getByLabel("既存資産の移換も比較する").and(page.locator("input, select")).check();
      await page
        .getByLabel("移換する既存資産（円）")
        .and(page.locator("input, select"))
        .fill("12000");
      await page.getByLabel("移換手数料（円）").and(page.locator("input, select")).fill("110");
      await page.getByLabel("移換期間（月）").and(page.locator("input, select")).fill("2");
      await page.getByRole("button", { name: "比較する", exact: true }).click();
      await expect(page.locator("#summary")).toBeVisible();
      await expect(page.locator("#payout-result")).toBeVisible();
      await expect(page.locator("#transfer-result")).toBeVisible();
      await page.getByRole("button", { name: "このシナリオを比較に追加" }).click();
      for (const details of await page.locator("#summary details").all())
        await details.locator("summary").click();
      expect((await scan()).violations).toEqual([]);
    });
  }
}
