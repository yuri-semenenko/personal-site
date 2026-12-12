import type { ProfileModel } from "../types";

export const profile: ProfileModel = {
  name: "Yuri Semenenko",
  headline: "Lead Frontend Engineer",
  jobTitle: "Lead Frontend Engineer",
  location: "Based in Kraków, Poland",
  summary:
    "I have 15+ years of experience building and modernising production web applications. I work with React and TypeScript on incremental enterprise migrations, reusable UI architecture, and engineering quality. I mentor developers, review code across teams, and build AI-assisted development workflows with checks built into the repository.",
  statuses: [
    { key: "open-to-work", enabled: false },
    { key: "available-remote", enabled: true },
    { key: "open-to-projects", enabled: true },
    { key: "open-to-offers", enabled: false },
    { key: "not-looking", enabled: false },
    { key: "available-hybrid", enabled: false },
    { key: "available-onsite", enabled: false },
    { key: "consulting", enabled: false },
    { key: "freelance", enabled: false },
    { key: "mentoring", enabled: true },
    { key: "relocatable", enabled: false },
  ],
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
    ariaLabel: "Download Yuri Semenenko's CV",
    fileUrl: "/files/yuri-semenenko-lead-frontend-engineer-cv.pdf",
    fileName: "yuri-semenenko-lead-frontend-engineer-cv.pdf",
  },
  cta: {
    contact: "Contact me",
    experience: "View experience",
  },
  seo: {
    title: "Yuri Semenenko — Lead Frontend Engineer",
    description:
      "Lead Frontend Engineer in Kraków with 15+ years of experience in React, TypeScript, enterprise frontend modernisation, and technical leadership.",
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
  },
};
