import { test, expect, type Page } from "@playwright/test";
import { ACTIVE_LOCALES, DEFAULT_LOCALE, localePath } from "../../src/lib/locales";
import { getContent } from "../../src/content";

// The scroll-spy watches a band from 25% to 35% of the viewport height (800px tall: 200 to 280px).
const SPY_BAND_TOP = 220;

/** Scrolls instantly so the section's top edge sits inside the scroll-spy band. */
async function scrollSectionIntoBand(page: Page, id: string) {
  await page.evaluate(async () => document.fonts.ready); // a late font swap would shift the layout under the scroll
  await page.evaluate(
    ([sectionId, offset]) => {
      const top = document.getElementById(sectionId)!.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: "instant" });
    },
    [id, SPY_BAND_TOP] as const,
  );
}

/**
 * Scrolls deep into a section: its bottom edge ends 40px below the 35% line, so the next section's top is
 * nearer to that line than this section's own top is.
 */
async function scrollSectionBottomBelowAnchor(page: Page, id: string) {
  await page.evaluate(async () => document.fonts.ready);
  await page.evaluate((sectionId) => {
    const bottom = document.getElementById(sectionId)!.getBoundingClientRect().bottom + window.scrollY;
    window.scrollTo({ top: bottom - (window.innerHeight * 0.35 + 40), behavior: "instant" });
  }, id);
}

/**
 * Clicks at the button's coordinates. `locator.click()` scrolls the page first, even for a button in the sticky
 * header, which would change the section in view before the click lands.
 */
