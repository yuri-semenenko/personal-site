import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { ACTIVE_LOCALES, localePath } from "../../src/lib/locales";
import { getContent } from "../../src/content";

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

async function setTheme(page: import("@playwright/test").Page, theme: "light" | "dark") {
  // next-themes stores under "theme" by default; set before navigation so SSR/hydration matches.
  await page.addInitScript((t) => {
    try {
      localStorage.setItem("theme", t);
    } catch {
      // ignore
    }
  }, theme);
}

const VIEWPORTS = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 390, height: 844 },
] as const;

const THEMES = ["dark", "light"] as const;

for (const locale of ACTIVE_LOCALES) {
  const path = localePath(locale);
  const { ui } = getContent(locale);

  test.describe(`Landing page A11y (axe, ${locale})`, () => {
    // The hero code card fades its lines in and the sections reveal on scroll, both
    // with CSS animations. axe reads computed colors, so a scan that lands mid-flight
    // sees partially-transparent text blended into the background and reports contrast
    // violations that no user ever sees. Reduced motion renders everything at its final
    // state immediately, which is exactly the state we want to audit.
    test.use({ contextOptions: { reducedMotion: "reduce" } });

    for (const viewport of VIEWPORTS) {
      for (const theme of THEMES) {
        test(`no WCAG 2.1 AA violations, ${theme} theme, ${viewport.name}`, async ({ page }) => {
          await page.setViewportSize({ width: viewport.width, height: viewport.height });
          await setTheme(page, theme);
          await page.goto(path);
          await expect(page.locator("html")).toHaveClass(theme === "dark" ? /dark/ : /^(?!.*dark)/);

          // Closed <details> content is not rendered, so axe would skip it. Open them to audit it too.
          await page.evaluate(() => document.querySelectorAll("details").forEach((d) => (d.open = true)));

          const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();

          expect.soft(results.violations, formatViolations(results.violations)).toEqual([]);
        });
      }
    }

    for (const theme of THEMES) {
      test(`no WCAG 2.1 AA violations, mobile menu open (${theme})`, async ({ browser }) => {
        const context = await browser.newContext({
          viewport: { width: 390, height: 844 },
          reducedMotion: "reduce",
        });
        const page = await context.newPage();
        try {
          await setTheme(page, theme);
          await page.goto(path);
          await expect(page.locator("html")).toHaveClass(theme === "dark" ? /dark/ : /^(?!.*dark)/);

          await page.getByRole("button", { name: ui.a11y.openMenu }).click();
          const dialog = page.getByRole("dialog");
          await expect(dialog).toBeVisible();
          // Reduced motion collapses the Sheet's opacity transition, but keep the guard:
          // scanning mid-transition makes axe read a partially-transparent button color
          // and report a false contrast violation.
          await expect.poll(async () => dialog.evaluate((el) => getComputedStyle(el).opacity)).toBe("1");

          const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();

          expect.soft(results.violations, formatViolations(results.violations)).toEqual([]);
        } finally {
          await context.close();
        }
      });
    }
  });
}

function formatViolations(violations: Awaited<ReturnType<AxeBuilder["analyze"]>>["violations"]) {
  if (violations.length === 0) return "no violations";
  return violations
    .map(
      (v) =>
        `[${v.id}] ${v.impact ?? "?"} — ${v.help}\n  ${v.helpUrl}\n  nodes: ${v.nodes
          .map((n) => n.target.join(" "))
          .join(" | ")}`,
    )
    .join("\n\n");
}
