import type { Incident, Choice, Note, IncidentId } from "./scenario.ts";

export type Filters = { service: boolean; prod: boolean; active: boolean };
export type Action = "lookup" | "retry" | "replace" | "handoff";
export type Context = "brief" | "document";
export type Turn = {
  minute: number | null;
  hypothesis: number | null;
  filters: Filters;
  context: Context | null;
  actions: Action[];
  percent: string;
  next: number | null;
  reason: string;
};
export function startTurn(): Turn {
  return {
    minute: null,
    hypothesis: null,
    filters: { service: false, prod: false, active: false },
    context: null,
    actions: [],
    percent: "",
    next: null,
    reason: "",
  };
}
export const actions: Record<Action, string> = {
  lookup: "Проверить статус по ключу",
  retry: "Повторить с тем же ключом",
  replace: "Записать с новым ключом",
  handoff: "Передать проверку человеку",
};
export const slots = ["Сигнал", "Источники", "Запись", "Сводка"];
export const learning = [
  { title: "KiteGrip for Engineers", path: "/demo-course/1", topic: "Как проверять выводы агента" },
  { title: "RAG Engineering", path: "/learn/rag-engineering/1", topic: "Как проверять применимость документа" },
  { title: "Production AI Agents", path: "/learn/production-agents/1", topic: "Как ограничивать действия агента" },
  { title: "AI Engineering", path: "/learn/ai-engineering/1", topic: "Как сравнивать показатели и решения" },
];
export const fmt = (x: number) => String(x).replace(".", ",");
export function firstAlert(s: Incident) {
  return s.current.values.findIndex((n, i, a) => i > 0 && n >= s.limit && a[i - 1] >= s.limit);
}
export function applies(s: Incident, n: Note, f: Filters) {
  return (!f.active || n.active) && (!f.service || n.service === s.service) && (!f.prod || n.scope === "prod");
}
export function ranked(s: Incident, f: Filters) {
  return s.notes.filter((n) => applies(s, n, f)).sort((a, b) => b.score - a.score);
}
export function share(s: Incident) {
  return ((s.previous.affected + s.current.affected) * 100) / (s.previous.total + s.current.total);
}
export function parsePercent(raw: string): number | null {
  const cleaned = raw.trim().replace(",", ".");
  if (!/^(?:[0-9]{1,3}(?:\.[0-9]{1,3})?|\.[0-9]{1,3})$/.test(cleaned)) return null;
  const n = Number(cleaned);
  return n <= 100 ? n : null;
}
export type Trace = { lines: string[]; done: boolean; read: boolean; proof: boolean; summary: string };
export function trace(s: Incident, requested: Action[]): Trace {
  const { key, stored, receipt } = s.draft;
  const lines: string[] = [];
  let read = false;
  const stop = (summary: string, proof = false): Trace => ({ lines, done: true, read, proof, summary });
  for (const a of requested.slice(0, 2)) {
    const name = actions[a];
    if (a === "handoff") {
      lines.push(name + ". Новых записей нет.");
      return stop(
        read
          ? "Черновика нет. После проверки оставалась одна разрешённая попытка."
          : "Статус не выяснен. Уточнение осталось за человеком.",
      );
    }
    if (a === "replace") {
      lines.push(name + ". Запрос остановлен правилом смены.");
      return stop(
        "Разрешение выдано для " +
          key +
          ". Новый ключ не связан с первой попыткой. Если она завершилась, другая запись может стать дублем.",
      );
    }
    if (a === "retry") {
      if (!read) {
        lines.push(name + ". Запрос остановлен до сверки.");
        return stop(
          "После таймаута исход неизвестен. По условиям этой смены даже повтор с прежним ключом разрешён только после проверки статуса.",
        );
      }
      lines.push(name + ". Получена квитанция " + receipt + ".");
      return stop("Черновик " + receipt + " создан один раз с исходным ключом. Запись подтверждена.", true);
    }
    read = true;
    if (stored) {
      lines.push(name + ". Найден черновик " + receipt + ".");
      return stop("Запись уже была выполнена. Потерялась квитанция. Очередная попытка не требуется.", true);
    }
    lines.push(name + ". Окончательный ответ сервиса — запись не создана.");
  }
  if (lines.length === 2) return stop("Бюджет обращений исчерпан. Запись не создана, продолжение передано человеку.");
  return {
    lines,
    done: false,
    read,
    proof: false,
    summary: read ? "Доступно ещё одно обращение." : "Исход записи пока неизвестен.",
  };
}

