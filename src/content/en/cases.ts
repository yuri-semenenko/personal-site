import type { EngineeringCaseModel } from "../types";

const AIWS = "https://github.com/yuri-semenenko/ai-engineering-workspace";

export const cases: EngineeringCaseModel[] = [
  {
    id: "case-stonex",
    title: "Incremental migration of a live FinTech frontend to React and Next.js",
    organization: "StoneX Group Inc.",
    periodLabel: "Nov 2024 – Present",
    summary:
      "The legacy frontend must keep running, so I help migrate it to React, Next.js and TypeScript in increments.",
    // TODO(owner): Is "publicly listed" acceptable? The site said NYSE-listed, but public filings show Nasdaq, so no exchange is named.
    // TODO(owner): What drove the move off Sitecore, .NET and Preact (performance, hiring, velocity, cost)? How do the old and new stacks coexist in production? How large is the legacy surface and what share is migrated?
    context: [
      "A business-critical FinTech platform at a publicly listed institutional brokerage.",
      "The frontend ran on Sitecore, .NET, JavaScript and Preact. The target is React, Next.js and TypeScript.",
      "The legacy production system cannot break for a single day while the migration runs.",
      "Frontend engineers work in 4+ technical teams across several offices and countries. Horizontal communication was limited, and duplicate work and inconsistent review standards were creeping in.",
    ],
    // TODO(owner): Which alternatives did you weigh (for example a big-bang rewrite, micro-frontends, another framework)? What were the roughly 8 POCs about, and which were rejected and why? Who made the final call on each?
    options: [
      "I evaluated architecture options through POCs and reviewed implementations across the frontend teams.",
      "My rule is to show that code can be improved incrementally before anyone proposes a rewrite.",
    ],
    // TODO(owner): What did the incremental approach cost (duplication while two stacks coexist, slower migration)? Which guardrails keep the legacy system safe (flags, parity tests, monitoring, rollback)?
    decision: [
      "The strategy is incremental migration: major UI components move from the legacy stack to React, Storybook and Tailwind CSS.",
      "I treat the migration as two parallel streams, building the new stack and keeping the old one alive. Forgetting the second stream returns as incidents.",
      "Real-time data goes through one internal client that wraps the Lightstreamer SDK and is used across multiple components.",
      "I review 2–4 PRs a day as a required reviewer, so quality is gated at merge time.",
    ],
    // TODO(owner): Any measurable result for StoneX (performance, incidents, velocity) or a migration percentage you can state?
    outcome: [
      "I migrated 10–15 major components (skeletons, tables, composite molecules) to the new stack. Base atoms are not included.",
      "The Lightstreamer client is adopted by multiple components for real-time data flow.",
      "About 5 of about 8 POCs were defended and shipped within six months.",
      "I am organising a company-wide frontend community across those teams to share patterns and align review standards. It is still in progress.",
    ],
    // TODO(owner): Can you add a StoneX colleague or manager quote, a sanitised diagram or screenshots? The code is employer code, so nothing public exists.
    evidence: [],
    diagram: {
      caption:
        "The frontend moves from Sitecore, .NET and Preact to React and Next.js in increments while the legacy system keeps running.",
      before: ["Sitecore, .NET, JavaScript and Preact frontend", "Legacy production system that cannot break"],
      after: [
        "React, Next.js and TypeScript frontend",
        "Components in Storybook and Tailwind CSS",
        "One Lightstreamer client for real-time data",
        "Legacy kept running during the migration",
      ],
    },
  },
  {
    id: "case-synder",
    title: "Frontend standards across four microfrontends on different React versions",
    organization: "Synder",
    periodLabel: "Nov 2023 – Sep 2024",
    summary:
      "I set frontend standards across four products through an ESLint overhaul and a Component Library proposal, without forcing one React version.",
    // TODO(owner): Which React versions were in use? How were the four microfrontends composed and deployed? What did "inconsistent component states" mean concretely?
    context: [
      "Synder is a FinTech B2B SaaS that automates accounting workflows for QuickBooks, Xero and payment platform integrations.",
      "I worked across four microfrontend products built on different React versions, with inconsistent component states and varying levels of implementation.",
      "There was no shared UI library.",
      "The product needed day-to-day delivery and longer-term consolidation of frontend standards.",
    ],
    // TODO(owner): What did the research step compare (adopt an existing library vs build a custom one, and which ones)? Which alternatives were considered for the lint setup?
    options: [
      "Force one React version across the four products, or leave each on its own.",
      "My reasoning: Storybook documents a decision you already made, and the design system is the contract between frontend, design and product.",
    ],
    // TODO(owner): What did stricter lint rules cost (noise, migration of existing code, autofix rollout)? What did the library deliberately defer?
    decision: [
      "I left each product on its own React version and standardised gradually, balancing it against feature delivery.",
      "I owned the ESLint overhaul end to end: automated import sorting and stricter validation rules.",
      "I scoped the Component Library proposal end to end: research, a pitch to leadership, alignment with the design team and first demo components.",
    ],
    // TODO(owner): What baseline and method sit behind the 30–40% review-cycle figure? Did the library continue after Sep 2024, and how many demo components exist?
    outcome: [
      "The ESLint overhaul cut the PR review cycle by about 30–40%.",
      "Leadership accepted the Component Library proposal.",
      "I set up a working channel with the design team and shipped the first demo components.",
    ],
    // TODO(owner): Can a sanitised proposal outline or the ESLint rule list be shown as an artifact?
    evidence: [
      { label: "Recommendation from Uladzislau Karotki, Synder, on setting frontend standards (see Testimonials)" },
    ],
    diagram: {
      caption:
        "Four microfrontend products on different React versions get stricter ESLint rules and a Component Library proposal, with no forced React consolidation.",
      before: [
        "Four microfrontend products",
        "Different React versions",
        "Inconsistent component states",
        "No shared UI library",
      ],
      after: [
        "Stricter ESLint rules and automated import sorting",
        "Component Library proposal accepted by leadership",
        "First demo components and a working channel with design",
        "No forced consolidation of React versions",
      ],
    },
  },
  {
    id: "case-monterosa",
    title: "Progressive migration from Ember.js to React alongside a design-system rewrite",
    organization: "Monterosa",
    periodLabel: "Jan 2019 – Sep 2023",
    summary:
      "I improved a legacy Ember.js platform through refactoring, a design-system rewrite and progressive React migration, not a full rewrite.",
    // TODO(owner): How large was the team and which Ember version ran? What drove the new visual language? How did Ember and React modules interoperate, and what was the slow-build baseline and build tool?
    context: [
      "Monterosa builds live audience engagement products for sports and media: interactive polls, predictions and live events. I worked on the core real-time engagement platform.",
      "The platform was a legacy Ember.js codebase with an inconsistent UI and a slow build.",
      "The team needed both modernisation from Ember to React and a unified UI direction.",
      "One product mixed Ember.js, React, TypeScript, SCSS, Handlebars, CoffeeScript and Zustand.",
    ],
    // TODO(owner): Which alternatives were actually weighed (full rewrite, an Ember upgrade path, another framework)? Who proposed incremental over rewrite, and why Zustand for state?
    options: [
      "The alternative to progressive migration was a large rewrite.",
      "My rule: large rewrites are political projects, not engineering ones, so I first show the code can be improved incrementally.",
    ],
    // TODO(owner): What did running Ember, Handlebars, CoffeeScript and React side by side cost? How was visual regression handled, and what was the coverage policy for legacy code?
    decision: [
      "I refactored the legacy Ember.js codebase for performance and maintainability.",
      "I built and integrated new React modules during the progressive migration.",
      "I owned the design-system rewrite to the new visual language, in parallel with the React migration.",
      "I wrote unit tests for the new React modules with Jest and React Testing Library, and reviewed code.",
    ],
    // TODO(owner): How was the 20% measured, and on which metric (load time, render, build)? What were the build times before and after, and how much Ember code moved to React?
    outcome: [
      "Targeted optimisation and refactoring improved performance by about 20% on the legacy Ember.js codebase.",
      "The design system was fully rewritten to the new visual language.",
      "The component file structure improved and the project build got faster.",
      "The new React modules reached 80–85% or higher unit test coverage.",
    ],
    // TODO(owner): Can sanitised screenshots or diagrams of the design system be shown?
    evidence: [
      {
        label:
          "Recommendation from Egor Lynko, Engineering Lead at Monterosa, on the transformation of the platform UI (see Testimonials)",
      },
      { label: "Recommendation from Igor Loboda, CTO at Monterosa, on Ember.js and React work (see Testimonials)" },
    ],
    diagram: {
      caption:
        "The Ember.js platform is refactored and gets a new design system while React modules are added progressively.",
      before: ["Legacy Ember.js codebase", "Inconsistent UI", "Slow project build"],
      after: [
        "Refactored Ember.js code, about 20% faster",
        "Design system rewritten to the new visual language",
        "New React modules with 80–85% or higher unit test coverage",
        "Improved file structure and faster build",
      ],
    },
  },
];

export const aiWorkspaceCase: EngineeringCaseModel = {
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
    "Review work splits into gather and judge: cheaper-tier subagents collect evidence with file:line references and the main model rules. The sequence is a judgment the model applies, so a skill can point at it but cannot enforce it.",
    "Permission lists and guardrail hooks block risky actions such as commits to the default branch. Skills require explicit confirmation before posting comments, resolving threads or approving.",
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
};
