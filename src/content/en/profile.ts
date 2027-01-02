import type { ProfileModel } from "../types";

export const profile: ProfileModel = {
  name: "Yuri Semenenko",
  headline: "Lead Frontend Engineer",
  jobTitle: "Lead Frontend Engineer",
  location: "Kraków, Poland · Remote",
  specialization: "Incremental enterprise migrations, UI architecture and design systems, engineering quality.",
  // TODO(owner): Which roles, format (employment/contract), geography and start date are you open to?
  availability: "Available for remote work and interesting projects · open to mentoring",
  summary:
    "I have 15+ years of experience building and modernising production web applications. I work with React and TypeScript on incremental enterprise migrations, reusable UI architecture, and engineering quality. I mentor developers, review code across teams, and build AI-assisted development workflows with checks built into the repository.",
  highlights: [
    "15+ years building production web applications",
    "20% performance gain refactoring legacy Ember.js at Monterosa",
    "500+ students trained over 8 years at IT Academy",
    "Built the open-source AI Engineering Workspace",
  ],
  codeCard: {
    fileName: "profile.ts",
    role: "Lead Frontend Engineer",
    also: "Mentor & Trainer",
    location: "Kraków, Poland",
    focus: ["React", "Next.js", "TypeScript", "Architecture"],
  },
  cv: {
    label: "Download CV",
    ariaLabel: "Download CV (Yuri Semenenko)",
    fileUrl: "/files/yuri-semenenko-cv.pdf",
    fileName: "yuri-semenenko-lead-frontend-engineer-cv.pdf",
  },
  cta: {
    contact: "Contact me",
  },
  seo: {
    title: "Yuri Semenenko — Lead Frontend Engineer",
    description:
      "Lead Frontend Engineer in Kraków, remote. Incremental enterprise migrations, UI architecture, design systems, engineering quality. React, TypeScript, Next.js.",
    keywords: [
      "Yuri Semenenko",
      "Lead Frontend Engineer",
      "Tech Lead",
      "Frontend Architect",
      "React Engineer",
      "Next.js Engineer",
      "TypeScript Engineer",
      "Frontend Mentor",
      "Frontend Consultant",
      "Krakow",
    ],
    knowsAbout: [
      "React",
      "TypeScript",
      "Next.js",
      "Frontend architecture",
      "Design systems",
      "Enterprise frontend migrations",
      "Legacy modernization",
      "Developer experience",
    ],
  },
};
