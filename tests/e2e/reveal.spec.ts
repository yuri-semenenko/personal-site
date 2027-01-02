import { test, expect, type Locator, type Page } from "@playwright/test";
import { ACTIVE_LOCALES, localePath } from "../../src/lib/locales";
import { getContent } from "../../src/content";

// Every anchored section on the landing page. The first test pins this list to
// the DOM so it cannot drift from the sections that actually render.
const SECTION_IDS = [
  "about",
  "experience",
  "cases",
  "projects",
  "principles",
  "teaching",
  "testimonials",
  "skills",
  "certifications",
  "education",
  "contact",
];

// Anchors that are not sections: the `leadership` id is the old name of the cases section and must keep
// landing on it. Every case article id is added per locale from content.
const LEGACY_ANCHORS = [{ anchor: "leadership", headingId: "cases-heading" }];

const VIEWPORTS = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 390, height: 844 },
] as const;

/** Opacity of an element multiplied through its ancestors, i.e. what the eye sees. */
function effectiveOpacity(locator: Locator) {
  return locator.evaluate((el) => {
    let opacity = 1;
    for (let node: Element | null = el; node; node = node.parentElement) {
      opacity *= parseFloat(getComputedStyle(node).opacity);
    }
    return opacity;
  });
}

/** Records the heading id of every subtree that is ever marked `data-reveal="hidden"`. */
async function trackHiddenReveals(page: Page) {
  await page.addInitScript(() => {
    const seen = new Set<string>();
    (window as unknown as { __hiddenReveals: Set<string> }).__hiddenReveals = seen;
    new MutationObserver((mutations) => {
      for (const { target } of mutations) {
        if (target instanceof HTMLElement && target.dataset.reveal === "hidden") {
          seen.add(target.querySelector("h2,h3")?.id ?? "(other)");
        }
      }
    }).observe(document, { attributes: true, subtree: true, attributeFilter: ["data-reveal"] });
  });
}

function hiddenRevealsSeen(page: Page) {
  return page.evaluate(() => [...(window as unknown as { __hiddenReveals: Set<string> }).__hiddenReveals]);
}

/** Elements still marked hidden that overlap the visible viewport. */
function hiddenInViewport(page: Page) {
  return page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('[data-reveal="hidden"]')]
      .filter((el) => {
        const { top, bottom } = el.getBoundingClientRect();
        return top < window.innerHeight && bottom > 0;
      })
      .map((el) => el.querySelector("h2,h3")?.textContent ?? el.textContent?.slice(0, 30) ?? ""),
  );
}

/** Resolves once web fonts are loaded and neither the scroll position nor the page height moves for 400ms. */
async function waitForStableLayout(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(
    () =>
      new Promise<boolean>((resolve) => {
        const before = [window.scrollY, document.documentElement.scrollHeight];
        setTimeout(
          () => resolve(before[0] === window.scrollY && before[1] === document.documentElement.scrollHeight),
          400,
        );
      }),
    undefined,
    { timeout: 15_000 },
  );
}

type Mode = "horizontal" | "vertical";

/** Desktop horizontal view mode: every section is a panel that scrolls on its own inside a horizontally scrolling main. */
function preferHorizontalMode(page: Page) {
  return page.addInitScript(() => localStorage.setItem("view-mode", "horizontal"));
}

/** Horizontal offset of the panel holding `id` from the visible area of main (0 when it is the panel on screen) and its own scroll. */
function panelState(page: Page, id: string) {
  return page.evaluate((id) => {
    const panel = document.getElementById(id)!.closest<HTMLElement>("[data-view-mode-panel]")!;
    const main = panel.parentElement!;
    return {
      left: Math.round(panel.getBoundingClientRect().left - main.getBoundingClientRect().left),
      scrollTop: Math.round(panel.scrollTop),
    };
  }, id);
}

/** Resolves once no scroll container has moved for 10 frames in a row. */
function scrollSettled(page: Page) {
  return page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        const positions = () =>
          [
            window.scrollY,
            ...[...document.querySelectorAll("main, [data-view-mode-panel]")].map(
              (el) => `${el.scrollLeft}:${el.scrollTop}`,
            ),
          ].join();
        let last = positions();
        let still = 0;
        const tick = () => {
          const now = positions();
          still = now === last ? still + 1 : 0;
          last = now;
          if (still >= 10) resolve();
          else requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }),
  );
}

