import type { ExperienceItemModel } from "../types";

export const experience: ExperienceItemModel[] = [
  {
    company: "StoneX Group Inc.",
    role: "Lead Developer",
    period: {
      start: "2024-11",
      label: "Ноябрь 2024 — настоящее время",
    },
    // TODO(owner): Is "publicly listed" acceptable here? The site said NYSE-listed, but public filings show Nasdaq, so no exchange is named.
    summary:
      "Lead Developer на бизнес-критичной финтех-платформе институционального брокера, акции которого торгуются на бирже. После первого года получил повышение с Senior Frontend Engineer до Staff Engineer III, а в декабре 2026 года стал Lead Developer. Менторю 1–2 junior-разработчиков и помогаю переводить фронтенд со Sitecore, .NET, JavaScript и Preact на React, Next.js и TypeScript.",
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
    period: {
      start: "2023-11",
      label: "Ноябрь 2023 — Сентябрь 2024",
    },
    summary:
      "Senior Frontend Engineer в финтех B2B SaaS-компании, которая автоматизирует бухгалтерские процессы для QuickBooks, Xero и платёжных сервисов. Я работал в четырёх микрофронтенд-продуктах вместе с product owner'ами, бэкенд-разработчиками, дизайнерами и QA и выпускал новые страницы и фронтенд-сервисы. Также проводил код-ревью, переработал ESLint и предложил Component Library.",
    responsibilities: [],
    achievements: [],
    technologies: ["React", "Redux", "RTK Query", "TypeScript", "ESLint", "Microfrontends"],
    featured: true,
    caseId: "case-synder",
  },
  {
    company: "Monterosa",
    role: "Frontend Engineer",
    period: {
      start: "2019-01",
      label: "Январь 2019 — Сентябрь 2023",
    },
    summary:
      "Frontend Engineer на ядре платформы вовлечения аудитории в реальном времени в Monterosa, компании, которая делает live-продукты для спорта и медиа. Я рефакторил legacy-код на Ember.js, переработал дизайн-систему и писал React-модули при постепенной миграции. Пришёл из Минска в январе 2019 года, в марте 2022 года переехал в Краков и остался в той же команде и зоне ответственности, всего более четырёх лет.",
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
    period: {
      start: "2014-08",
      label: "Август 2014 — Декабрь 2018",
    },
    summary:
      "Долгосрочная и краткосрочная фронтенд-разработка CMS-платформ и библиотек переиспользуемых компонентов, в том числе платформ Boss Revolution и WebMD и сайта Lundberg Design. Делал кроссбраузерные приложения, переиспользуемые компоненты и анимации, добавлял тестовое покрытие, а также разрабатывал модули Drupal, части административных интерфейсов и интеграции плагинов CKEditor 4.x. Сыграл ключевую роль в проекте Boss Revolution, улучшив пользовательский опыт, а также обучал и курировал junior-коллег.",
    responsibilities: [],
    achievements: [],
    technologies: ["HTML", "CSS", "JavaScript", "Drupal", "CKEditor API", "Animations", "Testing"],
  },
  {
    company: "Belitsoft · Startup Labs · EPAM",
    role: "Начало карьеры",
    period: { start: "2011-07", label: "2011 — 2014" },
    // TODO(owner): Which company was the Fishpond.com.au work for? The previous text listed it without naming one, and it is placed under Startup Labs here.
    summary:
      "Belitsoft (2011–2013): веб-приложения и наборы переиспользуемых компонентов, которые ускорили разработку в нескольких клиентских проектах. Startup Labs (2012–2013): поддержка интернет-магазинов и маркетинговых сайтов, включая интернет-магазин Fishpond.com.au, где я работал как фронтенд-разработчик. EPAM Systems (2013–2014): функциональность Drupal CMS, кроссбраузерные корпоративные и рекламные сайты, email-шаблоны и помощь в координации поставки.",
    responsibilities: [],
    achievements: [],
    technologies: ["HTML", "CSS", "JavaScript", "jQuery", "Drupal"],
  },
];
