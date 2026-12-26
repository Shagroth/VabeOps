// Public metadata only. Lessons, answers and homework stay on the server
// until a module passes its access check. Keys match Prisma's CourseKey.
export const COURSE_KEYS = [
  "ENGINEERS",
  "FIRST_FLIGHT",
  "AI_ENGINEERING",
  "RAG_ENGINEERING",
  "PRODUCTION_AGENTS",
  "DESIGNERS",
] as const;
export type CourseKey = (typeof COURSE_KEYS)[number];

export type CourseCard = {
  title: string;
  audience: string;
  path: string;
  art: "engineering" | "flight" | "aie" | "rag" | "ops" | "design";
  illustration: string;
  level: "Старт" | "Практика" | "Продвинутый";
  focus: string;
  promise: string;
  project: string;
  needs: string;
};

export const COURSE_LIST: Record<CourseKey, CourseCard> = {
  ENGINEERS: {
    title: "KiteGrip for Engineers",
    audience: "для разработчиков и инженеров",
    path: "/demo-course",
    art: "engineering",
    illustration: "Поезд на подвесном мосту между двумя скалами",
    level: "Практика",
    focus: "Поручать задачи агенту",
    promise:
      "Пройди путь от первой задачи для агента до изменения API. Настрой контекст, инструменты и границы, проверь результат сам.",
    project: "Изменение API с тестами и сравнением двух подходов к работе агентов",
    needs:
      "Знакомство с Git, терминалом и тестами. В комплекте есть учебный сервис для Node.js 22. Понадобится доступ к ИИ-агенту.",
  },
  FIRST_FLIGHT: {
    title: "First Flight",
    audience: "для новичков, без кода",
    path: "/first-flight",
    art: "flight",
    illustration: "Мятный воздушный шар поднимается над островом",
    level: "Старт",
    focus: "Освоить ИИ с нуля",
    promise: "Научись ставить задачи, проверять ответы и собирать собственные приёмы для повседневной работы с ИИ.",
    project: "Повторяемый рабочий процесс с проверкой результата",
    needs: "Браузер, текстовый редактор и доступ к любому чату с ИИ.",
  },
  AI_ENGINEERING: {
    title: "AI Engineering",
    audience: "для разработчиков и аналитиков",
    path: "/learn/ai-engineering",
    art: "aie",
    illustration: "Лабораторные весы с двумя чашами на персиковом острове",
    level: "Практика",
    focus: "Измерять качество ИИ",
    promise:
      "Спроектируй помощника для службы поддержки. Сравни его с простым правилом и выясни, какие ошибки обойдутся дороже всего.",
    project: "Прототип маршрутизации обращений с тестовой выборкой, бюджетом и решением о запуске",
    needs: "Понимание таблиц и JSON. Расчёты можно повторить в браузере или в своём коде.",
  },
  RAG_ENGINEERING: {
    title: "RAG Engineering",
    audience: "для инженеров и команд знаний",
    path: "/learn/rag-engineering",
    art: "rag",
    illustration: "Лупа над раскрытой книгой в островной библиотеке",
    level: "Продвинутый",
    focus: "Искать в документах",
    promise:
      "Собери поиск по инструкциям дежурной смены. Научи помощника показывать основания для ответа и замечать пробелы в базе знаний.",
    project: "Поиск по базе инструкций с набором запросов, проверкой источников и отказом при нехватке данных",
    needs: "Умение читать таблицы и простой код. Для локальной лаборатории пригодится Node.js 22.",
  },
  PRODUCTION_AGENTS: {
    title: "Production AI Agents",
    audience: "для backend, DevOps и SRE",
    path: "/learn/production-agents",
    art: "ops",
    illustration: "Маяк и станция наблюдения на сиреневом острове",
    level: "Продвинутый",
    focus: "Запускать агентов в работу",
    promise:
      "Собери помощника для разбора инцидентов. Проследи за каждым действием, разыграй отказ инструмента и проведи пробный запуск.",
    project: "Исполняемый сценарий агента с журналом действий, проверкой повторов и планом отката",
    needs: "Базовые знания HTTP, журналов событий и тестов. Для учебного стенда понадобится Node.js 22.",
  },
  DESIGNERS: {
    title: "KiteGrip for Designers",
    audience: "для дизайнеров и продуктовых команд",
    path: "/learn/ai-design",
    art: "design",
    illustration: "Розовая студия дизайна с макетами и палитрой",
    level: "Старт",
    focus: "Проектировать интерфейсы",
    promise:
      "Спроектируй сервис записи на занятия. Используй ИИ для поиска вариантов, найди слабые места макета и подготовь его к разработке.",
    project: "Кликабельный прототип записи с состояниями ошибок, тестом доступности и описанием решений",
    needs: "Любой редактор макетов или бумага для старта. Для прототипа подойдёт редактор с переходами между экранами.",
  },
};

export function isCourseKey(value: unknown): value is CourseKey {
  return typeof value === "string" && (COURSE_KEYS as readonly string[]).includes(value);
}

export function courseForPath(path: string) {
  return COURSE_KEYS.find((key) => COURSE_LIST[key].path === path);
}

export function courseImage(key: CourseKey) {
  return `/academy/${COURSE_LIST[key].art}.webp`;
}
