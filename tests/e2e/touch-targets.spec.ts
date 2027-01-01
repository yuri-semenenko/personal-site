import { test, expect, type Page } from "@playwright/test";
import { ACTIVE_LOCALES, localePath } from "../../src/lib/locales";
import { getContent } from "../../src/content";

const MIN_TOUCH_TARGET = 44;
// Tailwind `sm`: the header CV link shows from here up.
const CV_LINK_MIN_VIEWPORT = 640;

for (const locale of ACTIVE_LOCALES) {
  const path = localePath(locale);
  const { navigation, ui } = getContent(locale);
  const downloadAction = navigation.actions[0];

  test.describe(`Touch targets (${locale})`, () => {
    for (const width of [360, 390, 640, 768]) {
      test(`${width}px: controls are at least ${MIN_TOUCH_TARGET}px and the header fits`, async ({ browser }) => {
        const context = await browser.newContext({ viewport: { width, height: 800 }, reducedMotion: "reduce" });
        const page = await context.newPage();
        try {
          await page.goto(path);

          const sizeOf = async (locator: ReturnType<Page["locator"]>) => {
            const box = await locator.boundingBox();
            expect(box).not.toBeNull();
            return { width: box!.width, height: box!.height, right: box!.x + box!.width };
          };
          const expectTarget = async (label: string, locator: ReturnType<Page["locator"]>) => {
            const size = await sizeOf(locator);
            expect(size.width, `${label} width`).toBeGreaterThanOrEqual(MIN_TOUCH_TARGET);
            expect(size.height, `${label} height`).toBeGreaterThanOrEqual(MIN_TOUCH_TARGET);
            return size;
          };

          const header = page.getByRole("banner");
          const cvLink = header.getByRole("link", { name: downloadAction.ariaLabel, exact: true });
          const showsCvLink = width >= CV_LINK_MIN_VIEWPORT;
          if (showsCvLink) await expect(cvLink).toBeVisible();
          else await expect(cvLink).toBeHidden();

          const headerControls = [
            await expectTarget("logo", header.getByRole("link", { name: navigation.logo, exact: true })),
            ...(showsCvLink ? [await expectTarget("header CV link", cvLink)] : []),
            ...(await Promise.all(
              ACTIVE_LOCALES.map((target) =>
                expectTarget(
                  `locale ${target}`,
                  header.getByRole("link", { name: ui.localeSwitcher.names[target], exact: true }),
                ),
              ),
            )),
            await expectTarget("theme toggle", header.getByRole("button", { name: /theme|тем/i })),
            await expectTarget("menu trigger", header.getByRole("button", { name: ui.a11y.openMenu })),
          ];

          // Nothing in the header pokes past the viewport, and the page does not scroll sideways.
          for (const control of headerControls) expect(control.right).toBeLessThanOrEqual(width);
          const overflow = await page.evaluate(() => ({
            page: document.documentElement.scrollWidth - document.documentElement.clientWidth,
            header: document.querySelector("header")!.scrollWidth - document.querySelector("header")!.clientWidth,
          }));
          expect(overflow).toEqual({ page: 0, header: 0 });

          const footerIcons = page.getByRole("contentinfo").getByRole("link");
          const iconCount = await footerIcons.count();
          expect(iconCount).toBeGreaterThan(0);
          for (let i = 0; i < iconCount; i++) await expectTarget(`footer icon ${i}`, footerIcons.nth(i));

          await header.getByRole("button", { name: ui.a11y.openMenu }).click();
          const dialog = page.getByRole("dialog");
          await expect(dialog).toBeVisible();
          const menuItems = dialog.getByRole("link");
          const menuCount = await menuItems.count();
          expect(menuCount).toBeGreaterThanOrEqual(navigation.items.length);
          for (let i = 0; i < menuCount; i++) await expectTarget(`menu link ${i}`, menuItems.nth(i));
          const close = dialog.locator('[data-slot="sheet-close"]').filter({ has: page.locator("svg") });
          await expectTarget("menu close", close.last());
        } finally {
          await context.close();
        }
      });
    }

    test("desktop: the compact header sizing is unchanged", async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(path);

      const header = page.getByRole("banner");
      const toggle = await header.getByRole("button", { name: /theme|тем/i }).boundingBox();
      const locales = await header
        .getByRole("navigation", { name: ui.localeSwitcher.ariaLabel })
        .getByRole("link")
        .all();
      const firstLocale = await locales[0].boundingBox();
      const headerBox = await header.boundingBox();

      expect(toggle!.width).toBeLessThanOrEqual(40);
      expect(toggle!.height).toBeLessThanOrEqual(40);
      expect(firstLocale!.height).toBeLessThanOrEqual(32);
      expect(headerBox!.height).toBeLessThanOrEqual(120);
    });
  });
}
