import { COURSE_LIST, type CourseKey } from "../content/course-list.ts";
import { DECISION_FIELD_LABELS } from "./decision-field-labels.ts";

export type AcceptedWork = {
  weekNumber: number;
  title: string;
  version: {
    content: string;
    task?: string | null;
    approach?: string | null;
    rejectedAlternative?: string | null;
    verification?: string | null;
    riskOrLimit?: string | null;
    revisitCondition?: string | null;
    conditionsResponse?: string | null;
  };
};

// Student-entered Markdown is quoted as literal text. In particular an
// embedded image or HTML in the exercise must not be loaded by a reader.
function literal(s: string) {
  return s
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => "    " + line)
    .join("\n");
}

export function portfolio(course: CourseKey, work: readonly AcceptedWork[]) {
  const card = COURSE_LIST[course];
  const parts = [
    "# Мои работы · " + card.title,
    "KiteGrip · [Программа курса](https://kitegrip.com" + card.path + ")",
    "## Проект курса",
    card.project,
    "Личная копия принятых работ. Перед тем как делиться, проверь текст, ссылки и права доступа. Данные профиля и сообщения наставника не добавлены.",
  ];
  for (const { weekNumber, title, version } of work) {
    parts.push(
      "---",
      "## Модуль " + String(weekNumber).padStart(2, "0"),
      literal(title),
      "### Результат",
      literal(version.content),
    );
    for (const [field, label] of Object.entries(DECISION_FIELD_LABELS)) {
      const value = version[field as keyof AcceptedWork["version"]];
      if (value?.trim()) parts.push("### " + label, literal(value));
    }
  }
  return parts.join("\n\n") + "\n";
}
