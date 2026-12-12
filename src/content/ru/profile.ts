import type { ProfileModel } from "../types";

export const profile: ProfileModel = {
  name: "Юрий Семененко",
  headline: "Lead Frontend Engineer — React, TypeScript и архитектура фронтенда",
  jobTitle: "Lead Frontend Engineer",
  location: "Краков, Польша",
  summary:
    "Более 15 лет разрабатываю и модернизирую веб-приложения. Работаю с React и TypeScript, поэтапно обновляю корпоративные платформы, проектирую переиспользуемые UI-компоненты и улучшаю качество кода. Помогаю разработчикам расти, провожу код-ревью в нескольких командах и внедряю ИИ в процессы разработки с проверками на уровне репозитория.",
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
    fileUrl: "/files/yuri-semenenko-lead-frontend-engineer-cv-ru.pdf",
    fileName: "yuri-semenenko-lead-frontend-engineer-cv-ru.pdf",
  },
  cta: {
    contact: "Связаться со мной",
    experience: "Смотреть опыт",
  },
  seo: {
    title: "Юрий Семененко — Lead Frontend Engineer",
    description:
      "Lead Frontend Engineer в Кракове с опытом более 15 лет. React, TypeScript, архитектура фронтенда и модернизация корпоративных веб-платформ.",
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
  },
};