const currentHash = (page: Page) => page.evaluate(() => window.location.hash);

/** `#id` is the address, `headingId` is fully inside the visible area, stays there once scrolling stops, and is not faded. */
async function expectShown(page: Page, id: string, headingId: string, mode: Mode) {
  const heading = page.locator(`#${headingId}`);
  await expect.poll(() => currentHash(page), { message: "location hash" }).toBe(`#${id}`);
  await expect(heading).toBeInViewport({ ratio: 1 });
  // The browser's own anchor jump and ours must not fight: the heading is still there once scrolling has stopped.
  await scrollSettled(page);
  await expect(heading).toBeInViewport({ ratio: 1 });
  // A heading that scrolled in below the fold finishes its reveal animation first.
  await expect.poll(() => effectiveOpacity(heading)).toBe(1);
  if (mode === "horizontal") expect((await panelState(page, id)).left).toBe(0);
}

const expectArticleShown = (page: Page, id: string, mode: Mode) => expectShown(page, id, `${id}-title`, mode);

async function expectSectionShown(page: Page, id: string, mode: Mode) {
  await expectShown(page, id, `${id}-heading`, mode);
  // A section starts at the top of its panel, padding included.
  if (mode === "horizontal") expect((await panelState(page, id)).scrollTop).toBe(0);
}

/** Header navigation click by coordinates: Playwright's own click scrolls the page first in vertical mode. */
async function clickNavigation(page: Page, href: string) {
  const box = await page.locator(`header nav a[href="${href}"]`).boundingBox();
  expect(box, `navigation link ${href}`).not.toBeNull();
  await page.mouse.click(box!.x + box!.width / 2, box!.y + box!.height / 2);
}

/** Experience -> Read the case -> another case -> Back -> Forward. Each case is a native hash link. */
async function expectReadCaseHistory(page: Page, path: string, [first, second]: string[], mode: Mode) {
  await page.goto(`${path}#experience`, { waitUntil: "load" });
  await expect(page.getByRole("main")).toHaveAttribute("data-view-mode-main", mode);
  await expectSectionShown(page, "experience", mode);

  await page.locator(`#experience a[href="#${first}"]`).click();
  await expectArticleShown(page, first, mode);
  await page.locator(`#experience a[href="#${second}"]`).click();
  await expectArticleShown(page, second, mode);

  await page.goBack();
  await expectArticleShown(page, first, mode);
  await page.goForward();
  await expectArticleShown(page, second, mode);
}

/** Direct link to a case -> navigation "Cases" (the section) -> Back -> Forward. */
async function expectSectionHistory(page: Page, path: string, caseId: string, mode: Mode) {
  await page.goto(`${path}#${caseId}`, { waitUntil: "load" });
  await expect(page.getByRole("main")).toHaveAttribute("data-view-mode-main", mode);
  await expectArticleShown(page, caseId, mode);

  await clickNavigation(page, "#cases");
  await expectSectionShown(page, "cases", mode);

  await page.goBack();
  await expectArticleShown(page, caseId, mode);
  await page.goForward();
  await expectSectionShown(page, "cases", mode);
}

/** Records every horizontal position main scrolls through, to tell an instant jump from an animated one. */
function trackMainScroll(page: Page) {
  return page.addInitScript(() => {
    const seen = new Set<number>();
    (window as unknown as { __mainStops: Set<number> }).__mainStops = seen;
    window.addEventListener(
      "scroll",
      ({ target }) => {
        if (target instanceof HTMLElement && target.matches("main")) seen.add(Math.round(target.scrollLeft));
      },
      true,
    );
  });
}

/** Horizontal positions main passed through that are not the left edge of a panel, i.e. frames of a scroll animation. */
function mainScrollFrames(page: Page) {
  return page.evaluate(() => {
    const seen = (window as unknown as { __mainStops: Set<number> }).__mainStops;
    const main = document.querySelector("main")!;
    const stops = new Set(
      [...main.children].map((panel) =>
        Math.round(main.scrollLeft + panel.getBoundingClientRect().left - main.getBoundingClientRect().left),
      ),
    );
    return [...seen].filter((left) => !stops.has(left));
  });
}