async function clickWithoutScrolling(page: Page, name: string) {
  const box = (await page.getByRole("button", { name }).boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
}

/** Horizontal mode: pixels between the scroll position and the left edge of the section's panel. */
function distanceToPanel(page: Page, id: string) {
  return page.evaluate((sectionId) => {
    const main = document.querySelector('main[data-view-mode-main="horizontal"]');
    const panel = document.getElementById(sectionId)?.closest("[data-view-mode-panel]");
    if (!(main instanceof HTMLElement) || !(panel instanceof HTMLElement)) return Number.POSITIVE_INFINITY;
    return Math.abs(main.scrollLeft - panel.offsetLeft);
  }, id);
}

for (const locale of ACTIVE_LOCALES) {
  const path = localePath(locale);
  const { profile, navigation, ui } = getContent(locale);
  const primaryIds = new Set(navigation.items.map((item) => item.sectionId));
  const sectionIds = navigation.horizontalItems!.flatMap((item) => item.sectionId ?? []);
  const experienceItem = navigation.items.find((item) => item.sectionId === "experience");
  const contactItem = navigation.items.find((item) => item.sectionId === "contact");
  const firstNavItem = navigation.items[0];
  const lastNavItem = navigation.items[navigation.items.length - 1];

  /** A link is active only when the section in view is itself a primary item; otherwise none is. */
  const expectScrollSpyAt = async (page: Page, id: string) => {
    const primaryNav = page.getByRole("navigation", { name: ui.a11y.primaryNav });
    const active = primaryNav.locator('a[aria-current="page"]');
    const indicator = primaryNav.locator('[data-slot="primary-nav-indicator"]');

    if (primaryIds.has(id)) {
      await expect(active, `active link at #${id}`).toHaveAttribute("href", `#${id}`);
      await expect(indicator, `indicator at #${id}`).toHaveCount(1);
    } else {
      await expect(active, `no active link at #${id}`).toHaveCount(0);
      await expect(indicator, `no indicator at #${id}`).toHaveCount(0);
    }
  };

  test.describe(`Landing page smoke (${locale})`, () => {
    test("loads with title, lang, landmarks, and hero headline", async ({ page }) => {
      await page.goto(path);

      await expect(page).toHaveTitle(new RegExp(profile.name));
      await expect(page.locator("html")).toHaveAttribute("lang", locale);

      await expect(page.getByRole("banner")).toBeVisible();
      await expect(page.getByRole("main")).toBeVisible();
      await expect(page.getByRole("contentinfo")).toBeVisible();

      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    });

    test("primary nav anchors scroll to their sections", async ({ page }) => {
      await page.goto(path);

      const primaryNav = page.getByRole("navigation", { name: ui.a11y.primaryNav });
      const experienceLink = primaryNav.getByRole("link", { name: experienceItem!.label });

      await experienceLink.click();

      await expect(page).toHaveURL(/#experience$/);
      await expect(page.locator("#experience-heading")).toBeInViewport();
    });

    test("primary navigation lists exactly the primary items", async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto(path);

      const links = page.getByRole("navigation", { name: ui.a11y.primaryNav }).getByRole("link");
      await expect(links).toHaveText(navigation.items.map((item) => item.label));
      await expect(links).toHaveCount(6);
    });

    for (const width of [1024, 1280, 1440]) {
      test(`desktop navigation fits and links to rendered sections in both modes at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 768 });
        await page.goto(path);

        const links = page.getByRole("navigation", { name: ui.a11y.primaryNav }).getByRole("link");
        const checkLinks = async (count: number) => {
          await expect(links).toHaveCount(count);
          const invalidLinks = await links.evaluateAll((elements) =>
            elements.flatMap((link, index) => {
              const href = link.getAttribute("href") ?? "";
              const { left, right } = link.getBoundingClientRect();
              const previousRight = index > 0 ? elements[index - 1]!.getBoundingClientRect().right : -Infinity;
              const hasSection = href.startsWith("#") && Boolean(document.getElementById(href.slice(1)));
              const fits = left >= 0 && right <= window.innerWidth && left >= previousRight;
              return hasSection && fits ? [] : [href];
            }),
          );
          expect(invalidLinks, "anchors without a section, past the viewport or overlapping the previous link").toEqual(
            [],
          );
        };

        await checkLinks(navigation.items.length);

        await page.getByRole("button", { name: ui.viewMode.switchToHorizontal }).click();
        await expect(page.getByRole("main")).toHaveAttribute("data-view-mode-main", "horizontal");
        await checkLinks(navigation.horizontalItems!.length);
      });
    }

    test("horizontal mode lists every section in page order and highlights the visible panel", async ({ page }) => {
      const horizontalItems = navigation.horizontalItems!;
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto(path);
      await page.getByRole("button", { name: ui.viewMode.switchToHorizontal }).click();
      await expect(page.getByRole("main")).toHaveAttribute("data-view-mode-main", "horizontal");

      const primaryNav = page.getByRole("navigation", { name: ui.a11y.primaryNav });
      await expect(primaryNav.getByRole("link")).toHaveText(horizontalItems.map((item) => item.label));

      const panelOffsets = await page.evaluate(
        (ids) =>
          ids.map((id) => document.getElementById(id)?.closest<HTMLElement>("[data-view-mode-panel]")?.offsetLeft),
        horizontalItems.flatMap((item) => item.sectionId ?? []),
      );
      expect(panelOffsets.every((offset) => typeof offset === "number")).toBe(true);
      expect(panelOffsets).toEqual([...panelOffsets].sort((a, b) => a! - b!));

      for (const item of horizontalItems) {
        const link = primaryNav.getByRole("link", { name: item.label, exact: true });
        await link.click();
        await expect(link, item.label).toHaveAttribute("aria-current", "page");
        await expect(primaryNav.locator('a[aria-current="page"]')).toHaveCount(1);
      }
    });

    test("desktop scroll-spy highlights primary sections only, going down and back up", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto(path);

      for (const id of [...sectionIds, ...[...sectionIds].reverse()]) {
        await scrollSectionIntoBand(page, id);
        await expectScrollSpyAt(page, id);
      }
    });

    for (const target of ["teaching", "skills"]) {
      test(`switching to horizontal opens the section in view (${target}), not the one in the URL hash`, async ({
        page,
      }) => {
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.setViewportSize({ width: 1280, height: 800 });
        await page.goto(`${path}#about`);
        await scrollSectionIntoBand(page, target);
        await expectScrollSpyAt(page, target);
        await expect(page).toHaveURL(/#about$/);

        await clickWithoutScrolling(page, ui.viewMode.switchToHorizontal);

        await expect(page.getByRole("main")).toHaveAttribute("data-view-mode-main", "horizontal");
        await expect.poll(() => distanceToPanel(page, target)).toBeLessThan(4);
        const { label } = navigation.horizontalItems!.find((item) => item.sectionId === target)!;
        const link = page.getByRole("navigation", { name: ui.a11y.primaryNav }).getByRole("link", {
          name: label,
          exact: true,
        });
        await expect(link).toHaveAttribute("aria-current", "page");
      });
    }

    test("switching to horizontal from deep inside a tall section opens that section, not the next", async ({
      page,
    }) => {
      const tall = "projects";
      const next = sectionIds[sectionIds.indexOf(tall) + 1]!;
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto(`${path}#about`);
      await scrollSectionBottomBelowAnchor(page, tall);

      // Precondition: the next section's top edge is nearer the 35% line than the tall section's own top edge.
      const distances = await page.evaluate(
        ([current, following]) => {
          const anchor = window.innerHeight * 0.35;
          const distance = (id: string) => Math.abs(document.getElementById(id)!.getBoundingClientRect().top - anchor);
          return { current: distance(current!), following: distance(following!) };
        },
        [tall, next],
      );
      expect(distances.following, `${next} top vs ${tall} top`).toBeLessThan(distances.current);

      await expectScrollSpyAt(page, tall);
      await clickWithoutScrolling(page, ui.viewMode.switchToHorizontal);

      await expect(page.getByRole("main")).toHaveAttribute("data-view-mode-main", "horizontal");
      await expect.poll(() => distanceToPanel(page, tall)).toBeLessThan(4);
    });

    test("theme toggle switches between light and dark", async ({ page }) => {
      await page.goto(path);

      const html = page.locator("html");
      const initialIsDark = await html.evaluate((el) => el.classList.contains("dark"));

      const toggle = page.getByRole("button", {
        name: new RegExp(`${ui.a11y.switchToLightTheme}|${ui.a11y.switchToDarkTheme}`, "i"),
      });
      await toggle.click();

      await expect.poll(async () => html.evaluate((el) => el.classList.contains("dark"))).toBe(!initialIsDark);
    });

    test("theme toggle names the opposite theme from first paint and flips on click", async ({ page }) => {
      // Stored dark theme: the name must already say "light" after hydration,
      // not keep whatever the static HTML was rendered with.
      await page.addInitScript(() => localStorage.setItem("theme", "dark"));
      await page.goto(path);

      const html = page.locator("html");
      await expect(html).toHaveClass(/dark/);
      const toLight = page.getByRole("button", { name: ui.a11y.switchToLightTheme, exact: true });
      await expect(toLight).toBeVisible();
      await expect(page.getByRole("button", { name: ui.a11y.switchToDarkTheme, exact: true })).toHaveCount(0);

      await toLight.click();
      await expect(html).not.toHaveClass(/dark/);
      const toDark = page.getByRole("button", { name: ui.a11y.switchToDarkTheme, exact: true });
      await expect(toDark).toBeVisible();
      await expect(page.getByRole("button", { name: ui.a11y.switchToLightTheme, exact: true })).toHaveCount(0);

      await toDark.click();
      await expect(html).toHaveClass(/dark/);
      await expect(toLight).toBeVisible();
    });

    test("theme toggle name follows the system theme when nothing is stored", async ({ browser }) => {
      for (const [colorScheme, expected] of [
        ["dark", ui.a11y.switchToLightTheme],
        ["light", ui.a11y.switchToDarkTheme],
      ] as const) {
        const context = await browser.newContext({ colorScheme });
        const page = await context.newPage();
        try {
          await page.goto(path);
          await expect(page.getByRole("button", { name: expected, exact: true })).toBeVisible();
        } finally {
          await context.close();
        }
      }
    });

    test("header and hero offer the locale's CV download", async ({ page }) => {
      await page.goto(path);

      const cvLink = page.getByRole("main").getByRole("link", { name: profile.cv.label });
      const headerLink = page.getByRole("banner").getByRole("link", { name: profile.cv.label });
      await expect(cvLink).toHaveAttribute("href", profile.cv.fileUrl);
      await expect(headerLink).toHaveAttribute("href", profile.cv.fileUrl);
      await expect(headerLink).toHaveAttribute("download", profile.cv.fileName);

      const response = await page.request.get(profile.cv.fileUrl);
      expect(response.status()).toBe(200);
      expect(response.headers()["content-type"]).toContain("pdf");

      const download = page.waitForEvent("download");
      await cvLink.click();
      expect((await download).suggestedFilename()).toBe(profile.cv.fileName);
    });

    test("mobile menu opens and reveals navigation on small viewport", async ({ browser }) => {
      const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
      const page = await context.newPage();
      try {
        await page.goto(path);

        const trigger = page.getByRole("button", { name: ui.a11y.openMenu });
        await trigger.click();

        const dialog = page.getByRole("dialog");
        await expect(dialog).toBeVisible();
        await expect(dialog.getByRole("link", { name: firstNavItem.label })).toBeVisible();
        await expect(dialog.getByRole("link", { name: lastNavItem.label })).toBeVisible();
        await expect(dialog.getByRole("link", { name: contactItem!.label })).toHaveAttribute("href", "#contact");
        const cvLink = dialog.getByRole("link", { name: profile.cv.label });
        await expect(cvLink).toHaveAttribute("href", profile.cv.fileUrl);
        await expect(cvLink).toHaveAttribute("download", profile.cv.fileName);

        await dialog.getByRole("button", { name: ui.a11y.closeMenu }).click();
        await expect(dialog).toBeHidden();
      } finally {
        await context.close();
      }
    });

    test("mobile menu stays reachable in landscape by scrolling", async ({ browser }) => {
      const viewport = { width: 896, height: 414 };
      const context = await browser.newContext({ viewport });
      const page = await context.newPage();
      try {
        await page.goto(path);
        await page.getByRole("button", { name: ui.a11y.openMenu }).click();

        const dialog = page.getByRole("dialog");
        await expect(dialog).toBeVisible();
        const contactLink = dialog.getByRole("link", { name: lastNavItem.label });
        const cvLink = dialog.getByRole("link", { name: profile.cv.label });
        const close = dialog.getByRole("button", { name: ui.a11y.closeMenu });

        // Real wheel input over the menu, not scrollIntoView: the menu itself must scroll.
        const box = (await dialog.boundingBox())!;
        await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
        for (const link of [contactLink, cvLink]) {
          await expect(async () => {
            await page.mouse.wheel(0, 200);
            const linkBox = (await link.boundingBox())!;
            expect(linkBox.y).toBeGreaterThanOrEqual(0);
            expect(linkBox.y + linkBox.height).toBeLessThanOrEqual(viewport.height);
          }).toPass({ timeout: 5_000 });
        }
        await expect(contactLink).toBeInViewport({ ratio: 1 });
        await expect(cvLink).toBeInViewport({ ratio: 1 });
        await expect(close).toBeInViewport({ ratio: 1 });

        await contactLink.click();
        await expect(dialog).toBeHidden();
        await expect(page).toHaveURL(/#contact$/);
        await expect(page.locator("#contact-heading")).toBeInViewport({ timeout: 10_000 });
      } finally {
        await context.close();
      }
    });

    test("mobile menu closes when resized to desktop viewport", async ({ browser }) => {
      const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
      const page = await context.newPage();
      try {
        await page.goto(path);

        await page.getByRole("button", { name: ui.a11y.openMenu }).click();

        const dialog = page.getByRole("dialog");
        await expect(dialog).toBeVisible();

        await page.setViewportSize({ width: 1024, height: 844 });

        await expect(dialog).toBeHidden();
      } finally {
        await context.close();
      }
    });
  });
}

test.describe("Locale routing", () => {
  const previousCvUrls = [
    ["/files/yuri-semenenko-senior-frontend-engineer-cv.pdf", "en"],
    ["/files/yuri-semenenko-lead-frontend-engineer-cv.pdf", "en"],
    ["/files/yuri-semenenko-lead-frontend-engineer-cv-ru.pdf", "ru"],
  ] as const;

  for (const [source, locale] of previousCvUrls) {
    test(`${source} redirects directly to the current ${locale} CV`, async ({ page }) => {
      const response = await page.request.get(source, { maxRedirects: 0 });
      expect(response.status()).toBe(308);
      expect(response.headers()["location"]).toBe(getContent(locale).profile.cv.fileUrl);
    });
  }

  test(`/${DEFAULT_LOCALE} permanently redirects to the unprefixed root`, async ({ page }) => {
    const response = await page.request.get(`/${DEFAULT_LOCALE}`, { maxRedirects: 0 });
    expect(response.status()).toBe(308);
    expect(response.headers()["location"]).toBe("/");
  });

  test("unknown locale prefix returns 404", async ({ page }) => {
    const response = await page.request.get("/xx", { maxRedirects: 0 });
    expect(response.status()).toBe(404);
  });
});

test.describe("View mode", () => {
  const path = localePath(DEFAULT_LOCALE);
  const { navigation, ui } = getContent(DEFAULT_LOCALE);

  test("desktop horizontal mode persists and remaps wheel scrolling", async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto(path);

    const primaryNav = page.getByRole("navigation", { name: ui.a11y.primaryNav });
    await expect(primaryNav.getByRole("link", { name: "Education" })).toHaveCount(0);

    await page.getByRole("button", { name: ui.viewMode.switchToHorizontal }).click();

    const main = page.getByRole("main");
    await expect(main).toHaveAttribute("data-view-mode-main", "horizontal");
    await expect.poll(() => page.evaluate(() => localStorage.getItem("view-mode"))).toBe("horizontal");
    await expect(primaryNav.getByRole("link", { name: "Certifications" })).toBeVisible();
    await expect(primaryNav.getByRole("link", { name: "Education" })).toBeVisible();
    await expect(page.getByRole("contentinfo")).toBeVisible();

    const layout = await page.evaluate(() => {
      const provider = document.querySelector("[data-view-mode]");
      const shell = provider?.firstElementChild;
      const mainElement = document.querySelector("main");
      const footer = Array.from(document.querySelectorAll("footer")).find((element) => !element.closest("main"));
      const viewportHeight = window.innerHeight;
      const panels = Array.from(document.querySelectorAll<HTMLElement>("[data-view-mode-panel]"));

      return {
        viewportHeight,
        providerHeight: provider?.getBoundingClientRect().height ?? 0,
        shellHeight: shell?.getBoundingClientRect().height ?? 0,
        mainHeight: mainElement?.getBoundingClientRect().height ?? 0,
        mainWidth: mainElement?.clientWidth ?? 0,
        mainBottom: mainElement?.getBoundingClientRect().bottom ?? 0,
        footerTop: footer?.getBoundingClientRect().top ?? 0,
        footerBottom: footer?.getBoundingClientRect().bottom ?? 0,
        panelWidths: panels.map((panel) => panel.clientWidth),
      };
    });

    expect(layout.providerHeight).toBeCloseTo(layout.viewportHeight, 0);
    expect(layout.shellHeight).toBeCloseTo(layout.viewportHeight, 0);
    expect(layout.mainHeight).toBeGreaterThan(0);
    expect(layout.panelWidths.every((width) => width === layout.mainWidth)).toBe(true);
    expect(layout.mainBottom).toBeLessThanOrEqual(layout.footerTop + 1);
    expect(layout.footerBottom).toBeLessThanOrEqual(layout.viewportHeight + 1);

    const initialScrollLeft = await main.evaluate((el) => el.scrollLeft);
    await main.hover();

    // A panel scrolls its own overflowing content vertically first; once that is
    // exhausted the wheel remaps to horizontal. Wheel until the horizontal
    // position advances so the assertion holds whether or not the focused panel
    // overflows vertically at this viewport.
    await expect
      .poll(async () => {
        await page.mouse.wheel(0, 700);
        return main.evaluate((el) => el.scrollLeft);
      })
      .toBeGreaterThan(initialScrollLeft);

    const educationLink = primaryNav.getByRole("link", { name: "Education" });
    await educationLink.click();

    await expect(page).toHaveURL(/#education$/);
    await expect
      .poll(() =>
        page.evaluate(() => {
          const mainElement = document.querySelector('main[data-view-mode-main="horizontal"]');
          const panel = document.getElementById("education")?.closest("[data-view-mode-panel]");

          if (!(mainElement instanceof HTMLElement) || !(panel instanceof HTMLElement)) {
            return Number.POSITIVE_INFINITY;
          }

          return Math.abs(mainElement.scrollLeft - panel.offsetLeft);
        }),
      )
      .toBeLessThan(4);
    await expect(educationLink).toHaveAttribute("aria-current", "page");

    // The logo returns to the hero panel (the first screen, which is not a nav item).
    await page.getByRole("link", { name: navigation.logo }).click();
    await expect(page).toHaveURL(/#hero$/);
    await expect.poll(() => main.evaluate((el) => el.scrollLeft)).toBeLessThan(4);
  });

  test("switches horizontal mode to the current vertical section", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path);

    // Skills has no primary nav item, so no link is active: the closest section decides.
    await scrollSectionIntoBand(page, "skills");
    await expect(
      page.getByRole("navigation", { name: ui.a11y.primaryNav }).locator('a[aria-current="page"]'),
    ).toHaveCount(0);

    await clickWithoutScrolling(page, ui.viewMode.switchToHorizontal);

    await expect(page.getByRole("main")).toHaveAttribute("data-view-mode-main", "horizontal");
    await expect.poll(() => distanceToPanel(page, "skills")).toBeLessThan(4);
  });

  test("switches vertical mode to the current horizontal section", async ({ page }) => {
    await page.goto(path);
    await page.getByRole("button", { name: ui.viewMode.switchToHorizontal }).click();

    const main = page.getByRole("main");
    await expect(main).toHaveAttribute("data-view-mode-main", "horizontal");

    await page.evaluate(() => {
      const mainElement = document.querySelector('main[data-view-mode-main="horizontal"]');
      const panel = document.getElementById("testimonials")?.closest("[data-view-mode-panel]");

      if (mainElement instanceof HTMLElement && panel instanceof HTMLElement) {
        mainElement.scrollLeft = panel.offsetLeft;
        mainElement.dispatchEvent(new Event("scroll"));
      }

      window.history.replaceState(null, "", window.location.pathname);
    });

    const primaryNav = page.getByRole("navigation", { name: ui.a11y.primaryNav });
    await expect(primaryNav.getByRole("link", { name: "Testimonials" })).toHaveAttribute("aria-current", "page");

    await page.getByRole("button", { name: ui.viewMode.switchToVertical }).click();

    await expect(main).toHaveAttribute("data-view-mode-main", "vertical");
    await expect(page.locator("#testimonials-heading")).toBeInViewport();
  });

  test("mobile keeps vertical layout even with a horizontal preference", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    try {
      await page.addInitScript(() => localStorage.setItem("view-mode", "horizontal"));
      await page.goto(path);

      await expect(page.getByRole("main")).toHaveAttribute("data-view-mode-main", "vertical");
      await expect(page.getByRole("button", { name: ui.viewMode.switchToHorizontal })).toBeHidden();
    } finally {
      await context.close();
    }
  });
});
