import { test, expect, type Page } from "@playwright/test";
import { ACTIVE_LOCALES, localePath } from "../../src/lib/locales";
import { getContent } from "../../src/content";

type FocusStop = { name: string; tag: string; outlineStyle: string; outlineWidth: number; boxShadow: string };

const MAX_TAB_STOPS = 120;

/** Describes whatever currently has keyboard focus, or null when focus is on the page itself. */
function readFocus(page: Page) {
  return page.evaluate((): FocusStop | null => {
    const el = document.activeElement;
    if (!el || el === document.body || el === document.documentElement) return null;
    const style = getComputedStyle(el);
    return {
      // innerText skips display:none content, so CSS-toggled labels (theme toggle) read as their visible name.
      name: (el.getAttribute("aria-label") ?? (el as HTMLElement).innerText ?? "")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 60),
      tag: el.tagName.toLowerCase(),
      outlineStyle: style.outlineStyle,
      outlineWidth: parseFloat(style.outlineWidth),
      boxShadow: style.boxShadow,
    };
  });
}

/** Tabs through the document until focus leaves it (or wraps), collecting every stop. */
async function tabThrough(page: Page) {
  const stops: FocusStop[] = [];
  for (let i = 0; i < MAX_TAB_STOPS; i++) {
    await page.keyboard.press("Tab");
    const stop = await readFocus(page);
    if (!stop) break;
    if (stops.length > 0 && stop.name === stops[0].name && stop.tag === stops[0].tag) break;
    stops.push(stop);
  }
  return stops;
}

/** A visible indicator: a real outline (2px+) or a box-shadow ring. */
function hasFocusIndicator(stop: FocusStop) {
  const outline = stop.outlineStyle !== "none" && stop.outlineWidth >= 2;
  return outline || stop.boxShadow !== "none";
}

function missingIndicators(stops: FocusStop[]) {
  return stops.filter((stop) => !hasFocusIndicator(stop)).map((stop) => `${stop.tag} "${stop.name}"`);
}

for (const locale of ACTIVE_LOCALES) {
  const path = localePath(locale);
  const { navigation, profile, ui, contacts } = getContent(locale);

  test.describe(`Keyboard focus (${locale})`, () => {
    for (const theme of ["light", "dark"] as const) {
      test(`desktop: every tab stop shows a focus indicator (${theme})`, async ({ page }) => {
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.addInitScript((t) => localStorage.setItem("theme", t), theme);
        await page.goto(path);

        const stops = await tabThrough(page);
        // innerText applies text-transform, so compare case-insensitively.
        const names = stops.map((stop) => stop.name.toLowerCase());
        const expectReached = (label: string) => expect(names, label).toContain(label.toLowerCase());

        // Every kind of control the page offers was actually reached.
        expectReached(navigation.logo);
        expectReached(profile.cv.ariaLabel);
        expectReached(ui.viewMode.switchToHorizontal);
        expectReached(theme === "dark" ? ui.a11y.switchToLightTheme : ui.a11y.switchToDarkTheme);
        for (const item of navigation.items) expectReached(item.label);
        expectReached(profile.cta.contact);
        expect(stops.some((stop) => stop.tag === "summary")).toBe(true);
        for (const contact of contacts.items.filter((item) => item.visible && item.href && item.ariaLabel)) {
          expectReached(contact.ariaLabel);
        }

        expect(missingIndicators(stops)).toEqual([]);
      });
    }

    test("mobile: header, menu trigger and open menu show a focus indicator", async ({ browser }) => {
      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
      const page = await context.newPage();
      try {
        await page.goto(path);

        // Header controls up to and including the menu trigger.
        const headerStops: FocusStop[] = [];
        for (let i = 0; i < 8; i++) {
          await page.keyboard.press("Tab");
          const stop = await readFocus(page);
          if (!stop) break;
          headerStops.push(stop);
          if (stop.name === ui.a11y.openMenu) break;
        }
        expect(headerStops.map((stop) => stop.name)).toContain(ui.a11y.openMenu);
        expect(missingIndicators(headerStops)).toEqual([]);

        await page.keyboard.press("Enter");
        const dialog = page.getByRole("dialog");
        await expect(dialog).toBeVisible();

        const menuStops: FocusStop[] = [];
        for (let i = 0; i < navigation.items.length + 4; i++) {
          const stop = await readFocus(page);
          if (stop) menuStops.push(stop);
          await page.keyboard.press("Tab");
        }
        const menuNames = menuStops.map((stop) => stop.name);
        for (const item of navigation.items) expect(menuNames, item.label).toContain(item.label);
        expect(menuNames).toContain(profile.cv.ariaLabel);
        expect(missingIndicators(menuStops)).toEqual([]);
      } finally {
        await context.close();
      }
    });
  });
}
