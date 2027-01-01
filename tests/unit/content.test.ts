import { describe, it, expect } from "vitest";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { getContent } from "@/content";
import type { LinkModel } from "@/content/types";
import { ACTIVE_LOCALES } from "@/lib/locales";

/** Machine-readable fields: ISO-like dates and URLs legitimately contain hyphens between digits. */
const MACHINE_FIELDS = new Set([
  "start",
  "issued",
  "expires",
  "date",
  "href",
  "fileUrl",
  "credentialUrl",
  "sourceUrl",
  "ogImage",
]);

/** Every user-facing string in a content tree, paired with its path for readable failures. */
function userFacingStrings(value: unknown, path = "content"): Array<[path: string, text: string]> {
  if (typeof value === "string") return [[path, value]];
  if (Array.isArray(value)) return value.flatMap((item, index) => userFacingStrings(item, `${path}[${index}]`));
  if (value !== null && typeof value === "object") {
    return Object.entries(value)
      .filter(([key]) => !MACHINE_FIELDS.has(key))
      .flatMap(([key, child]) => userFacingStrings(child, `${path}.${key}`));
  }
  return [];
}

/** `10-15`, `30-40%`, `1-2`: a numeric range typed with a hyphen-minus instead of an en dash. */
const HYPHEN_RANGE = /\b\d+-\d+\b/;

