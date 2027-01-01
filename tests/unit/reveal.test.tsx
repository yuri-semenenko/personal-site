import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { act, cleanup, render } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { Reveal, StaggeredItem, StaggeredList } from "@/components/reveal";

type Callback = (entries: IntersectionObserverEntry[]) => void;

// useReveal shares one module-level observer, so keep the first instance for the
// whole file and only reset what it observes between tests.
class FakeIntersectionObserver {
  static current: FakeIntersectionObserver | undefined;
  observed = new Set<Element>();
  rootMargin: string;

  constructor(
    private callback: Callback,
    init?: IntersectionObserverInit,
  ) {
    this.rootMargin = init?.rootMargin ?? "";
    FakeIntersectionObserver.current = this;
  }
  observe(el: Element) {
    this.observed.add(el);
  }
  unobserve(el: Element) {
    this.observed.delete(el);
  }
  disconnect() {
    this.observed.clear();
  }
  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }
  intersect(...targets: Element[]) {
    this.callback(targets.map((target) => ({ isIntersecting: true, target }) as unknown as IntersectionObserverEntry));
  }
}

function observer() {
  const current = FakeIntersectionObserver.current;
  if (!current) throw new Error("IntersectionObserver was never created");
  return current;
}

const VIEWPORT_HEIGHT = 800;

function mockReducedMotion(reduced: boolean) {
  vi.spyOn(window, "matchMedia").mockImplementation(
    (query) => ({ matches: reduced && query.includes("reduce"), media: query }) as MediaQueryList,
  );
}

// happy-dom has no layout: position elements through a data-top attribute.
function mockLayout() {
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
    return { top: Number(this.dataset.top ?? 0) } as DOMRect;
  });
}

beforeEach(() => {
  vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);
  vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
    cb(0);
    return 1;
  });
  vi.stubGlobal("cancelAnimationFrame", () => {});
  Object.defineProperty(window, "innerHeight", { configurable: true, value: VIEWPORT_HEIGHT });
  window.history.replaceState(null, "", "/");
  mockReducedMotion(false);
  mockLayout();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
});

describe("server markup", () => {
  it("never renders a hidden state", () => {
    const html = renderToString(
      <>
        <Reveal delay={0.08} className="grid">
          <h2>Heading</h2>
        </Reveal>
        <StaggeredList as="ul" className="grid">
          <StaggeredItem as="li">One</StaggeredItem>
          <StaggeredItem as="li">Two</StaggeredItem>
        </StaggeredList>
      </>,
    );

    expect(html).not.toMatch(/style=/);
    expect(html).not.toMatch(/opacity/);
    expect(html).not.toMatch(/transform|translate/);
    expect(html).not.toMatch(/data-reveal/);
    expect(html).toContain('<ul class="grid"><li>One</li><li>Two</li></ul>');
  });
});

describe("Reveal", () => {
  it("hides an element entirely below the viewport, then reveals it once on intersect", () => {
    const { getByTestId } = render(
      <Reveal data-testid="below" data-top={VIEWPORT_HEIGHT + 400} delay={0.08}>
        below
      </Reveal>,
    );
    const el = getByTestId("below");

    expect(el.dataset.reveal).toBe("hidden");
    expect(observer().observed.has(el)).toBe(true);
    // An inset rootMargin would strand content that sits in the bottom band at the end of the page.
    expect(observer().rootMargin).toBe("");

    act(() => observer().intersect(el));

    expect(el.dataset.reveal).toBe("shown");
    expect(el.style.animationDelay).toBe("80ms");
    expect(observer().observed.has(el)).toBe(false);
  });

  it.each([
    ["above the viewport", -500],
    ["at the top of the viewport", 0],
    ["partly inside the viewport", VIEWPORT_HEIGHT - 1],
  ])("never hides an element %s", (_label, top) => {
    const { getByTestId } = render(
      <Reveal data-testid="visible" data-top={top}>
        visible
      </Reveal>,
    );
    const el = getByTestId("visible");

    expect(el.dataset.reveal).toBeUndefined();
    expect(observer().observed.has(el)).toBe(false);
  });

  it("never hides anything for users who prefer reduced motion", () => {
    mockReducedMotion(true);
    const { getByTestId } = render(
      <Reveal data-testid="below" data-top={VIEWPORT_HEIGHT + 400}>
        below
      </Reveal>,
    );

    expect(getByTestId("below").dataset.reveal).toBeUndefined();
  });

  it("keeps content visible up to where a pending #hash jump will land", () => {
    document.body.innerHTML = '<div id="skills" data-top="5000"></div>';
    window.history.replaceState(null, "", "/#skills");

    const { getByTestId } = render(
      <>
        <Reveal data-testid="in-target-viewport" data-top={5000 + VIEWPORT_HEIGHT - 1}>
          a
        </Reveal>
        <Reveal data-testid="past-target-viewport" data-top={5000 + VIEWPORT_HEIGHT + 1}>
          b
        </Reveal>
      </>,
    );

    expect(getByTestId("in-target-viewport").dataset.reveal).toBeUndefined();
    expect(getByTestId("past-target-viewport").dataset.reveal).toBe("hidden");
  });

  it("treats a malformed #hash as no anchor target instead of throwing", () => {
    window.history.replaceState(null, "", "/#100%");
    expect(() => decodeURIComponent(window.location.hash.slice(1))).toThrow(URIError);

    const { getByTestId } = render(
      <Reveal data-testid="below" data-top={VIEWPORT_HEIGHT + 400}>
        below
      </Reveal>,
    );

    expect(getByTestId("below").dataset.reveal).toBe("hidden");
  });

  it("does not leave content hidden when unmounted", () => {
    const { getByTestId, unmount } = render(
      <Reveal data-testid="below" data-top={VIEWPORT_HEIGHT + 400}>
        below
      </Reveal>,
    );
    const el = getByTestId("below");
    expect(el.dataset.reveal).toBe("hidden");

    unmount();

    expect(el.dataset.reveal).toBeUndefined();
    expect(observer().observed.has(el)).toBe(false);
  });
});

describe("StaggeredItem", () => {
  it("staggers items that reveal in the same batch, in document order", () => {
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({ top: VIEWPORT_HEIGHT + 100 } as DOMRect);

    const { getAllByRole } = render(
      <StaggeredList as="ul" stagger={0.1}>
        {[0, 1, 2].map((i) => (
          <StaggeredItem as="li" key={i}>
            item {i}
          </StaggeredItem>
        ))}
      </StaggeredList>,
    );
    const items = getAllByRole("listitem");
    expect(items.map((item) => item.dataset.reveal)).toEqual(["hidden", "hidden", "hidden"]);

    // The observer may report entries in any order; the stagger follows the DOM.
    act(() => observer().intersect(items[2], items[0], items[1]));

    expect(items.map((item) => item.dataset.reveal)).toEqual(["shown", "shown", "shown"]);
    expect(items.map((item) => item.style.animationDelay)).toEqual(["0ms", "100ms", "200ms"]);
  });

  it("does not stagger items revealed in separate batches", () => {
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({ top: VIEWPORT_HEIGHT + 100 } as DOMRect);

    const { getAllByRole } = render(
      <StaggeredList as="ul" stagger={0.1}>
        {[0, 1].map((i) => (
          <StaggeredItem as="li" key={i}>
            item {i}
          </StaggeredItem>
        ))}
      </StaggeredList>,
    );
    const items = getAllByRole("listitem");

    act(() => observer().intersect(items[0]));
    act(() => observer().intersect(items[1]));

    expect(items.map((item) => item.style.animationDelay)).toEqual(["0ms", "0ms"]);
  });
});
