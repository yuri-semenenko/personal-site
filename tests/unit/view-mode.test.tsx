import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useViewMode, ViewModeMain, ViewModeProvider, ViewModeToggle, type ViewModeCopy } from "@/components/view-mode";

const copy: ViewModeCopy = {
  label: "View mode",
  vertical: "Vertical",
  horizontal: "Horizontal",
  switchToVertical: "Switch to vertical view",
  switchToHorizontal: "Switch to horizontal view",
};

function stubMatchMedia(matches: boolean | ((query: string) => boolean)) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: typeof matches === "function" ? matches(query) : matches,
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
}

function Probe() {
  const { effectiveMode, preference } = useViewMode();
  return (
    <output>
      {preference}:{effectiveMode}
    </output>
  );
}

function renderViewMode() {
  render(
    <ViewModeProvider>
      <Probe />
      <ViewModeToggle copy={copy} />
    </ViewModeProvider>,
  );
}

function renderMain() {
  render(
    <ViewModeProvider>
      <ViewModeMain>
        <section>Hero</section>
        <section>About</section>
      </ViewModeMain>
    </ViewModeProvider>,
  );
}

describe("view mode", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("defaults to vertical mode on desktop", async () => {
    stubMatchMedia(true);
    renderViewMode();

    await waitFor(() => expect(screen.queryByText("vertical:vertical")).not.toBeNull());
  });

  it("persists horizontal preference on desktop", async () => {
    stubMatchMedia(true);
    renderViewMode();

    fireEvent.click(screen.getByRole("button", { name: copy.switchToHorizontal }));

    await waitFor(() => expect(screen.queryByText("horizontal:horizontal")).not.toBeNull());
    expect(localStorage.getItem("view-mode")).toBe("horizontal");
  });

  it("keeps the effective mode vertical below the desktop breakpoint", async () => {
    stubMatchMedia(false);
    localStorage.setItem("view-mode", "horizontal");

    renderViewMode();

    await waitFor(() => expect(screen.queryByText("horizontal:vertical")).not.toBeNull());
  });

  it("wraps main children as horizontal panels only when the effective mode is horizontal", async () => {
    stubMatchMedia(true);
    localStorage.setItem("view-mode", "horizontal");

    renderMain();

    const main = screen.getByRole("main");
    await waitFor(() => expect(main.getAttribute("data-view-mode-main")).toBe("horizontal"));
    expect(main.querySelectorAll("[data-view-mode-panel]")).toHaveLength(2);
  });

  it("keeps the main in vertical mode on mobile even with horizontal preference", async () => {
    stubMatchMedia(false);
    localStorage.setItem("view-mode", "horizontal");

    renderMain();

    const main = screen.getByRole("main");
    await waitFor(() => expect(main.getAttribute("data-view-mode-main")).toBe("vertical"));
  });

  it("maps vertical wheel movement to horizontal scroll in horizontal mode", async () => {
    stubMatchMedia(true);
    localStorage.setItem("view-mode", "horizontal");

    renderMain();

    const main = screen.getByRole("main");
    await waitFor(() => expect(main.getAttribute("data-view-mode-main")).toBe("horizontal"));

    Object.defineProperty(main, "clientWidth", { configurable: true, value: 1000 });
    Object.defineProperty(main, "scrollWidth", { configurable: true, value: 2000 });

    const panel = main.querySelector("[data-view-mode-panel]");
    expect(panel).not.toBeNull();

    fireEvent.wheel(panel!, { deltaY: 120 });

    expect(main.scrollLeft).toBe(120);
  });
});

describe("view mode hash navigation", () => {
  const scrolls: { element: Element; options: ScrollToOptions }[] = [];

  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem("view-mode", "horizontal");
    scrolls.length = 0;
    vi.spyOn(HTMLElement.prototype, "scrollTo").mockImplementation(function (this: HTMLElement, options) {
      scrolls.push({ element: this, options: options as ScrollToOptions });
    });
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    window.history.replaceState(null, "", "#");
  });

  // Desktop, with or without a reduced-motion preference.
  function stubDesktop({ reducedMotion }: { reducedMotion: boolean }) {
    stubMatchMedia((query) => query.includes("min-width") || (reducedMotion && query.includes("reduce")));
  }

  // Cases panel shaped like <Section aliasId>: alias, heading block, then content.
  function renderCases() {
    render(
      <ViewModeProvider>
        <ViewModeMain>
          <section id="hero">
            <h1>Hero</h1>
          </section>
          <section>
            <div id="cases" data-print-section>
              <span id="leadership" />
              <div>
                <h2>Cases</h2>
              </div>
              <article id="case-a">A</article>
            </div>
          </section>
        </ViewModeMain>
      </ViewModeProvider>,
    );
    const main = screen.getByRole("main");
    const panel = document.getElementById("cases")!.closest<HTMLElement>("[data-view-mode-panel]")!;
    vi.spyOn(panel, "getBoundingClientRect").mockReturnValue({ top: 100, left: 1440 } as DOMRect);
    vi.spyOn(document.getElementById("case-a")!, "getBoundingClientRect").mockReturnValue({ top: 1000 } as DOMRect);
    return { main, panel };
  }

  function navigateTo(hash: string) {
    window.history.replaceState(null, "", hash);
    window.dispatchEvent(new Event("hashchange"));
  }

  it("scrolls the panel of a nested anchor to it, and main to the panel, smoothly", async () => {
    stubDesktop({ reducedMotion: false });
    const { main, panel } = renderCases();
    await waitFor(() => expect(main.getAttribute("data-view-mode-main")).toBe("horizontal"));

    navigateTo("#case-a");

    expect(scrolls).toContainEqual({ element: main, options: { left: 1440, behavior: "smooth" } });
    expect(scrolls).toContainEqual({ element: panel, options: { top: 900, behavior: "smooth" } });
  });

  it("jumps instead of animating when the visitor prefers reduced motion", async () => {
    stubDesktop({ reducedMotion: true });
    const { main, panel } = renderCases();
    await waitFor(() => expect(main.getAttribute("data-view-mode-main")).toBe("horizontal"));

    navigateTo("#case-a");

    expect(scrolls.filter(({ element }) => element === main)).toEqual([]);
    expect(main.scrollLeft).toBe(1440);
    expect(scrolls).toEqual([{ element: panel, options: { top: 900, behavior: "instant" } }]);
  });

  it.each(["cases", "leadership"])(
    "starts the panel at the top for #%s, the section and its legacy alias",
    async (id) => {
      stubDesktop({ reducedMotion: false });
      const { main, panel } = renderCases();
      await waitFor(() => expect(main.getAttribute("data-view-mode-main")).toBe("horizontal"));

      navigateTo(`#${id}`);

      expect(scrolls).toContainEqual({ element: panel, options: { top: 0, behavior: "smooth" } });
    },
  );
});
