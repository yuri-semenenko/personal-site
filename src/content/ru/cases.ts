import type { EngineeringCaseModel } from "../types";

const AIWS = "https://github.com/yuri-semenenko/ai-engineering-workspace";

export const cases: EngineeringCaseModel[] = [
  {
    id: "case-stonex",
    title: "Поэтапная миграция работающего финтех-фронтенда на React и Next.js",
    organization: "StoneX Group Inc.",
    periodLabel: "Ноябрь 2024 — настоящее время",
    summary:
      "Legacy-фронтенд должен продолжать работать, поэтому я помогаю поэтапно переводить его на React, Next.js и TypeScript.",
    // TODO(owner): Is "publicly listed" acceptable? The site said NYSE-listed, but public filings show Nasdaq, so no exchange is named.
    // TODO(owner): What drove the move off Sitecore, .NET and Preact (performance, hiring, velocity, cost)? How do the old and new stacks coexist in production? How large is the legacy surface and what share is migrated?
    context: [
      "Бизнес-критичная финтех-платформа институционального брокера, акции которого торгуются на бирже.",
      "Фронтенд работал на Sitecore, .NET, JavaScript и Preact. Целевой стек: React, Next.js и TypeScript.",
      "Legacy-система в production не должна ломаться ни на один день, пока идёт миграция.",
      "Фронтенд-инженеры работают более чем в четырёх технических командах в разных офисах и странах. Горизонтальная коммуникация была ограниченной, появлялись дублирование работы и расхождения в стандартах код-ревью.",
    ],
    // TODO(owner): Which alternatives did you weigh (for example a big-bang rewrite, micro-frontends, another framework)? What were the roughly 8 POCs about, and which were rejected and why? Who made the final call on each?
    options: [
      "Я проверял архитектурные варианты на POC и ревьюил реализации в фронтенд-командах.",
      "Моё правило: прежде чем кто-то предложит переписывание, показать, что код можно улучшать постепенно.",
    ],
    // TODO(owner): What did the incremental approach cost (duplication while two stacks coexist, slower migration)? Which guardrails keep the legacy system safe (flags, parity tests, monitoring, rollback)?
    decision: [
      "Стратегия поэтапная: крупные UI-компоненты переезжают со старого стека на React, Storybook и Tailwind CSS.",
      "Я рассматриваю миграцию как два параллельных потока: строить новый стек и поддерживать старый. Если забыть про второй поток, он вернётся инцидентами.",
      "Данные в реальном времени идут через один внутренний клиент поверх Lightstreamer SDK, который используют несколько компонентов.",
      "Я проверяю 2–4 PR в день как обязательный ревьюер, поэтому качество проверяется ещё до мержа.",
    ],
    // TODO(owner): Any measurable result for StoneX (performance, incidents, velocity) or a migration percentage you can state?
    outcome: [
      "Я перенёс на новый стек 10–15 крупных компонентов (skeleton loader'ы, таблицы, составные молекулы). Базовые атомы в это число не входят.",
      "Клиент для Lightstreamer используют несколько компонентов для потоковых данных.",
      "Примерно 5 из примерно 8 POC были защищены и выпущены за шесть месяцев.",
      "Я организую внутреннее сообщество фронтенд-разработчиков, которое объединяет эти команды: обмен паттернами и согласование стандартов код-ревью. Работа продолжается.",
    ],
    // TODO(owner): Can you add a StoneX colleague or manager quote, a sanitised diagram or screenshots? The code is employer code, so nothing public exists.
    evidence: [],
    diagram: {
      caption:
        "Фронтенд поэтапно переходит со Sitecore, .NET и Preact на React и Next.js, пока legacy-система продолжает работать.",
      before: [
        "Фронтенд на Sitecore, .NET, JavaScript и Preact",
        "Legacy-система в production, которая не должна ломаться",
      ],
      after: [
        "Фронтенд на React, Next.js и TypeScript",
        "Компоненты на Storybook и Tailwind CSS",
        "Один клиент Lightstreamer для данных в реальном времени",
        "Legacy продолжает работать во время миграции",
      ],
    },
  },
  {
    id: "case-synder",
    title: "Стандарты фронтенда для четырёх микрофронтендов на разных версиях React",
    organization: "Synder",
    periodLabel: "Ноябрь 2023 — Сентябрь 2024",
    summary:
      "Я задавал стандарты фронтенда в четырёх продуктах через переработку ESLint и предложение по Component Library, не принуждая их к одной версии React.",
    // TODO(owner): Which React versions were in use? How were the four microfrontends composed and deployed? What did "inconsistent component states" mean concretely?
    context: [
      "Synder: финтех B2B SaaS, который автоматизирует бухгалтерские процессы и интеграции с QuickBooks, Xero и платёжными сервисами.",
      "Я работал в четырёх микрофронтенд-продуктах на разных версиях React, с несогласованными состояниями компонентов и разным уровнем реализации.",
      "Общей UI-библиотеки не было.",
      "Продукту нужны были и ежедневная поставка, и долгосрочная консолидация стандартов фронтенда.",
    ],
    // TODO(owner): What did the research step compare (adopt an existing library vs build a custom one, and which ones)? Which alternatives were considered for the lint setup?
    options: [
      "Принудить четыре продукта к одной версии React или оставить каждый на своей.",
      "Моя позиция: Storybook документирует уже принятое решение, а дизайн-система это договорённость между фронтендом, дизайном и продуктом.",
    ],
    // TODO(owner): What did stricter lint rules cost (noise, migration of existing code, autofix rollout)? What did the library deliberately defer?
    decision: [
      "Я оставил каждый продукт на своей версии React и стандартизировал постепенно, сочетая это с поставкой функций.",
      "Я провёл переработку ESLint от начала до конца: автоматическая сортировка импортов и более строгие правила валидации.",
      "Я довёл предложение по Component Library до конца: исследование, питч руководству, согласование с дизайн-командой и первые демо-компоненты.",
    ],
    // TODO(owner): What baseline and method sit behind the 30–40% review-cycle figure? Did the library continue after Sep 2024, and how many demo components exist?
    outcome: [
      "Переработка ESLint сократила цикл ревью PR примерно на 30–40%.",
      "Руководство приняло предложение по Component Library.",
      "Я наладил рабочий канал с дизайн-командой и реализовал первые демо-компоненты.",
    ],
    // TODO(owner): Can a sanitised proposal outline or the ESLint rule list be shown as an artifact?
    evidence: [{ label: "Рекомендация Uladzislau Karotki (Synder) о работе над стандартами фронтенда (см. «Отзывы»)" }],
    diagram: {
      caption:
        "Четыре микрофронтенд-продукта на разных версиях React получают более строгий ESLint и предложение по Component Library без принудительной унификации React.",
      before: [
        "Четыре микрофронтенд-продукта",
        "Разные версии React",
        "Несогласованные состояния компонентов",
        "Нет общей UI-библиотеки",
      ],
      after: [
        "Более строгие правила ESLint и автоматическая сортировка импортов",
        "Предложение по Component Library одобрено руководством",
        "Первые демо-компоненты и рабочий канал с дизайном",
        "Без принудительной унификации версий React",
      ],
    },
  },
  {
    id: "case-monterosa",
    title: "Постепенный переход с Ember.js на React и переработка дизайн-системы",
    organization: "Monterosa",
    periodLabel: "Январь 2019 — Сентябрь 2023",
    summary:
      "Я улучшал legacy-платформу на Ember.js через рефакторинг, переработку дизайн-системы и постепенную миграцию на React, без полного переписывания.",
    // TODO(owner): How large was the team and which Ember version ran? What drove the new visual language? How did Ember and React modules interoperate, and what was the slow-build baseline and build tool?
    context: [
      "Monterosa делает продукты для вовлечения аудитории в спорте и медиа: интерактивные опросы, прогнозы и live-события. Я работал над ядром платформы, которая работает с данными в реальном времени.",
      "Платформа была legacy-кодовой базой на Ember.js с несогласованным UI и медленной сборкой.",
      "Команде нужны были и модернизация с Ember на React, и единое направление для UI.",
      "В одном продукте сосуществовали Ember.js, React, TypeScript, SCSS, Handlebars, CoffeeScript и Zustand.",
    ],
    // TODO(owner): Which alternatives were actually weighed (full rewrite, an Ember upgrade path, another framework)? Who proposed incremental over rewrite, and why Zustand for state?
    options: [
      "Альтернативой постепенной миграции было крупное переписывание.",
      "Моё правило: большие переписывания это скорее организационные проекты, чем инженерные, поэтому сначала я показываю, что код можно улучшать постепенно.",
    ],
    // TODO(owner): What did running Ember, Handlebars, CoffeeScript and React side by side cost? How was visual regression handled, and what was the coverage policy for legacy code?
    decision: [
      "Я рефакторил legacy-код на Ember.js ради производительности и удобства поддержки.",
      "Я писал новые React-модули и встраивал их в приложение в ходе постепенной миграции.",
      "Я отвечал за переработку дизайн-системы под новый визуальный стиль параллельно с миграцией на React.",
      "Для новых React-модулей я писал unit-тесты на Jest и React Testing Library и проводил код-ревью.",
    ],
    // TODO(owner): How was the 20% measured, and on which metric (load time, render, build)? What were the build times before and after, and how much Ember code moved to React?
    outcome: [
      "Точечная оптимизация и рефакторинг повысили производительность legacy-кодовой базы на Ember.js примерно на 20%.",
      "Дизайн-система полностью переработана под новый визуальный стиль.",
      "Структура файлов компонентов стала лучше, сборка проекта ускорилась.",
      "Покрытие новых React-модулей unit-тестами достигло 80–85% и выше.",
    ],
    // TODO(owner): Can sanitised screenshots or diagrams of the design system be shown?
    evidence: [
      {
        label:
          "Рекомендация Egor Lynko (Engineering Lead, Monterosa) о трансформации интерфейса платформы (см. «Отзывы»)",
      },
      { label: "Рекомендация Igor Loboda (CTO, Monterosa) о работе с Ember.js и React (см. «Отзывы»)" },
    ],
    diagram: {
      caption:
        "Платформа на Ember.js рефакторится и получает новую дизайн-систему, пока React-модули добавляются постепенно.",
      before: ["Legacy-кодовая база на Ember.js", "Несогласованный UI", "Медленная сборка проекта"],
      after: [
        "Рефакторинг Ember.js, примерно на 20% быстрее",
        "Дизайн-система под новый визуальный стиль",
        "Новые React-модули с покрытием unit-тестами 80–85% и выше",
        "Лучше структура файлов и быстрее сборка",
      ],
    },
  },
];

