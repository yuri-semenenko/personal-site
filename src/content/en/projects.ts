import type { ProjectItemModel } from "../types";

export const projects: ProjectItemModel[] = [
  {
    title: "AI Engineering Workspace",
    role: "Open-source engineering tooling",
    summary:
      "A portable engineering workflow for Claude Code, OpenAI Codex, GitHub Copilot, and Gemini CLI. Repository contracts, reusable skills, ADRs, and CI checks keep the tooling consistent across environments.",
    responsibilities: [],
    impact: [
      "Built PR review workflows that use relevant repository code to support findings, track review coverage, and report when a review is complete.",
      "Created reproducible fixtures and regression tests to verify agent workflows.",
    ],
    technologies: ["Claude Code", "OpenAI Codex", "GitHub Copilot", "Gemini CLI"],
    links: [
      {
        label: "View on GitHub",
        href: "https://github.com/yuri-semenenko/ai-engineering-workspace",
        external: true,
        ariaLabel: "View on GitHub (AI Engineering Workspace)",
      },
    ],
    featured: true,
  },
];