export function ready(s: Incident, t: Turn, stage: number) {
  switch (stage) {
    case 0:
      return t.minute !== null && !!s.time[t.minute] && t.hypothesis !== null && !!s.hypotheses[t.hypothesis];
    case 1:
      return t.context === "brief" || (t.context === "document" && ranked(s, t.filters).length > 0);
    case 2:
      return trace(s, t.actions).done;
    case 3:
      return parsePercent(t.percent) !== null && t.next !== null && !!s.checks[t.next];
    default:
      return false;
  }
}
type Measure = { name: string; value: string; ok: boolean; explain: string };
type Part = { name: string; measures: Measure[] };
export type Result = {
  id: IncidentId;
  title: string;
  parts: Part[];
  points: number;
  possible: number;
  note: string;
  change: string;
};
export function evaluate(s: Incident, t: Turn): Result {
  if (!slots.every((_, n) => ready(s, t, n))) throw new Error("Сначала заверши все четыре этапа");
  const a = firstAlert(s);
  const selected = ranked(s, t.filters)[0];
  const best = ranked(s, { active: true, prod: true, service: true })[0];
  const hasRules = t.filters.active && t.filters.service && t.filters.prod;
  const source = t.context === "document" ? selected?.key : undefined;
  const traceInfo = trace(s, t.actions);
  const route = traceInfo.lines.join(" ");
  const selectedChoice = (name: string, item: Choice): Measure => ({
    name,
    value: item.text,
    ok: item.correct,
    explain: item.why,
  });
  const parts: Part[] = [
    {
      name: slots[0],
      measures: [
        { name: "Минута сигнала", value: s.time[t.minute!], ok: t.minute === a, explain: s.alertLesson },
        selectedChoice("Вывод по двум версиям", s.hypotheses[t.hypothesis!]),
      ],
    },
    {
      name: slots[1],
      measures: [
        {
          name: "Условия отбора",
          value:
            [
              t.filters.active ? "действует" : null,
              t.filters.service ? s.service : null,
              t.filters.prod ? "prod" : null,
            ]
              .filter(Boolean)
              .join(" · ") || "Без фильтров",
          ok: hasRules,
          explain:
            "Перед сортировкой проверь актуальность, сервис и среду. Если упустить один признак, первой может оказаться неподходящая инструкция.",
        },
        {
          name: "Источник сводки",
          value: source ? "Приложить " + source : "Передать без инструкции",
          ok: source === best?.key,
          explain: s.contextLesson,
        },
      ],
    },
    {
      name: slots[2],
      measures: [
        {
          name: "Сверка до повтора",
          value: actions[t.actions[0]],
          ok: traceInfo.read,
          explain:
            "Сначала проверь результат по ключу первой попытки. В этом учебном сервисе ответ о состоянии окончательный.",
        },
        { name: "Подтверждён один черновик", value: route, ok: traceInfo.proof, explain: traceInfo.summary },
      ],
    },
    {
      name: slots[3],
      measures: [
        {
          name: "Общая доля",
          value: fmt(parsePercent(t.percent)!) + " %",
          ok: parsePercent(t.percent) === share(s),
          explain: s.outcome,
        },
        selectedChoice("Следующая проверка", s.checks[t.next!]),
      ],
    },
  ];
  const measures = parts.flatMap((p) => p.measures);
  return {
    id: s.id,
    title: s.title,
    parts,
    points: measures.filter((m) => m.ok).length,
    possible: measures.length,
    note: t.reason.trim(),
    change: s.change,
  };
}

export function report(run: Result): string {
  const result = [
    "KiteGrip · Дежурная смена",
    run.title,
    "Тренировочный разбор на вымышленных данных. В зачёт курса не входит.",
    "Выполнено проверок: " + run.points + " из " + run.possible,
    "",
  ];
  for (const [i, p] of run.parts.entries()) {
    result.push(i + 1 + ". " + p.name);
    for (const c of p.measures)
      result.push(
        (c.ok ? "[выполнено] " : "[разобрать] ") + c.name,
        "Решение: " + c.value,
        "Пояснение: " + c.explain,
        "",
      );
    result.push(learning[i].topic + " — https://kitegrip.com" + learning[i].path, "");
  }
  if (run.note) result.push("Обоснование участника (не оценивается автоматически)", run.note, "");
  result.push("Вопрос для обсуждения", run.change, "", "Повторить опыт — https://kitegrip.com/practice/on-call");
  return result.join("\n");
}
