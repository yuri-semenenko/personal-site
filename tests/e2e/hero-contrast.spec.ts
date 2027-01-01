import { test, expect, type Page } from "@playwright/test";
import { ACTIVE_LOCALES, localePath } from "../../src/lib/locales";

// axe cannot judge text that sits on the hero's blurred gradient blobs (it reports
// "incomplete", not a violation), and that is exactly where secondary text was
// failing in the dark theme. So measure the real pixels: hide every glyph, sample
// the background behind each text rectangle, and compare it with the text colour.

type TextBox = {
  text: string;
  color: string;
  size: number;
  weight: number;
  x: number;
  y: number;
  w: number;
  h: number;
};
type Result = { text: string; ratio: number; large: boolean };

const AA_NORMAL = 4.5;
const AA_LARGE = 3;

function collectHeroText(page: Page) {
  return page.locator("#hero").evaluate((hero): TextBox[] => {
    const origin = hero.getBoundingClientRect();
    const boxes: TextBox[] = [];
    const walker = document.createTreeWalker(hero, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const element = node.parentElement;
      const text = node.textContent?.replace(/\s+/g, " ").trim();
      if (!element || !text || element.closest('[aria-hidden="true"]')) continue;
      const style = getComputedStyle(element);
      const range = document.createRange();
      range.selectNodeContents(node);
      for (const rect of range.getClientRects()) {
        if (rect.width < 2 || rect.height < 2) continue;
        boxes.push({
          text,
          color: style.color,
          size: parseFloat(style.fontSize),
          weight: parseInt(style.fontWeight, 10),
          x: rect.left - origin.left,
          y: rect.top - origin.top,
          w: rect.width,
          h: rect.height,
        });
      }
    }
    return boxes;
  });
}

/** Worst-case contrast of each text box against the sampled background pixels. */
function measure(page: Page, png: Buffer, boxes: TextBox[]) {
  return page.evaluate(
    async ({ base64, boxes }): Promise<Result[]> => {
      const image = new Image();
      image.src = `data:image/png;base64,${base64}`;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = image.width;
      canvas.height = image.height;
      const context = canvas.getContext("2d", { willReadFrequently: true })!;
      context.drawImage(image, 0, 0);

      const toLinear = (channel: number) => {
        const v = channel / 255;
        return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
      };
      const luminance = ([r, g, b]: number[]) => 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
      const contrast = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      // The browser resolves any CSS colour (lab, oklch, color-mix) to RGBA for us.
      const resolve = (color: string) => {
        const swatch = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
        swatch.fillStyle = color;
        swatch.fillRect(0, 0, 1, 1);
        const [r, g, b, a] = swatch.getImageData(0, 0, 1, 1).data;
        return { rgb: [r, g, b], alpha: a / 255 };
      };

      return boxes.map((box) => {
        const x = Math.max(0, Math.floor(box.x));
        const y = Math.max(0, Math.floor(box.y));
        const width = Math.min(canvas.width - x, Math.ceil(box.w));
        const height = Math.min(canvas.height - y, Math.ceil(box.h));
        const { rgb, alpha } = resolve(box.color);
        const pixels = context.getImageData(x, y, width, height).data;
        let worst = Infinity;
        for (let i = 0; i < pixels.length; i += 4) {
          const background = [pixels[i], pixels[i + 1], pixels[i + 2]];
          const blended = rgb.map((c, k) => c * alpha + background[k] * (1 - alpha));
          worst = Math.min(worst, contrast(luminance(blended), luminance(background)));
        }
        const large = box.size >= 24 || (box.size >= 18.66 && box.weight >= 700);
        return { text: box.text, ratio: worst, large };
      });
    },
    { base64: png.toString("base64"), boxes },
  );
}

for (const locale of ACTIVE_LOCALES) {
  const path = localePath(locale);

  test.describe(`Hero text contrast on the real background (${locale})`, () => {
    for (const viewport of [
      { name: "desktop", width: 1440, height: 900 },
      { name: "mobile", width: 390, height: 844 },
    ]) {
      for (const theme of ["light", "dark"] as const) {
        test(`${viewport.name}, ${theme} theme`, async ({ browser }) => {
          const context = await browser.newContext({
            viewport: { width: viewport.width, height: viewport.height },
            reducedMotion: "reduce",
          });
          await context.addInitScript((t) => localStorage.setItem("theme", t), theme);
          const page = await context.newPage();
          const analysis = await context.newPage();
          try {
            await page.goto(path);
            await expect(page.locator("html")).toHaveClass(theme === "dark" ? /dark/ : /^(?!.*dark)/);

            const boxes = await collectHeroText(page);
            expect(boxes.length).toBeGreaterThan(5);

            await page.addStyleTag({
              content: "#hero * { color: transparent !important; -webkit-text-fill-color: transparent !important; }",
            });
            const png = await page.locator("#hero").screenshot();
            const results = await measure(analysis, png, boxes);

            const failures = results
              .filter((result) => result.ratio < (result.large ? AA_LARGE : AA_NORMAL))
              .map((result) => `${result.ratio.toFixed(2)}:1 "${result.text}"`);
            expect(failures).toEqual([]);
          } finally {
            await context.close();
          }
        });
      }
    }
  });
}
