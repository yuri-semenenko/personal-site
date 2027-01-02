import { test, expect } from "@playwright/test";
import { ACTIVE_LOCALES, localePath } from "../../src/lib/locales";
import { getContent } from "../../src/content";

for (const locale of ACTIVE_LOCALES) {
  const path = localePath(locale);
  const { profile } = getContent(locale);

  test.describe(`Hero (${locale})`, () => {
    test("states who, what, where, availability and the next step", async ({ page }) => {
      await page.goto(path);

      const hero = page.locator("#hero");
      await expect(hero.getByRole("heading", { level: 1, name: profile.name })).toBeVisible();
      for (const line of [profile.location, profile.headline, profile.specialization, profile.availability]) {
        await expect(hero.getByText(line, { exact: true }), line).toBeVisible();
      }

      const cv = hero.getByRole("link", { name: profile.cv.label });
      await expect(cv).toHaveAttribute("href", profile.cv.fileUrl);
      await expect(cv).toHaveAttribute("download", profile.cv.fileName);
      await expect(hero.getByRole("link", { name: profile.cta.contact })).toHaveAttribute("href", "#contact");
      // Exactly two calls to action: no tertiary link.
      await expect(hero.getByRole("link")).toHaveCount(2);
    });

    test("availability appears once, as the hero line, and not in the code card", async ({ page }) => {
      await page.goto(path);

      await expect(page.locator("#hero").getByText(profile.availability, { exact: true })).toHaveCount(1);
      await expect(page.locator("#hero pre")).not.toContainText("status");
    });

    test("the Contact call to action lands on the visible contact section", async ({ page }) => {
      await page.goto(path);

      await page.locator("#hero").getByRole("link", { name: profile.cta.contact }).click();

      await expect(page).toHaveURL(/#contact$/);
      await expect(page.locator("#contact")).toBeVisible();
      await expect(page.locator("#contact-heading")).toBeInViewport();
    });

    test("both calls to action stay in view in horizontal mode at 1280x800", async ({ browser }) => {
      const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });
      const page = await context.newPage();
      try {
        await page.addInitScript(() => localStorage.setItem("view-mode", "horizontal"));
        await page.goto(path);

        await expect(page.getByRole("main")).toHaveAttribute("data-view-mode-main", "horizontal");
        const hero = page.locator("#hero");
        await expect(hero.getByRole("link", { name: profile.cv.label })).toBeInViewport({ ratio: 1 });
        await expect(hero.getByRole("link", { name: profile.cta.contact })).toBeInViewport({ ratio: 1 });
      } finally {
        await context.close();
      }
    });

    test("both calls to action are on the first mobile screen", async ({ browser }) => {
      const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
      const page = await context.newPage();
      try {
        await page.goto(path);

        const hero = page.locator("#hero");
        await expect(hero.getByRole("link", { name: profile.cv.label })).toBeInViewport({ ratio: 1 });
        await expect(hero.getByRole("link", { name: profile.cta.contact })).toBeInViewport({ ratio: 1 });
      } finally {
        await context.close();
      }
    });
  });
}
