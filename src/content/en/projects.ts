import type { EngineeringCaseModel } from "../types";

const AIWS = "https://github.com/yuri-semenenko/ai-engineering-workspace";

export const projects: EngineeringCaseModel[] = [
  {
    id: "case-ai-engineering-workspace",
    title: "AI Engineering Workspace: one workflow across four AI coding tools",
    organization: "Open-source project",
    periodLabel: "Jul 2026 – Present",
    summary:
      "One canon, generated mirrors and CI drift guards keep an engineering workflow consistent across Claude Code, OpenAI Codex, GitHub Copilot and Gemini CLI.",
    context: [
      "Enterprise engineers rarely choose their AI assistant, and they often use more than one.",
      "Each tool wants its configuration in a different place and format, so per-tool prompts drift apart as soon as one is edited.",
      "Each tool folder must be portable on its own with no build step, and the installers must work on Windows.",
      "The repository must not contain employer or client names or personal paths.",
    ],
    options: [
      "Hand-maintain each tool's config, or symlink one file into every tool location. I rejected both: the first drifts invisibly, the second breaks on different paths and shapes (ADR-0001).",
      "Generate mirrors at install time, or require a build step. I rejected both: the codex folder could no longer be copied alone, and a build step adds a toolchain dependency (ADR-0002).",
      "Generate CLAUDE.md from AGENTS.md, or symlink it. I rejected generation because a one-line import cannot drift, and symlinks because Windows needs admin rights or Developer Mode (ADR-0014).",
      "A separate report-only review orchestration layer with loop contracts and an autonomy ladder. I rejected it: it duplicated existing skill coverage, had no invocation path, and its validation cost was out of proportion (ADR-0011).",
    ],
    decision: [
      "One canon, committed generated mirrors and a CI guard that fails on drift. I accept two costs: generated files in version control, and regenerating them after each canon edit.",
      "The repository contract is a root AGENTS.md used as a router, not a knowledge base, and CLAUDE.md imports it with one line. The cost is two files at every repo root, and nothing forces target repositories to fill in the template.",
      "Review work splits into gather and judge: evidence with file:line references comes first, then the main model rules. Claude, Gemini and Codex can gather in isolated cheaper-tier subagents; Copilot runs both steps sequentially. The sequence is a judgment the model applies, so a skill can point at it but cannot enforce it.",
      "Permission lists deny destructive operations, and guardrail hooks ask for confirmation before risky actions such as commits to the default branch. Skills require explicit confirmation before posting comments, resolving threads or approving.",
    ],
    // TODO(owner): Is there measured or anecdotal usage (daily use, time saved, defects caught) you can state, or should the case say there is none?
    outcome: [
      "Skills, commands or prompts and installers ship for all four tools, including PowerShell ports for Windows.",
      "CI runs checks on Ubuntu, Windows and macOS runners and fails on canon-to-mirror drift, repository contract violations and broken installers.",
      "Guards, hooks and installers have automated regression tests: synthetic events go into the shipped hook commands and the tests check the decisions they print.",
      "Review-skill evaluation is a manual protocol with fictional cases and an answer key. The set is too small to establish statistical significance.",
    ],
    evidence: [
      { label: "Repository and README", href: AIWS, external: true },
      { label: "ADR index", href: `${AIWS}/blob/main/adr/README.md`, external: true },
      { label: "CI workflow", href: `${AIWS}/blob/main/.github/workflows/ci.yml`, external: true },
      {
        label: "Regression tests and fixtures for guards and installers",
        href: `${AIWS}/tree/main/scripts`,
        external: true,
      },
    ],
    diagram: {
      caption:
        "Per-tool prompts that drift apart are replaced by one canon, generated mirrors and CI guards that fail on drift.",
      before: [
        "Separate prompts for each AI tool",
        "A different place and format per tool",
        "Copies drift apart after edits",
      ],
      after: [
        "One canon with committed generated mirrors",
        "AGENTS.md as the repository contract",
        "Skills and installers for four tools",
        "CI checks on Ubuntu, Windows and macOS runners",
      ],
    },
  },
];
