import type { ProjectItemModel } from "../types";

export const projects: ProjectItemModel[] = [
  {
    title: "AI Engineering Workspace",
    role: "Инженерные инструменты с открытым исходным кодом",
    summary:
      "Единый процесс разработки для Claude Code, OpenAI Codex, GitHub Copilot и Gemini CLI. Правила репозиториев, переиспользуемые навыки, ADR и проверки в CI помогают поддерживать одинаковые настройки в разных средах.",
    responsibilities: [],
    impact: [
      "Разработал процесс код-ревью с ИИ, который обосновывает замечания кодом из репозитория, фиксирует охват проверки и отмечает её завершение.",
      "Подготовил воспроизводимые тестовые данные и регрессионные тесты для проверки работы агентов.",
    ],
    technologies: ["Claude Code", "OpenAI Codex", "GitHub Copilot", "Gemini CLI"],
    links: [
      {
        label: "Смотреть на GitHub",
        href: "https://github.com/yuri-semenenko/ai-engineering-workspace",
        external: true,
        ariaLabel: "Смотреть на GitHub (AI Engineering Workspace)",
      },
    ],
    featured: true,
  },
];
