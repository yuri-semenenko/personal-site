import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { CaseStudy } from "@/components/case-study";
import { getContent } from "@/content";
import type { EngineeringCaseModel } from "@/content/types";

const { ui } = getContent("en");

const base: EngineeringCaseModel = {
  id: "case-sample",
  title: "Sample title",
  organization: "Sample Org",
  periodLabel: "2020 – 2021",
  summary: "Sample thesis.",
  context: ["Context line"],
  options: ["Option line"],
  decision: ["Decision line"],
  outcome: ["Outcome line"],
  evidence: [],
};

afterEach(cleanup);

describe("CaseStudy", () => {
  it("is an article anchored by id and named by its h3 title", () => {
    render(<CaseStudy item={base} ui={ui} />);

    const article = screen.getByRole("article", { name: "Sample title" });
    expect(article.id).toBe("case-sample");
    expect(screen.getByRole("heading", { level: 3, name: "Sample title" })).toBeTruthy();
  });

  it("renders every filled slot under an h4 heading", () => {
    render(<CaseStudy item={base} ui={ui} />);

    const headings = screen.getAllByRole("heading", { level: 4 }).map((h) => h.textContent);
    expect(headings).toEqual([
      ui.labels.caseContext,
      ui.labels.caseOptions,
      ui.labels.caseDecision,
      ui.labels.caseOutcome,
    ]);
  });

  it("skips empty slots, the empty evidence block and a missing diagram", () => {
    render(<CaseStudy item={{ ...base, options: [], outcome: [] }} ui={ui} />);

    const headings = screen.getAllByRole("heading", { level: 4 }).map((h) => h.textContent);
    expect(headings).toEqual([ui.labels.caseContext, ui.labels.caseDecision]);
    expect(screen.queryByText(ui.labels.caseEvidence)).toBeNull();
    expect(screen.queryByRole("figure")).toBeNull();
  });

  it("renders the diagram as a figure with two labelled lists, a caption and a decorative arrow", () => {
    const item = { ...base, diagram: { caption: "Old to new.", before: ["Old A", "Old B"], after: ["New A"] } };
    render(<CaseStudy item={item} ui={ui} />);

    const figure = screen.getByRole("figure");
    expect(within(figure).getByText("Old to new.").tagName).toBe("FIGCAPTION");
    expect(within(within(figure).getByRole("list", { name: ui.labels.before })).getAllByRole("listitem")).toHaveLength(
      2,
    );
    expect(within(within(figure).getByRole("list", { name: ui.labels.after })).getAllByRole("listitem")).toHaveLength(
      1,
    );

    const arrows = figure.querySelectorAll("svg");
    expect(arrows).toHaveLength(1);
    expect(arrows[0].getAttribute("aria-hidden")).toBe("true");
  });

  it("links evidence that has an href and leaves the rest as text", () => {
    const item: EngineeringCaseModel = {
      ...base,
      evidence: [
        { label: "Repo", href: "https://example.com/repo", external: true },
        { label: "Jump", href: "#testimonials" },
        { label: "Plain note" },
      ],
    };
    render(<CaseStudy item={item} ui={ui} />);

    const external = screen.getByRole("link", { name: "Repo" });
    expect(external.getAttribute("target")).toBe("_blank");
    expect(external.getAttribute("rel")).toBe("noopener noreferrer");

    const inPage = screen.getByRole("link", { name: "Jump" });
    expect(inPage.getAttribute("href")).toBe("#testimonials");
    expect(inPage.hasAttribute("target")).toBe(false);
    expect(inPage.hasAttribute("rel")).toBe(false);

    expect(screen.getByText("Plain note").closest("a")).toBeNull();
    expect(screen.getAllByRole("link")).toHaveLength(2);
  });
});
