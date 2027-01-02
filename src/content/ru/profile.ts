import type { ProfileModel } from "../types";

export const profile: ProfileModel = {
  name: "Юрий Семененко",
  headline: "Lead Frontend Engineer",
  jobTitle: "Lead Frontend Engineer",
  location: "Краков, Польша · удалённо",
  specialization:
    "Поэтапная модернизация корпоративных платформ, архитектура UI и дизайн-системы, качество разработки.",
  // TODO(owner): Which roles, format (employment/contract), geography and start date are you open to?
  availability: "Доступен для удалённой работы и интересных проектов · открыт к менторингу",
  summary:
    "Более 15 лет разрабатываю и модернизирую веб-приложения. Работаю с React и TypeScript, поэтапно обновляю корпоративные платформы, проектирую переиспользуемые UI-компоненты и улучшаю качество кода. Помогаю разработчикам расти, провожу код-ревью в нескольких командах и внедряю ИИ в процессы разработки с проверками на уровне репозитория.",
  highlights: [
    "15+ лет коммерческой разработки веб-приложений",
    "Повысил производительность legacy-платформы на Ember.js примерно на 20%",
    "Обучил и отменторил более 500 разработчиков за 8 лет преподавания",
    "Создал AI Engineering Workspace с открытым исходным кодом",
  ],
  codeCard: {
    fileName: "profile.ts",
    role: "Lead Frontend Engineer",
    also: "Ментор и тренер",
    location: "Краков, Польша",
    focus: ["React", "Next.js", "TypeScript", "Архитектура"],
  },
  cv: {
    label: "Скачать резюме",
    ariaLabel: "Скачать резюме Юрия Семененко",
    fileUrl: "/files/yuri-semenenko-cv-ru.pdf",
    fileName: "yuri-semenenko-lead-frontend-engineer-cv-ru.pdf",
  },
  cta: {
    contact: "Связаться со мной",
  },
  seo: {
    title: "Юрий Семененко — Lead Frontend Engineer",
    description:
      "Lead Frontend Engineer в Кракове, удалённо. Поэтапная модернизация платформ, архитектура UI, дизайн-системы и качество разработки. React, TypeScript, Next.js.",
    keywords: [
      "Юрий Семененко",
      "Yuri Semenenko",
      "Lead Frontend Engineer",
      "Frontend Architect",
      "Tech Lead",
      "React разработчик",
      "Next.js разработчик",
      "TypeScript разработчик",
      "Frontend Engineer",
      "Frontend Mentor",
      "ментор по Frontend",
      "архитектура фронтенда",
      "Краков",
      "Польша",
    ],
    knowsAbout: [
      "React",
      "TypeScript",
      "Next.js",
      "Фронтенд-архитектура",
      "Дизайн-системы",
      "Поэтапная миграция корпоративных платформ",
      "Модернизация legacy",
      "Developer Experience",
    ],
  },
};
