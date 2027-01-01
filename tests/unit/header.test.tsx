import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Header } from "@/components/header";
import { ViewModeProvider } from "@/components/view-mode";
import { enContent } from "@/content/en";

vi.mock("next-themes", () => ({
  useTheme: () => ({
    resolvedTheme: "dark",
    setTheme: vi.fn(),
  }),
}));

class FakeIntersectionObserver {
  observe() {}
  disconnect() {}
  unobserve() {}
  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }
}

// Records what the header observes and lets a test report a section as in view.
class RecordingIntersectionObserver {
  static instances: RecordingIntersectionObserver[] = [];
  readonly targets: Element[] = [];

  constructor(private readonly callback: IntersectionObserverCallback) {
    RecordingIntersectionObserver.instances.push(this);
  }
  observe(target: Element) {
    this.targets.push(target);
  }
  disconnect() {}
  unobserve() {}
  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }
  private current: Element | undefined;
  // Like the browser: the section that was in the band leaves as the next one enters.
  reportInView(target: Element) {
    const entries = [
      ...(this.current ? [{ target: this.current, isIntersecting: false, intersectionRatio: 0 }] : []),
      { target, isIntersecting: true, intersectionRatio: 1 },
    ] as IntersectionObserverEntry[];
    this.current = target;
    this.callback(entries, this as unknown as IntersectionObserver);
  }
}

function renderHeaderWithSections() {
  render(
    <ViewModeProvider>
      <Header
        navigation={enContent.navigation}
        a11y={enContent.ui.a11y}
        locale="en"
        localeSwitcher={enContent.ui.localeSwitcher}
        viewMode={enContent.ui.viewMode}
      />
      <main>
        {enContent.navigation.horizontalItems!.map((item) => (
          <section key={item.sectionId} id={item.sectionId} />
        ))}
      </main>
    </ViewModeProvider>,
  );
}

function renderHeader() {
  render(
    <ViewModeProvider>
      <Header
        navigation={enContent.navigation}
        a11y={enContent.ui.a11y}
        locale="en"
        localeSwitcher={enContent.ui.localeSwitcher}
        viewMode={enContent.ui.viewMode}
      />
    </ViewModeProvider>,
  );
}

function renderHeaderWithHorizontalMain() {
  render(
    <ViewModeProvider>
      <Header
        navigation={enContent.navigation}
        a11y={enContent.ui.a11y}
        locale="en"
        localeSwitcher={enContent.ui.localeSwitcher}
        viewMode={enContent.ui.viewMode}
      />
      <main data-view-mode-main="horizontal">
        {["hero", "about", "experience"].map((id) => (
          <div key={id} data-view-mode-panel>
            <section id={id} />
          </div>
        ))}
      </main>
    </ViewModeProvider>,
  );
}

describe("Header", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: true,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("places desktop section navigation in its own row below the top controls", () => {
    renderHeader();

    const primaryNav = screen.getByRole("navigation", { name: enContent.ui.a11y.primaryNav });
    const navigationRow = primaryNav.closest("[data-slot='header-navigation-row']");
    const topRow = screen.getByRole("banner").querySelector("[data-slot='header-top-row']");

    expect(topRow).not.toBeNull();
    expect(navigationRow).not.toBeNull();
    expect(topRow!.compareDocumentPosition(navigationRow!)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(topRow!.contains(screen.getByRole("link", { name: enContent.navigation.actions[0]!.ariaLabel }))).toBe(true);
    expect(topRow!.contains(screen.getByRole("button", { name: enContent.ui.a11y.openMenu }))).toBe(true);
  });

  it("uses one shared primary nav indicator that moves to the hovered item", () => {
    renderHeader();

    const primaryNav = screen.getByRole("navigation", { name: enContent.ui.a11y.primaryNav });
    const aboutLink = screen.getByRole("link", { name: "About" });
    const experienceLink = screen.getByRole("link", { name: "Experience" });

    expect(primaryNav.querySelectorAll("[data-slot='primary-nav-indicator']")).toHaveLength(1);
    expect(aboutLink.querySelector("[data-slot='primary-nav-indicator']")).not.toBeNull();

    fireEvent.pointerEnter(experienceLink);

    expect(primaryNav.querySelectorAll("[data-slot='primary-nav-indicator']")).toHaveLength(1);
    expect(experienceLink.querySelector("[data-slot='primary-nav-indicator']")).not.toBeNull();
    expect(aboutLink.className).toContain("text-primary");

    fireEvent.pointerLeave(primaryNav);

    expect(aboutLink.querySelector("[data-slot='primary-nav-indicator']")).not.toBeNull();
  });

  it("lists the primary items in vertical mode and every section in page order in horizontal mode", () => {
    const labelsOf = () =>
      within(screen.getByRole("navigation", { name: enContent.ui.a11y.primaryNav }))
        .getAllByRole("link")
        .map((link) => link.textContent);

    renderHeader();
    expect(labelsOf()).toEqual(enContent.navigation.items.map((item) => item.label));
    cleanup();

    localStorage.setItem("view-mode", "horizontal");
    renderHeader();
    expect(labelsOf()).toEqual(enContent.navigation.horizontalItems!.map((item) => item.label));
  });

  it("observes every section in vertical mode and highlights a link only when that section has one", () => {
    RecordingIntersectionObserver.instances = [];
    vi.stubGlobal("IntersectionObserver", RecordingIntersectionObserver);
    renderHeaderWithSections();

    const observer = RecordingIntersectionObserver.instances.at(-1)!;
    expect(observer.targets.map((target) => target.id)).toEqual(
      enContent.navigation.horizontalItems!.map((item) => item.sectionId),
    );

    const primaryNav = screen.getByRole("navigation", { name: enContent.ui.a11y.primaryNav });
    const currentLinks = () => within(primaryNav).queryAllByRole("link", { current: "page" });
    const inView = (id: string) => act(() => observer.reportInView(document.getElementById(id)!));

    inView("teaching");
    expect(currentLinks().map((link) => link.textContent)).toEqual(["Teaching"]);

    inView("skills");
    expect(currentLinks()).toEqual([]);
    expect(primaryNav.querySelectorAll("[data-slot='primary-nav-indicator']")).toHaveLength(0);

    inView("contact");
    expect(currentLinks().map((link) => link.textContent)).toEqual(["Contact"]);
  });

  it("does not mark About active when the horizontal hero panel is visible", () => {
    localStorage.setItem("view-mode", "horizontal");
    renderHeaderWithHorizontalMain();

    expect(screen.getByRole("link", { name: "About" }).getAttribute("aria-current")).toBeNull();
  });
});
