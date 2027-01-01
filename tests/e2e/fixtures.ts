import { test as base } from "@playwright/test";

export const test = base.extend({
  page: async ({ page }, use) => {
    // Use a date covered by the bundled verified datasets for interaction tests.
    await page.clock.setFixedTime(new Date("2026-11-15T12:00:00+09:00"));
    await use(page);
  },
});
