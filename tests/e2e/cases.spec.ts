import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { ACTIVE_LOCALES, localePath } from "../../src/lib/locales";
import { getContent } from "../../src/content";

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

const VIEWPORTS = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 390, height: 844 },
] as const;

async function setTheme(page: Page, theme: "light" | "dark") {
  await page.addInitScript((t) => localStorage.setItem("theme", t), theme);
}

for (const locale of ACTIVE_LOCALES) {
  const path = localePath(locale);
  const { cases, projects, experience, ui } = getContent(locale);
  const all = [...cases, ...projects];

  test.describe(`Engineering cases (${locale})`, () => {
    test("cases and projects sit in their sections and the legacy anchor sits in the cases", async ({ page }) => {
      await page.goto(path);

      await expect(page.locator("#cases article")).toHaveCount(cases.length);
      await expect(page.locator("#projects article")).toHaveCount(projects.length);
      // The legacy anchor heads the cases section, in front of the block PrintHandler groups.
      await expect(page.locator("section[aria-labelledby=cases-heading] > #leadership")).toHaveCount(1);
      await expect(page.locator("[data-print-section] #leadership")).toHaveCount(0);
      await expect(page.locator("#cases-heading")).toHaveText(ui.sections.cases.title);
    });

    test("every case is a labelled article with filled slots only and a semantic diagram", async ({ page }) => {
      await page.goto(path);

      for (const item of all) {
        const article = page.locator(`article#${item.id}`);
        await expect(article, item.id).toHaveAttribute("aria-labelledby", `${item.id}-title`);
        await expect(article.getByRole("heading", { level: 3 }), item.id).toHaveText(item.title);

        const slots = [item.context, item.options, item.decision, item.outcome].filter((lines) => lines.length > 0);
        const expectedSlotHeadings = slots.length + (item.evidence.length > 0 ? 1 : 0);
        await expect(article.getByRole("heading", { level: 4 }), `${item.id} slot headings`).toHaveCount(
          expectedSlotHeadings,
        );
        // An empty slot must not leave its heading behind.
        if (item.options.length === 0) await expect(article.getByText(ui.labels.caseOptions)).toHaveCount(0);
        if (item.evidence.length === 0) await expect(article.getByText(ui.labels.caseEvidence)).toHaveCount(0);

        const figure = article.getByRole("figure");
        if (!item.diagram) {
          await expect(figure, `${item.id} has no diagram`).toHaveCount(0);
          continue;
        }
        await expect(figure.locator("figcaption"), item.id).toHaveText(item.diagram.caption);
        await expect(figure.getByRole("list", { name: ui.labels.before }).getByRole("listitem")).toHaveCount(
          item.diagram.before.length,
        );
        await expect(figure.getByRole("list", { name: ui.labels.after }).getByRole("listitem")).toHaveCount(
          item.diagram.after.length,
        );
        await expect(figure.locator("svg")).toHaveAttribute("aria-hidden", "true");
      }
    });

    test("evidence links resolve: in-page anchors exist, external links open safely", async ({ page }) => {
      await page.goto(path);

      for (const item of all) {
        for (const evidence of item.evidence) {
          if (!evidence.href) continue;
          const link = page.locator(`article#${item.id}`).getByRole("link", {
            name: evidence.ariaLabel ?? evidence.label,
            exact: true,
          });
          await expect(link, `${item.id} "${evidence.label}"`).toHaveAttribute("href", evidence.href);

          if (evidence.href.startsWith("#")) {
            await expect(page.locator(evidence.href), `${item.id} anchor ${evidence.href}`).toHaveCount(1);
            await expect(link).not.toHaveAttribute("target", /.*/);
          } else {
            await expect(link).toHaveAttribute("target", "_blank");
            await expect(link).toHaveAttribute("rel", "noopener noreferrer");
          }
        }
      }
    });

    test("experience read-case links point at existing case articles, only where a case exists", async ({ page }) => {
      await page.goto(path);

      const withCase = experience.filter((item) => item.caseId);
      const links = page.locator("#experience").getByRole("link", { name: new RegExp(`^${ui.labels.readCase}`) });
      await expect(links).toHaveCount(withCase.length);

      for (const item of withCase) {
        const caseItem = cases.find((c) => c.id === item.caseId)!;
        const link = page
          .locator("#experience")
          .getByRole("link", { name: `${ui.labels.readCase}: ${caseItem.title}` });
        await expect(link, item.company).toHaveAttribute("href", `#${item.caseId}`);
        await expect(page.locator(`article#${item.caseId}`), item.company).toHaveCount(1);
      }
    });

    test("print keeps every section heading with its content, and afterprint puts the page back", async ({ page }) => {
      await page.goto(path);
      // SmoothScroll sets this after hydration, so PrintHandler's listeners are registered by then.
      await expect(page.locator("html")).toHaveAttribute("data-smooth-scroll", "");

      const result = await page.evaluate(() => {
        const main = document.querySelector("main")!;
        const original = main.outerHTML;

        window.dispatchEvent(new Event("beforeprint"));
        const sections = [...document.querySelectorAll<HTMLElement>("[data-print-section]")].map((block) => {
          const wrapper = block.firstElementChild as HTMLElement;
          return {
            id: block.id,
            wrapped: wrapper.hasAttribute("data-print-wrap"),
            headingIds: [...wrapper.firstElementChild!.querySelectorAll("h2")].map((h) => h.id),
            articles: wrapper.querySelectorAll("article").length,
            breakInside: wrapper.style.breakInside,
          };
        });
        window.dispatchEvent(new Event("afterprint"));

        return {
          sections,
          restored: main.outerHTML === original,
          wrappersLeft: document.querySelectorAll("[data-print-wrap]").length,
          aliases: document.querySelectorAll("#leadership").length,
        };
      });

      // Every section groups its own heading block first, whatever it holds (cases and projects included).
      expect(result.sections.map(({ id, wrapped, headingIds }) => ({ id, wrapped, headingIds }))).toEqual(
        result.sections.map(({ id }) => ({ id, wrapped: true, headingIds: [`${id}-heading`] })),
      );
      // The two case lists are taller than a page, so their wrappers may break; everything else stays atomic.
      const byId = Object.fromEntries(result.sections.map((section) => [section.id, section]));
      expect(byId.cases).toMatchObject({ articles: cases.length, breakInside: "auto" });
      expect(byId.projects).toMatchObject({ articles: projects.length, breakInside: "auto" });
      expect(result.sections.filter(({ breakInside }) => breakInside !== "avoid").map(({ id }) => id)).toEqual([
        "cases",
        "projects",
      ]);
      expect(result.restored).toBe(true);
      expect(result.wrappersLeft).toBe(0);
      expect(result.aliases).toBe(1);
    });

    test("print keeps every slot heading of a case with the text below it", async ({ page }) => {
      await page.goto(path);
      await page.emulateMedia({ media: "print" });

      const headings = page.locator("article h4");
      expect(await headings.count()).toBeGreaterThan(0);
      const breakAfter = await headings.evaluateAll((all) => all.map((h) => getComputedStyle(h).breakAfter));
      expect(new Set(breakAfter)).toEqual(new Set(["avoid"]));
    });

    test("clicking a read-case link scrolls to that case", async ({ page }) => {
      // The last case sits furthest from the experience list, so the click has to scroll.
      const target = cases[cases.length - 1];
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(path);

      await page.locator(`#experience a[href="#${target.id}"]`).click();

      await expect(page).toHaveURL(new RegExp(`#${target.id}$`));
      await expect(page.locator(`#${target.id}-title`)).toBeInViewport({ timeout: 10_000 });
    });

    for (const viewport of VIEWPORTS) {
      for (const theme of ["dark", "light"] as const) {
        test(`axe: no WCAG 2.1 AA violations in cases and projects, ${theme}, ${viewport.name}`, async ({
          browser,
        }) => {
          const context = await browser.newContext({
            viewport: { width: viewport.width, height: viewport.height },
            reducedMotion: "reduce",
          });
          const page = await context.newPage();
          try {
            await setTheme(page, theme);
            await page.goto(`${path}#cases`);
            await expect(page.locator("html")).toHaveClass(theme === "dark" ? /dark/ : /^(?!.*dark)/);

            const results = await new AxeBuilder({ page })
              .withTags(WCAG_TAGS)
              .include("#cases")
              .include("#projects")
              .analyze();

            expect(
              results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`),
            ).toEqual([]);
          } finally {
            await context.close();
          }
        });
      }
    }
  });
}