for (const locale of ACTIVE_LOCALES) {
  const path = localePath(locale);
  const { cases, projects, experience } = getContent(locale);
  // Each case article is its own anchor target; its h3 title carries the heading id.
  const ANCHORS = [
    ...SECTION_IDS.map((id) => ({ anchor: id, headingId: `${id}-heading` })),
    ...LEGACY_ANCHORS,
    ...[...cases, ...projects].map((item) => ({ anchor: item.id, headingId: `${item.id}-title` })),
  ];

  // The first two experience entries that link to a case, and the case furthest down its panel.
  const readCaseIds = experience.flatMap((item) => (item.caseId ? [item.caseId] : [])).slice(0, 2);
  const deepestCase = cases[cases.length - 1];

  test.describe(`Reveal animations (${locale})`, () => {
    test("section list matches the rendered sections", async ({ page }) => {
      await page.goto(path);
      const ids = await page.locator("[data-print-section][id]").evaluateAll((els) => els.map((el) => el.id));
      expect(ids).toEqual(SECTION_IDS);
    });

    test("server HTML carries no hidden state", async ({ page }) => {
      const html = await (await page.request.get(path)).text();

      expect(html).not.toMatch(/style="[^"]*opacity:\s*0[;"\s]/);
      expect(html).not.toMatch(/translateY\(/);
      expect(html).not.toContain("data-reveal");
    });

    test("no-JS visitors see every section and the hero card", async ({ browser }) => {
      const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
      const page = await context.newPage();
      try {
        await page.goto(path);

        for (const id of SECTION_IDS) {
          expect(await effectiveOpacity(page.locator(`#${id}-heading`)), `#${id}-heading`).toBe(1);
        }
        // The hero card is a CSS-only animation, so it completes without JS.
        const codeLines = page.locator(".code-line");
        await expect.poll(async () => effectiveOpacity(codeLines.last())).toBe(1);
        expect(await effectiveOpacity(codeLines.first())).toBe(1);
      } finally {
        await context.close();
      }
    });

    test("reduced motion never hides anything", async ({ browser }) => {
      const context = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
      const page = await context.newPage();
      try {
        await page.goto(path);
        await page.waitForTimeout(600);

        await expect(page.locator("[data-reveal]")).toHaveCount(0);
        for (const id of SECTION_IDS) {
          expect(await effectiveOpacity(page.locator(`#${id}-heading`)), `#${id}-heading`).toBe(1);
        }
      } finally {
        await context.close();
      }
    });

    test("content below the fold is enhanced, revealed on scroll, and visible in print", async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(path);

      await expect.poll(() => page.locator('[data-reveal="hidden"]').count()).toBeGreaterThan(0);
      expect(await hiddenInViewport(page)).toEqual([]);

      // Print forces everything visible even while the hidden state is still set.
      await page.emulateMedia({ media: "print" });
      const printed = await page
        .locator('[data-reveal="hidden"]')
        .evaluateAll((els) => els.map((el) => [getComputedStyle(el).opacity, getComputedStyle(el).transform]));
      expect(printed.length).toBeGreaterThan(0);
      expect(printed.every(([opacity, transform]) => opacity === "1" && transform === "none")).toBe(true);
      await page.emulateMedia({ media: "screen" });

      const contact = page.locator("#contact-heading");
      await contact.scrollIntoViewIfNeeded();
      await expect.poll(() => effectiveOpacity(contact)).toBe(1);
      await expect.poll(() => hiddenInViewport(page)).toEqual([]);
    });

    test("reload in the middle of the page keeps the visible section readable", async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await trackHiddenReveals(page);
      await page.goto(path);
      await page.locator("#skills-heading").evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
      await page.waitForTimeout(400);

      await page.reload({ waitUntil: "load" });
      await page.waitForTimeout(600);

      expect(await effectiveOpacity(page.locator("#skills-heading"))).toBe(1);
      expect(await hiddenRevealsSeen(page)).not.toContain("skills-heading");
      expect(await hiddenInViewport(page)).toEqual([]);
    });

    test("horizontal view mode keeps the anchored panel visible and reveals panel content on scroll", async ({
      browser,
    }) => {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      await context.addInitScript(() => localStorage.setItem("view-mode", "horizontal"));
      const page = await context.newPage();
      try {
        await trackHiddenReveals(page);
        await page.goto(`${path}#skills`, { waitUntil: "load" });
        await expect(page.getByRole("main")).toHaveAttribute("data-view-mode-main", "horizontal");
        await page.waitForTimeout(800);

        const heading = page.locator("#skills-heading");
        await expect(heading).toBeInViewport();
        expect(await effectiveOpacity(heading)).toBe(1);
        expect(await hiddenRevealsSeen(page)).not.toContain("skills-heading");

        // Whatever sits below the panel's fold is hidden until the panel scrolls.
        const panel = page.locator("[data-view-mode-panel]", { has: heading });
        await panel.evaluate((el) => el.scrollTo({ top: el.scrollHeight, behavior: "instant" }));
        await expect.poll(() => panel.locator('[data-reveal="hidden"]').count()).toBe(0);
      } finally {
        await context.close();
      }
    });

    test.describe("horizontal view mode anchors", () => {
      test.use({ viewport: { width: 1440, height: 900 } });
      test.beforeEach(async ({ page }) => preferHorizontalMode(page));

      for (const { item, sectionId } of [
        ...cases.map((item) => ({ item, sectionId: "cases" })),
        ...projects.map((item) => ({ item, sectionId: "projects" })),
      ]) {
        test(`${path}#${item.id} brings the article into view in its own panel`, async ({ page }) => {
          await trackHiddenReveals(page);
          await page.goto(`${path}#${item.id}`, { waitUntil: "load" });
          await expect(page.getByRole("main")).toHaveAttribute("data-view-mode-main", "horizontal");

          await expectArticleShown(page, item.id, "horizontal");
          expect(await page.locator(`[data-view-mode-panel]`, { has: page.locator(`#${sectionId}`) }).count()).toBe(1);
          // Lined up like the browser's own anchor jump: the article's top edge minus its scroll margin.
          const offset = await page.evaluate((id) => {
            const article = document.getElementById(id)!;
            const panel = article.closest("[data-view-mode-panel]")!;
            const margin = parseFloat(getComputedStyle(article).scrollMarginTop);
            return article.getBoundingClientRect().top - panel.getBoundingClientRect().top - margin;
          }, item.id);
          expect(Math.abs(offset)).toBeLessThanOrEqual(1);
          expect(await hiddenRevealsSeen(page)).not.toContain(`${item.id}-title`);
        });
      }

      for (const { anchor, headingId } of [
        { anchor: "leadership", headingId: "cases-heading" },
        { anchor: "cases", headingId: "cases-heading" },
        { anchor: "skills", headingId: "skills-heading" },
      ]) {
        test(`${path}#${anchor} starts its panel at the top`, async ({ page }) => {
          await page.goto(`${path}#${anchor}`, { waitUntil: "load" });
          await expect(page.getByRole("main")).toHaveAttribute("data-view-mode-main", "horizontal");

          await expect(page.locator(`#${headingId}`)).toBeInViewport({ ratio: 1 });
          await scrollSettled(page);
          await expect(page.locator(`#${headingId}`)).toBeInViewport({ ratio: 1 });
          expect(await panelState(page, anchor)).toEqual({ left: 0, scrollTop: 0 });
        });
      }

      test(`${path}#${deepestCase.id} stays in view when web fonts arrive late`, async ({ page }) => {
        // Fonts swap in after the jump and reflow the panel above the article.
        let requested = 0;
        let finished = 0;
        page.on("requestfinished", (request) => {
          if (request.url().includes(".woff2")) finished++;
        });
        await page.route("**/*.woff2", async (route) => {
          requested++;
          await new Promise((resolve) => setTimeout(resolve, 800));
          await route.continue();
        });
        await page.goto(`${path}#${deepestCase.id}`, { waitUntil: "load" });
        await expect(page.getByRole("main")).toHaveAttribute("data-view-mode-main", "horizontal");

        await expect.poll(() => requested > 0 && finished === requested).toBe(true);
        await page.evaluate(() => document.fonts.ready);
        await expectArticleShown(page, deepestCase.id, "horizontal");
      });

      test(`${path} Read the case links, Back and Forward keep each case in view`, async ({ page }) => {
        await expectReadCaseHistory(page, path, readCaseIds, "horizontal");
      });

      test(`${path} cases section and a case, through history`, async ({ page }) => {
        await expectSectionHistory(page, path, deepestCase.id, "horizontal");
      });

      test.describe("reduced motion", () => {
        test.use({ reducedMotion: "reduce" });

        test(`${path} Read the case links, Back and Forward jump without animating`, async ({ page }) => {
          await trackMainScroll(page);
          await expectReadCaseHistory(page, path, readCaseIds, "horizontal");
          expect(await mainScrollFrames(page)).toEqual([]);
        });

        test(`${path} cases section and a case, through history, jump without animating`, async ({ page }) => {
          await trackMainScroll(page);
          await expectSectionHistory(page, path, deepestCase.id, "horizontal");
          expect(await mainScrollFrames(page)).toEqual([]);
        });
      });
    });

    test.describe("vertical view mode anchors", () => {
      test.use({ viewport: { width: 1440, height: 900 } });

      test(`${path} Read the case links, Back and Forward keep each case in view`, async ({ page }) => {
        await expectReadCaseHistory(page, path, readCaseIds, "vertical");
      });

      test(`${path} cases section and a case, through history`, async ({ page }) => {
        await expectSectionHistory(page, path, deepestCase.id, "vertical");
      });
    });

    for (const viewport of VIEWPORTS) {
      test.describe(`direct anchor navigation (${viewport.name})`, () => {
        test.use({ viewport: { width: viewport.width, height: viewport.height } });

        for (const { anchor, headingId } of ANCHORS) {
          test(`${path}#${anchor} shows its heading immediately and never hides it`, async ({ page }) => {
            await trackHiddenReveals(page);
            await page.goto(`${path}#${anchor}`, { waitUntil: "load" });
            await page.waitForTimeout(300);

            // Sampled while the browser is still scrolling to the anchor.
            const heading = page.locator(`#${headingId}`);
            expect(await effectiveOpacity(heading)).toBe(1);

            await expect(heading).toBeInViewport({ timeout: 10_000 });
            expect(await effectiveOpacity(heading)).toBe(1);
            expect(await hiddenRevealsSeen(page)).not.toContain(headingId);
            expect(await hiddenInViewport(page)).toEqual([]);
          });
        }
      });
    }

    test("a malformed #fragment is no anchor target: no errors, and content still reveals", async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));

      await page.goto(`${path}#100%`, { waitUntil: "load" });
      await expect.poll(() => page.locator('[data-reveal="hidden"]').count()).toBeGreaterThan(0);
      expect(await hiddenInViewport(page)).toEqual([]);

      const contact = page.locator("#contact-heading");
      await contact.scrollIntoViewIfNeeded();
      await expect.poll(() => effectiveOpacity(contact)).toBe(1);
      expect(errors).toEqual([]);
    });

    test.describe("late web fonts", () => {
      test.use({ viewport: { width: 390, height: 844 } });

      test(`${path}#contact still ends with its heading in the viewport`, async ({ page }) => {
        // Fonts swap in after the anchor jump and reflow the page above the target.
        await page.route("**/*.woff2", async (route) => {
          await new Promise((resolve) => setTimeout(resolve, 800));
          await route.continue();
        });
        await page.goto(`${path}#contact`, { waitUntil: "load" });
        await waitForStableLayout(page);

        const heading = page.locator("#contact-heading");
        const top = await heading.evaluate((el) => el.getBoundingClientRect().top);
        expect(top).toBeGreaterThanOrEqual(0);
        expect(top).toBeLessThan(844);
        await expect(heading).toBeInViewport();
      });
    });

    test("smooth scrolling switches on once the page has settled", async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(path);
      const html = page.locator("html");

      await expect(html).toHaveAttribute("data-smooth-scroll", "");
      expect(await html.evaluate((el) => getComputedStyle(el).scrollBehavior)).toBe("smooth");

      // A nav click now animates: the first frames land between the start and the target.
      const frames = await page.evaluate(
        () =>
          new Promise<number[]>((resolve) => {
            const seen: number[] = [];
            document.querySelector<HTMLAnchorElement>('header nav a[href="#teaching"]')!.click();
            const sample = () => {
              seen.push(window.scrollY);
              if (seen.length < 12) requestAnimationFrame(sample);
              else resolve(seen);
            };
            requestAnimationFrame(sample);
          }),
      );
      await waitForStableLayout(page);
      const target = await page.evaluate(() => window.scrollY);
      expect(target).toBeGreaterThan(0);
      expect(frames.some((y) => y > 0 && y < target)).toBe(true);
    });

    test("smooth scrolling stays off under reduced motion", async ({ browser }) => {
      const context = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
      const page = await context.newPage();
      try {
        await page.goto(path);
        const html = page.locator("html");

        await expect(html).toHaveAttribute("data-smooth-scroll", "");
        expect(await html.evaluate((el) => getComputedStyle(el).scrollBehavior)).toBe("auto");
      } finally {
        await context.close();
      }
    });
  });
}