export const aiWorkspaceCase: EngineeringCaseModel = {
  id: "case-ai-engineering-workspace",
  title: "AI Engineering Workspace: единый процесс для четырёх ИИ-инструментов разработки",
  organization: "Open-source проект",
  periodLabel: "Июль 2026 — настоящее время",
  summary:
    "Один канон, сгенерированные зеркала и проверки дрейфа в CI поддерживают единый инженерный процесс в Claude Code, OpenAI Codex, GitHub Copilot и Gemini CLI.",
  context: [
    "Корпоративные инженеры редко выбирают ИИ-ассистента сами и часто пользуются несколькими.",
    "Каждому инструменту нужна конфигурация в своём месте и формате, поэтому промпты под каждый инструмент расходятся, как только правишь один из них.",
    "Каждая папка инструмента должна работать отдельно, без этапа сборки, а установщики должны работать в Windows.",
    "В репозитории не должно быть имён работодателей и клиентов и личных путей.",
  ],
  options: [
    "Поддерживать конфиг каждого инструмента вручную или сделать симлинк одного файла в каждое место. Я отказался от обоих: первый незаметно расходится, второй ломается на разных путях и форматах (ADR-0001).",
    "Генерировать зеркала при установке или требовать этап сборки. Я отказался от обоих: папку codex нельзя было бы скопировать отдельно, а сборка добавляет зависимость от toolchain (ADR-0002).",
    "Генерировать CLAUDE.md из AGENTS.md или сделать на него симлинк. Я отказался от генерации, потому что импорт в одну строку не может разойтись, и от симлинков, потому что в Windows они требуют права администратора или Developer Mode (ADR-0014).",
    "Отдельный слой оркестрации код-ревью, который только формирует отчёт, с контрактами циклов и лестницей автономности. Я отказался: он дублировал существующие навыки, не имел способа вызова, а стоимость проверки была несоразмерной (ADR-0011).",
  ],
  decision: [
    "Один канон, зафиксированные в репозитории сгенерированные зеркала и проверка в CI, которая падает при расхождении. Я принимаю две цены: сгенерированные файлы в системе контроля версий и повторную генерацию после каждой правки канона.",
    "Контракт репозитория это корневой AGENTS.md в роли маршрутизатора, а не базы знаний, и CLAUDE.md подключает его одной строкой. Цена: два файла в корне каждого репозитория, и ничто не заставляет целевые репозитории заполнять шаблон.",
    "Код-ревью делится на сбор и оценку: субагенты на более дешёвых моделях собирают доказательства со ссылками file:line, а основная модель выносит решение. Порядок действий остаётся суждением модели: навык может на него указать, но не может его обеспечить.",
    "Списки разрешений и защитные хуки блокируют рискованные действия, например коммиты в ветку по умолчанию. Навыки требуют явного подтверждения перед публикацией комментариев, закрытием тредов и одобрением.",
  ],
  // TODO(owner): Is there measured or anecdotal usage (daily use, time saved, defects caught) you can state, or should the case say there is none?
  outcome: [
    "Навыки, команды или промпты и установщики есть для всех четырёх инструментов, включая PowerShell-версии для Windows.",
    "CI выполняет проверки на раннерах Ubuntu, Windows и macOS и падает при расхождении канона и зеркал, нарушении контракта репозитория и поломке установщиков.",
    "У защитных хуков, проверок и установщиков есть автоматические регрессионные тесты: синтетические события подаются в поставляемые команды хуков, а тесты проверяют решение, которое хук выводит.",
    "Оценка навыков код-ревью это ручной протокол с вымышленными кейсами и ключом ответов. Набор слишком мал, чтобы говорить о статистической значимости.",
  ],
  evidence: [
    { label: "Репозиторий и README", href: AIWS, external: true },
    { label: "Индекс ADR", href: `${AIWS}/blob/main/adr/README.md`, external: true },
    { label: "CI-пайплайн", href: `${AIWS}/blob/main/.github/workflows/ci.yml`, external: true },
    {
      label: "Регрессионные тесты и фикстуры для хуков и установщиков",
      href: `${AIWS}/tree/main/scripts`,
      external: true,
    },
  ],
  diagram: {
    caption:
      "Промпты под каждый инструмент, которые расходятся, заменены одним каноном, сгенерированными зеркалами и проверками CI, падающими при расхождении.",
    before: [
      "Отдельные промпты для каждого ИИ-инструмента",
      "Своё место и формат у каждого инструмента",
      "Копии расходятся после правок",
    ],
    after: [
      "Один канон и зафиксированные сгенерированные зеркала",
      "AGENTS.md как контракт репозитория",
      "Навыки и установщики для четырёх инструментов",
      "Проверки CI на раннерах Ubuntu, Windows и macOS",
    ],
  },
};
