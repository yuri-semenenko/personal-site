import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, cleanup } from "@testing-library/react";
import { PrintHandler } from "@/components/print-handler";
import { Section } from "@/components/section";

function fireWindowEvent(name: "beforeprint" | "afterprint") {
  window.dispatchEvent(new Event(name));
}

beforeEach(() => {
  document.body.innerHTML = "";
  delete document.documentElement.dataset.printing;
  // happy-dom does not implement document.getAnimations() — stub it.
  Object.defineProperty(document, "getAnimations", {
    configurable: true,
    value: vi.fn(() => []),
  });
});

// RTL's auto-cleanup is opt-in under Vitest with globals: false. Without this,
// previous renders' useEffect-attached `beforeprint` listeners stay on window
// and accumulate across tests, making each fire run the handler N times.
afterEach(() => cleanup());

describe("PrintHandler — beforeprint", () => {
  it("sets data-printing on <html> and clears it on afterprint", () => {
    render(<PrintHandler />);

    expect(document.documentElement.dataset.printing).toBeUndefined();
    fireWindowEvent("beforeprint");
    expect(document.documentElement.dataset.printing).toBe("true");
    fireWindowEvent("afterprint");
    expect(document.documentElement.dataset.printing).toBeUndefined();
  });

  it("force-opens closed <details> and remembers it (so afterprint can close them)", () => {
    document.body.innerHTML = `
      <details id="closed-by-print"><summary>x</summary></details>
      <details id="user-opened" open><summary>x</summary></details>
    `;
    render(<PrintHandler />);

    fireWindowEvent("beforeprint");
    const closed = document.getElementById("closed-by-print")!;
    const userOpened = document.getElementById("user-opened")!;
    expect(closed.hasAttribute("open")).toBe(true);
    expect(closed.hasAttribute("data-print-opened")).toBe(true);
    expect(userOpened.hasAttribute("data-print-opened")).toBe(false);

    fireWindowEvent("afterprint");
    expect(closed.hasAttribute("open")).toBe(false);
    expect(closed.hasAttribute("data-print-opened")).toBe(false);
    expect(userOpened.hasAttribute("open")).toBe(true); // untouched by handler
  });

  it("wraps each section's heading + first content into a break-inside box", () => {
    document.body.innerHTML = `
      <section id="s1"><div data-print-section><h2>Heading 1</h2><p>Body 1</p><p>Body 2</p></div></section>
      <section id="s2"><div data-print-section><h2>Heading 2</h2><ul><li>x</li></ul></div></section>
    `;
    render(<PrintHandler />);
    fireWindowEvent("beforeprint");

    const wrappers = document.querySelectorAll("[data-print-wrap]");
    expect(wrappers).toHaveLength(2);
    for (const w of wrappers) {
      expect((w as HTMLElement).style.breakInside).toBe("avoid");
      expect(w.children).toHaveLength(2);
      expect(w.children[0].tagName).toBe("H2");
    }
  });

  it("unwraps print wrappers on afterprint, preserving original child order", () => {
    document.body.innerHTML = `
      <section><div data-print-section><h2>H</h2><p>Body</p><p>Tail</p></div></section>
    `;
    render(<PrintHandler />);
    fireWindowEvent("beforeprint");
    fireWindowEvent("afterprint");

    expect(document.querySelectorAll("[data-print-wrap]")).toHaveLength(0);
    const inner = document.querySelector("section > div")!;
    expect(Array.from(inner.children).map((c) => c.tagName)).toEqual(["H2", "P", "P"]);
  });

  it("calls finish() on every running WAAPI animation before printing", () => {
    const finish = vi.fn();
    Object.defineProperty(document, "getAnimations", {
      configurable: true,
      value: vi.fn(() => [{ finish }, { finish }, { finish }]),
    });
    render(<PrintHandler />);
    fireWindowEvent("beforeprint");
    expect(finish).toHaveBeenCalledTimes(3);
  });

  it("isolates a finish() failure so the rest of print prep still runs", () => {
    const ok = vi.fn();
    const boom = vi.fn(() => {
      // Infinite animations throw InvalidStateError on finish().
      throw new DOMException("cannot finish infinite animation", "InvalidStateError");
    });
    Object.defineProperty(document, "getAnimations", {
      configurable: true,
      value: vi.fn(() => [{ finish: boom }, { finish: ok }]),
    });
    document.body.innerHTML = `<section><div data-print-section><h2>H</h2><p>Body</p></div></section>`;
    render(<PrintHandler />);
    fireWindowEvent("beforeprint");

    expect(boom).toHaveBeenCalled();
    expect(ok).toHaveBeenCalled();
    expect(document.documentElement.dataset.printing).toBe("true");
    expect(document.querySelectorAll("[data-print-wrap]")).toHaveLength(1);
  });

  it("does not double-wrap when beforeprint fires twice without afterprint", () => {
    document.body.innerHTML = `<section><div data-print-section><h2>H</h2><p>Body</p></div></section>`;
    render(<PrintHandler />);
    fireWindowEvent("beforeprint");
    fireWindowEvent("beforeprint");
    expect(document.querySelectorAll("[data-print-wrap]")).toHaveLength(1);
  });

  it("does nothing when a [data-print-section] block has no first/second elements", () => {
    document.body.innerHTML = `<section><div data-print-section><h2>Only heading</h2></div></section>`;
    render(<PrintHandler />);
    fireWindowEvent("beforeprint");
    expect(document.querySelectorAll("[data-print-wrap]")).toHaveLength(0);
  });

  it("removes window listeners on unmount", () => {
    const { unmount } = render(<PrintHandler />);
    unmount();
    fireWindowEvent("beforeprint");
    expect(document.documentElement.dataset.printing).toBeUndefined();
  });
});

