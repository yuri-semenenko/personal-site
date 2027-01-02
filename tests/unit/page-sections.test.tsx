import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import Home from "@/app/[locale]/page";
import { getContent } from "@/content";
import { ACTIVE_LOCALES } from "@/lib/locales";

vi.mock("next-themes", () => ({
  useTheme: () => ({ resolvedTheme: "dark", setTheme: vi.fn() }),
}));

describe.each(ACTIVE_LOCALES)("Page sections (%s)", (locale) => {
  it("every horizontal navigation section exists on the page, in page order", async () => {
    const html = renderToStaticMarkup(await Home({ params: Promise.resolve({ locale }) }));
    const { horizontalItems = [] } = getContent(locale).navigation;

    const positions = horizontalItems.map((item) => html.indexOf(`id="${item.sectionId}"`));

    expect(positions.map((position, index) => [horizontalItems[index]!.sectionId, position >= 0])).toEqual(
      horizontalItems.map((item) => [item.sectionId, true]),
    );
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
  });
});
