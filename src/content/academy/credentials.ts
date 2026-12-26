import { COURSE_KEYS, COURSE_LIST, type CourseKey } from "../course-list.ts";

type Style = { color: string; tint: string; topics: [string, string, string] };

const styles: Record<CourseKey, Style> = {
  ENGINEERS: { color: "#2957CC", tint: "#E9EFFF", topics: ["Работа с агентами", "MCP и права", "Проверка кода"] },
  FIRST_FLIGHT: { color: "#077668", tint: "#DCF6EF", topics: ["Постановка задач", "Проверка фактов", "Защита данных"] },
  AI_ENGINEERING: {
    color: "#B4491B",
    tint: "#FFF0E5",
    topics: ["Разметка данных", "Метрики качества", "Оценка затрат"],
  },
  RAG_ENGINEERING: {
    color: "#196C4C",
    tint: "#E2F4E5",
    topics: ["Поиск по базе знаний", "Проверка цитат", "Оценка RAG"],
  },
  PRODUCTION_AGENTS: {
    color: "#6741BA",
    tint: "#EFEAFE",
    topics: ["Права агентов", "Наблюдаемость", "Управление отказами"],
  },
  DESIGNERS: { color: "#AF355F", tint: "#FFEBF2", topics: ["Прототипирование", "Доступность", "Проверка сценариев"] },
};

// Certificates keep the title stored at issuance. An older course with a
// different name gets a neutral style without attributing unverified topics.
export function credentialStyle(title: string) {
  const key = COURSE_KEYS.find((k) => COURSE_LIST[k].title === title);
  return key ? { ...styles[key], key } : { color: "#2957CC", tint: "#E9EFFF", topics: [], key: undefined };
}