describe.each(ACTIVE_LOCALES)("Content invariants (%s)", (locale) => {
  const content = getContent(locale);
  describe("navigation", () => {
    it("every item href and sectionId stay in sync", () => {
      const items = [...content.navigation.items, ...(content.navigation.horizontalItems ?? [])];

      for (const item of items) {
        if (item.external) continue;
        if (item.sectionId) {
          expect(item.href, `nav item "${item.label}" href`).toBe(`#${item.sectionId}`);
        } else {
          // No sectionId — should be a real route, anchor to top, or external. "#" alone is allowed.
          expect(item.href === "#" || item.href.startsWith("/"), `nav item "${item.label}" href`).toBe(true);
        }
      }
    });

    it("primary navigation is About, Experience, Engineering Cases, Principles, Teaching, Contact", () => {
      expect(content.navigation.items.map((item) => item.sectionId)).toEqual([
        "about",
        "experience",
        "cases",
        "principles",
        "teaching",
        "contact",
      ]);
    });

    it("horizontal items list each section once and include every primary item in the same order", () => {
      const horizontalIds = (content.navigation.horizontalItems ?? []).map((item) => item.sectionId);
      const primaryIds = content.navigation.items.map((item) => item.sectionId);

      expect(new Set(horizontalIds).size, "duplicate horizontal section ids").toBe(horizontalIds.length);

      let matched = 0;
      for (const id of horizontalIds) if (id === primaryIds[matched]) matched++;
      expect(matched, "primary items as a subsequence of horizontal items").toBe(primaryIds.length);
    });

    it("logo is non-empty", () => {
      expect(content.navigation.logo.trim()).not.toBe("");
    });

    it("primary action downloads the locale's CV with the same filename as the hero", () => {
      const action = content.navigation.actions[0];
      expect(action.href).toBe(content.profile.cv.fileUrl);
      expect(action.fileName).toBe(content.profile.cv.fileName);
      expect(action.ariaLabel).toBe(content.profile.cv.ariaLabel);
    });
  });

  describe("contacts", () => {
    it("external contacts use https:, mailto:, or tel: schemes", () => {
      for (const item of content.contacts.items) {
        if (!item.external) continue;
        expect(item.href, `contact "${item.label}" href`).toBeTruthy();
        expect(/^(https?:|mailto:|tel:)/.test(item.href!), `contact "${item.label}" scheme`).toBe(true);
      }
    });

    it("non-external contacts without href are non-actionable rows (e.g. location)", () => {
      for (const item of content.contacts.items) {
        if (item.external) continue;
        if (item.href === undefined) {
          // Allowed for read-only rows like "location".
          expect(item.value.trim()).not.toBe("");
        }
      }
    });

    it("every contact has a non-empty aria-label", () => {
      for (const item of content.contacts.items) {
        expect(item.ariaLabel.trim(), `contact "${item.label}" ariaLabel`).not.toBe("");
      }
    });

    it("contact types are unique", () => {
      const types = content.contacts.items.map((c) => c.type);
      expect(new Set(types).size).toBe(types.length);
    });
  });

  describe("profile", () => {
    it("hero lines (location, role, specialization, availability) are non-empty", () => {
      const { location, headline, specialization, availability } = content.profile;
      for (const [key, value] of Object.entries({ location, headline, specialization, availability })) {
        expect(value.trim(), `profile "${key}"`).not.toBe("");
      }
    });

    it("CV file is present on disk under public/files/", () => {
      const cvPath = resolve(process.cwd(), "public", content.profile.cv.fileUrl.replace(/^\//, ""));
      expect(existsSync(cvPath), `CV file at ${cvPath}`).toBe(true);
    });

    it("cv aria-label and code card fields are non-empty", () => {
      expect(content.profile.cv.ariaLabel.trim()).not.toBe("");
      const { fileName, role, also, location, focus } = content.profile.codeCard;
      for (const [key, value] of Object.entries({ fileName, role, also, location })) {
        expect(value.trim(), `codeCard "${key}"`).not.toBe("");
      }
      expect(focus.length).toBeGreaterThan(0);
    });

    it("seo title, description, and at least one keyword are non-empty", () => {
      expect(content.profile.seo.title.trim()).not.toBe("");
      expect(content.profile.seo.description.trim()).not.toBe("");
      expect((content.profile.seo.keywords ?? []).length).toBeGreaterThan(0);
    });

    it("seo description is 140 to 160 characters, the range search engines show without cutting", () => {
      const { length } = content.profile.seo.description;
      expect(length, content.profile.seo.description).toBeGreaterThanOrEqual(140);
      expect(length, content.profile.seo.description).toBeLessThanOrEqual(160);
    });

    it("knowsAbout lists topics, not the person's own name", () => {
      const { knowsAbout } = content.profile.seo;
      const names = [content.profile.name, getContent("en").profile.name].map((name) => name.toLowerCase());

      expect(knowsAbout.length).toBeGreaterThan(0);
      for (const topic of knowsAbout) {
        expect(topic.trim(), "empty knowsAbout topic").not.toBe("");
        expect(
          names.some((name) => topic.toLowerCase().includes(name)),
          `knowsAbout topic "${topic}"`,
        ).toBe(false);
      }
    });
  });

  describe("ui", () => {
    it("every section has a non-empty eyebrow and title", () => {
      for (const [key, heading] of Object.entries(content.ui.sections)) {
        expect(heading.eyebrow.trim(), `section "${key}" eyebrow`).not.toBe("");
        if ("title" in heading) {
          expect(heading.title.trim(), `section "${key}" title`).not.toBe("");
        }
      }
    });

    it("every label is non-empty", () => {
      for (const [key, label] of Object.entries(content.ui.labels)) {
        expect(label.trim(), `label "${key}"`).not.toBe("");
      }
    });

    it("testimonials note has a non-empty prefix and link label", () => {
      expect(content.ui.testimonialsNote.prefix.trim()).not.toBe("");
      expect(content.ui.testimonialsNote.linkLabel.trim()).not.toBe("");
    });

    it("every a11y string is non-empty and the credential template has a {title} slot", () => {
      for (const [key, label] of Object.entries(content.ui.a11y)) {
        expect(label.trim(), `a11y "${key}"`).not.toBe("");
      }
      expect(content.ui.a11y.viewCredential).toContain("{title}");
    });
  });

  describe("testimonials", () => {
    it("sourceUrl (when present) is https", () => {
      for (const t of content.testimonials) {
        if (!t.sourceUrl) continue;
        expect(t.sourceUrl.startsWith("https://"), `testimonial by ${t.author}`).toBe(true);
      }
    });
  });

  describe("engineering cases", () => {
    const allCases = [...content.cases, ...content.projects];

    it("case and project ids are unique and follow case-<slug>", () => {
      const ids = allCases.map((item) => item.id);

      expect(new Set(ids).size, "duplicate case ids").toBe(ids.length);
      for (const id of ids) expect(id, `case id "${id}"`).toMatch(/^case-[a-z0-9-]+$/);
    });

    it("every experience caseId points at an existing case", () => {
      const caseIds = new Set(content.cases.map((item) => item.id));
      const linked = content.experience.filter((item) => item.caseId !== undefined);

      expect(linked.length).toBeGreaterThan(0);
      for (const item of linked) {
        expect(caseIds.has(item.caseId!), `experience "${item.company}" caseId "${item.caseId}"`).toBe(true);
      }
    });

    it("every case and project has its required text slots and header fields", () => {
      for (const item of allCases) {
        for (const slot of ["context", "decision", "outcome"] as const) {
          expect(item[slot].length, `${item.id} ${slot}`).toBeGreaterThan(0);
          for (const line of item[slot]) expect(line.trim(), `${item.id} ${slot} line`).not.toBe("");
        }
        for (const field of ["title", "organization", "periodLabel", "summary"] as const) {
          expect(item[field].trim(), `${item.id} ${field}`).not.toBe("");
        }
      }
    });

    it("diagrams, when present, have a caption and both columns", () => {
      for (const { id, diagram } of allCases) {
        if (!diagram) continue;
        expect(diagram.caption.trim(), `${id} diagram caption`).not.toBe("");
        expect(diagram.before.length, `${id} diagram before`).toBeGreaterThan(0);
        expect(diagram.after.length, `${id} diagram after`).toBeGreaterThan(0);
      }
    });

    it("evidence hrefs are https links or in-page anchors, and external ones are https", () => {
      for (const { id, evidence } of allCases) {
        for (const item of evidence) {
          expect(item.label.trim(), `${id} evidence label`).not.toBe("");
          if (!item.href) continue;
          expect(/^(https:\/\/|#[a-z0-9-]+$)/.test(item.href), `${id} evidence "${item.label}" href`).toBe(true);
          if (item.external) expect(item.href.startsWith("https://"), `${id} evidence "${item.label}"`).toBe(true);
          if (item.ariaLabel)
            expect(item.ariaLabel.startsWith(item.label), `${id} evidence "${item.label}"`).toBe(true);
        }
      }
    });
  });

  describe("typography", () => {
    it("no user-facing string uses a hyphen-minus numeric range (write 10–15, not 10-15)", () => {
      const offenders = userFacingStrings(content)
        .filter(([, text]) => HYPHEN_RANGE.test(text))
        .map(([path, text]) => `${path}: ${text.match(HYPHEN_RANGE)![0]}`);

      expect(offenders).toEqual([]);
    });
  });

  describe("URL-bearing content fields", () => {
    const isHttps = (u: string) => u.startsWith("https://");
    const isLocal = (u: string) => u.startsWith("/") || u.startsWith("#");

    function checkLinks(links: LinkModel[] | undefined, where: string) {
      for (const link of links ?? []) {
        expect(link.href, `${where} link "${link.label}" href`).toBeTruthy();
        if (link.external) {
          expect(isHttps(link.href), `${where} link "${link.label}" external scheme`).toBe(true);
        } else {
          expect(isLocal(link.href), `${where} link "${link.label}" local scheme`).toBe(true);
        }
      }
    }

    it("experience and teaching links are https when external, local otherwise", () => {
      content.experience.forEach((e, i) => checkLinks(e.links, `experience[${i}] ${e.company}`));
      content.teaching.forEach((t, i) => checkLinks(t.links, `teaching[${i}] ${t.organization}`));
    });

    it("the Projects navigation entry has content with accessible evidence link labels", () => {
      expect((content.navigation.horizontalItems ?? []).some((item) => item.sectionId === "projects")).toBe(true);
      expect(content.projects.length).toBeGreaterThan(0);

      for (const project of content.projects) {
        for (const evidence of project.evidence) {
          if (!evidence.href) continue;
          expect((evidence.ariaLabel ?? evidence.label).startsWith(evidence.label), evidence.href).toBe(true);
        }
      }
    });

    it("certification credentialUrl (when present) is https", () => {
      for (const c of content.certifications) {
        if (!c.credentialUrl) continue;
        expect(isHttps(c.credentialUrl), `certification "${c.title}" credentialUrl`).toBe(true);
      }
    });

    it("mentoring CTA href is https or a local path", () => {
      const { href, label } = content.mentoring.cta;
      expect(href, `mentoring cta "${label}" href`).toBeTruthy();
      expect(isHttps(href) || isLocal(href), `mentoring cta "${label}" scheme`).toBe(true);
    });

    it("profile CV fileUrl is a root-relative local path", () => {
      expect(content.profile.cv.fileUrl.startsWith("/"), "profile.cv.fileUrl").toBe(true);
    });

    it("profile seo ogImage (when present) is https or local", () => {
      const { ogImage } = content.profile.seo;
      if (ogImage) expect(isHttps(ogImage) || isLocal(ogImage), "seo.ogImage").toBe(true);
    });
  });
});

describe("Content parity across locales", () => {
  const en = getContent("en");

  describe.each(ACTIVE_LOCALES.filter((locale) => locale !== "en"))("en and %s", (locale) => {
    const other = getContent(locale);

    it("have the same case ids in the same order", () => {
      expect(other.cases.map((item) => item.id)).toEqual(en.cases.map((item) => item.id));
      expect(other.projects.map((item) => item.id)).toEqual(en.projects.map((item) => item.id));
    });

    it("list the same navigation sections in the same order", () => {
      const ids = (items: typeof en.navigation.items) => items.map((item) => item.sectionId);

      expect(ids(other.navigation.items)).toEqual(ids(en.navigation.items));
      expect(ids(other.navigation.horizontalItems ?? [])).toEqual(ids(en.navigation.horizontalItems ?? []));
    });

    it("link the same experience entries to the same cases", () => {
      expect(other.experience.map((item) => item.caseId)).toEqual(en.experience.map((item) => item.caseId));
    });
  });
});
