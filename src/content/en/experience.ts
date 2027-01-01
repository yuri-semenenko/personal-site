import type { ExperienceItemModel } from "../types";

export const experience: ExperienceItemModel[] = [
  {
    company: "StoneX Group Inc.",
    role: "Lead Developer",
    period: { start: "2024-11", label: "Nov 2024 – Present" },
    // TODO(owner): Is "publicly listed" acceptable here? The site said NYSE-listed, but public filings show Nasdaq, so no exchange is named.
    summary:
      "Lead Developer on a business-critical FinTech platform at a publicly listed institutional brokerage. Promoted from Senior Frontend Engineer to Staff Engineer III after the first year, then to Lead Developer in December 2026. I mentor 1–2 juniors and help migrate the Sitecore, .NET, JavaScript and Preact frontend to React, Next.js and TypeScript.",
    responsibilities: [],
    achievements: [],
    technologies: [
      "React",
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "Storybook",
      "Lightstreamer SDK",
      "Sitecore CMS",
      ".NET",
      "Preact",
      "Uniform.dev",
      "Kontent.ai",
      "GitHub",
      "Vercel",
    ],
    featured: true,
    caseId: "case-stonex",
  },
  {
    company: "Synder",
    role: "Senior Frontend Engineer",
    period: { start: "2023-11", label: "Nov 2023 – Sep 2024" },
    summary:
      "Senior Frontend Engineer at a FinTech B2B SaaS that automates accounting workflows for QuickBooks, Xero and payment platforms. I worked across four microfrontend products with product owners, backend engineers, designers and QA, and shipped new pages and frontend services. I also ran code reviews, overhauled ESLint and pitched a Component Library.",
    responsibilities: [],
    achievements: [],
    technologies: ["React", "Redux", "RTK Query", "TypeScript", "ESLint", "Microfrontends"],
    featured: true,
    caseId: "case-synder",
  },
  {
    company: "Monterosa",
    role: "Frontend Engineer",
    period: { start: "2019-01", label: "Jan 2019 – Sep 2023" },
    summary:
      "Frontend Engineer on the core real-time engagement platform at Monterosa, which builds live audience engagement products for sports and media. I refactored legacy Ember.js code, rewrote the design system and built React modules during the progressive migration. I joined from Minsk in January 2019 and relocated to Kraków in March 2022, staying on the same team and scope for 4+ years in total.",
    responsibilities: [],
    achievements: [],
    technologies: [
      "Ember.js",
      "React",
      "TypeScript",
      "JavaScript",
      "CoffeeScript",
      "SCSS",
      "Handlebars",
      "Zustand",
      "Jest",
      "React Testing Library",
    ],
    featured: true,
    caseId: "case-monterosa",
  },
  {
    company: "Belitsoft",
    role: "Frontend Developer",
    period: { start: "2014-08", label: "Aug 2014 – Dec 2018" },
    summary:
      "Long-term and short-term frontend work on CMS-based platforms and reusable component libraries, including the Bossrevolution and WebMD platforms and the Lundberg Design site. I built cross-browser applications, reusable components and animations, added test coverage, and developed Drupal modules, admin panel parts and CKEditor 4.x plugin integrations. I played a key role on Bossrevolution, improving user experience, and trained and supervised junior colleagues.",
    responsibilities: [],
    achievements: [],
    technologies: ["HTML", "CSS", "JavaScript", "Drupal", "CKEditor API", "Animations", "Testing"],
  },
  {
    company: "Belitsoft · Startup Labs · EPAM",
    role: "Earlier Career",
    period: { start: "2011-07", label: "2011 – 2014" },
    // TODO(owner): Which company was the Fishpond.com.au work for? The previous text listed it without naming one, and it is placed under Startup Labs here.
    summary:
      "Belitsoft (2011–2013): web applications and reusable component sets that sped up delivery across multiple client projects. Startup Labs (2012–2013): maintained e-commerce and marketing sites and supported the Fishpond.com.au online store as a frontend contributor. EPAM Systems (2013–2014): Drupal CMS features, cross-browser corporate and advertising sites, email templates, and help with coordinating delivery.",
    responsibilities: [],
    achievements: [],
    technologies: ["HTML", "CSS", "JavaScript", "jQuery"],
  },
];