describe("PrintHandler — sections with a legacy alias", () => {
  beforeEach(() => {
    // Section renders Reveal; under reduced motion useReveal returns before it schedules anything.
    vi.spyOn(window, "matchMedia").mockImplementation(
      (query) => ({ matches: query.includes("reduce"), media: query }) as MediaQueryList,
    );
  });

  function renderSections() {
    render(
      <>
        <PrintHandler />
        <Section id="cases" aliasId="leadership" eyebrow="03 / CASES" title="Cases" printSplit>
          <div data-testid="cases-list">
            <article>First</article>
            <article>Second</article>
          </div>
          <p>After the list</p>
        </Section>
        <Section id="skills" eyebrow="08 / SKILLS" title="Skills">
          <ul data-testid="skills-list">
            <li>One</li>
          </ul>
        </Section>
      </>,
    );
    const [cases, skills] = Array.from(document.querySelectorAll("section"));
    return {
      cases,
      skills,
      casesBlock: document.getElementById("cases")!,
      skillsBlock: document.getElementById("skills")!,
    };
  }

  const kinds = (wrapper: Element) =>
    Array.from(wrapper.children).map((child) =>
      child.querySelector("h2") ? "heading" : child.getAttribute("data-testid"),
    );

  it("wraps the heading block and the first content block, not the alias", () => {
    const { casesBlock } = renderSections();
    fireWindowEvent("beforeprint");

    const wrapper = casesBlock.firstElementChild!;
    expect(wrapper.hasAttribute("data-print-wrap")).toBe(true);
    expect(kinds(wrapper)).toEqual(["heading", "cases-list"]);
    expect(wrapper.querySelectorAll("article")).toHaveLength(2);
    // The tail of the section stays outside the wrapper.
    expect(casesBlock.lastElementChild?.tagName).toBe("P");
  });

  it("keeps the legacy anchor as a single element in front of the section block", () => {
    const { casesBlock } = renderSections();

    expect(document.querySelectorAll("#leadership")).toHaveLength(1);
    expect(casesBlock.previousElementSibling?.id).toBe("leadership");

    fireWindowEvent("beforeprint");
    expect(document.querySelectorAll("#leadership")).toHaveLength(1);
    expect(casesBlock.querySelector("#leadership")).toBeNull();
  });

  it("adds no inline style to the nodes it groups", () => {
    const { casesBlock } = renderSections();
    const before = Array.from(casesBlock.querySelectorAll("*")).map((el) => el.getAttribute("style"));
    fireWindowEvent("beforeprint");

    const grouped = Array.from(casesBlock.querySelectorAll("[data-print-wrap] > *"));
    expect(grouped).toHaveLength(2);
    expect(grouped.every((el) => !el.hasAttribute("style"))).toBe(true);
    fireWindowEvent("afterprint");
    expect(Array.from(casesBlock.querySelectorAll("*")).map((el) => el.getAttribute("style"))).toEqual(before);
  });

  it("restores the exact markup on afterprint and gives the same result on every print cycle", () => {
    const { cases, skills } = renderSections();
    const original = [cases.outerHTML, skills.outerHTML];
    const printed: string[][] = [];

    for (let cycle = 0; cycle < 3; cycle++) {
      fireWindowEvent("beforeprint");
      printed.push([cases.outerHTML, skills.outerHTML]);
      fireWindowEvent("afterprint");
      expect([cases.outerHTML, skills.outerHTML]).toEqual(original);
    }

    expect(printed[0]).not.toEqual(original);
    expect(printed[1]).toEqual(printed[0]);
    expect(printed[2]).toEqual(printed[0]);
    expect(document.querySelectorAll("#leadership")).toHaveLength(1);
  });

  it("lets a printSplit section break inside the wrapper and keeps the others atomic", () => {
    const { casesBlock, skillsBlock } = renderSections();
    fireWindowEvent("beforeprint");

    const splitWrapper = casesBlock.querySelector<HTMLElement>("[data-print-wrap]")!;
    const atomicWrapper = skillsBlock.querySelector<HTMLElement>("[data-print-wrap]")!;
    expect(splitWrapper.style.breakInside).toBe("auto");
    expect(atomicWrapper.style.breakInside).toBe("avoid");
    expect(kinds(atomicWrapper)).toEqual(["heading", "skills-list"]);
  });
});
