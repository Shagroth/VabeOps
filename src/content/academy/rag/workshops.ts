import { scene, type Workshop } from "../sim.ts";

const required = [
  [4, 5],
  [8, 9],
  [11, 12],
];
const answerSets = [
  ["A · условие", "B · действие", "C · дубль", "D · исключение"],
  [180, 200, 190, 110],
] as const;

export function fuse(lists: string[][], k: number, depth: number) {
  const scores = new Map<string, number>();
  for (const list of lists) {
    [...new Set(list)].slice(0, depth).forEach((id, i) => scores.set(id, (scores.get(id) ?? 0) + 1 / (k + i + 1)));
  }
  return [...scores].sort(([a, n], [b, m]) => m - n || a.localeCompare(b));
}

export const ragWorkshops: Workshop[] = [
  {
    type: "retrieval",
    title: "Четыре инструкции об оплате",
    goal: "Найди инструкцию для таймаута в рабочей среде payments / prod. Попробуй развернуть исходный порядок. Добейся правильного результата и в прямом, и в обратном порядке.",
    hint: "Посмотри, почему P10 и P12 выигрывают по словам. Примени сразу два ограничения, затем проверь тот же запрос.",
    query: "Таймаут оплаты после релиза",
    answer: "P11",
    documents: [
      {
        id: "P10",
        heading: "Старая памятка",
        current: false,
        service: "payments",
        env: "prod",
        words: "Таймаут оплаты после релиза. Таймаут оплаты. Перейти к инструкции старой версии.",
      },
      {
        id: "P11",
        heading: "Задержка провайдера",
        current: true,
        service: "payments",
        env: "prod",
        words: "Таймаут оплаты. Сопоставить версию релиза и время ответа провайдера.",
      },
      {
        id: "P12",
        heading: "Тестовая оплата",
        current: true,
        service: "payments",
        env: "stage",
        words: "Таймаут оплаты после релиза тестового провайдера. Проверить имитатор.",
      },
      {
        id: "P13",
        heading: "Повторная операция",
        current: true,
        service: "payments",
        env: "prod",
        words: "Двойное списание. Передать дежурному идентификатор операции и историю повторов.",
      },
    ],
  },
  scene(
    {
      title: "Передвигай границу окна",
      goal: "В учебной инструкции 12 строк. Сохрани вместе пары «условие и действие» 4–5, 8–9 и 11–12. В индексе должно оказаться не больше 15 вхождений строк.",
      hint: "Посмотри, какие окна заканчиваются прямо перед второй строкой пары. Добавляй перекрытие постепенно.",
    },
    [
      ["Длина окна", ["3 строки", "4 строки", "5 строк"], 1],
      ["Перекрытие", ["0", "1", "2"]],
    ],
    (i, j) => {
      const size = i + 3;
      const starts: number[] = [];
      for (let start = 1; start <= 12; start += size - j) {
        starts.push(start);
        if (start + size - 1 >= 12) break;
      }
      const groups = starts.map((start) => Array.from({ length: Math.min(13 - start, size) }, (_, n) => start + n));
      const matches = groups.map((g) =>
        required.filter((pair) => pair.every((n) => g.includes(n))).map((pair) => pair.join("–")),
      );
      const covered = new Set(matches.flat()).size;
      const length = groups.flat().length;
      return {
        ok: covered === 3 && length <= 15,
        stats: [
          ["Фрагменты", String(groups.length)],
          ["Пары", covered + " / 3"],
          ["Строки", length + " / 15"],
        ],
        visual: {
          kind: "rank",
          list: groups.map((g, n) => [
            g.join("  ·  "),
            matches[n].length ? "Целиком — " + matches[n].join(", ") : "Полных пар нет",
          ]),
          highlight: groups.filter((_, n) => matches[n].length).map((g) => g.join("  ·  ")),
        },
        report:
          covered < 3
            ? "Часть условий отделилась от действий. Найди разорванную пару."
            : length > 15
              ? "Пары сохранены, но повторяется слишком много строк. Увеличь шаг."
              : "Все три пары сохранились. Сравни затраты с разбиением по естественным разделам.",
      };
    },
  ),
  scene(
    {
      title: "Кто окажется первым в RRF",
      goal: "Список по словам — A, B, D. По смыслу — C, B, A. Нужно вывести B на первое место по сумме 1 / (k + позиция), используя обе выдачи.",
      hint: "На третьем месте у A появляется второй вклад. Проверь, что случится при глубине два.",
    },
    [
      ["Сколько брать из каждого списка", ["1", "2", "3"], 2],
      ["Константа k", ["1", "2", "20"], 1],
    ],
    (i, j) => {
      const k = [1, 2, 20][j];
      const ranking = fuse(
        [
          ["A", "B", "D"],
          ["C", "B", "A"],
        ],
        k,
        i + 1,
      );
      const first = ranking[0][0];
      return {
        ok: first === "B",
        stats: [
          ["Первое место", first],
          ["Кандидаты", String(ranking.length)],
          ["Балл лидера", ranking[0][1].toFixed(3)],
        ],
        visual: {
          kind: "bars",
          bars: ranking.map(([id, score]) => [
            id + " · " + score.toFixed(4),
            Number((score * 1000).toFixed(1)),
            "× 10⁻³",
          ]),
        },
        report:
          i === 1
            ? "Оба вторых места B сохранились, третье место A отброшено. Теперь сравни результат с полными списками."
            : i === 0
              ? "B отсутствует в обоих обрезанных списках. A и C равны, ничью решает порядок ID."
              : "Вклад A с третьего места вернулся. Сравни точные суммы до округления.",
      };
    },
  ),
  scene(
    {
      title: "Упакуй доказательства",
      goal: "Уложись в 500 токенов и сохрани среду, действие и исключение. A задаёт среду, B описывает действие, C пересказывает его, D содержит исключение.",
      hint: "Второй пересказ уже известного действия можно убрать, не потеряв покрытия.",
    },
    [
      ["Первые три фрагмента", ["A + B + C", "A + B", "B + C", "A + C"]],
      ["Включить D", ["Нет", "Да"]],
    ],
    (i, j) => {
      const ids = [
        [0, 1, 2],
        [0, 1],
        [1, 2],
        [0, 2],
      ][i].concat(j ? [3] : []);
      const count = ids.reduce((sum, n) => sum + answerSets[1][n], 0);
      const full = ids.includes(0) && ids.includes(3);
      return {
        ok: full && count <= 500,
        stats: [
          ["Токены", count + " / 500"],
          ["Покрытие", String(1 + Number(ids.includes(0)) + j) + " / 3"],
        ],
        visual: { kind: "bars", bars: ids.map((id) => [answerSets[0][id], answerSets[1][id], "ток."]) },
        report:
          count > 500
            ? "Пакет превышает бюджет. Проверь повторяющиеся части."
            : !full
              ? "Пакет помещается, но не хватает " + (ids.includes(0) ? "исключения." : "среды.")
              : "Доказательств достаточно. Отдельно проверь, что итоговый ответ действительно использует исключение.",
      };
    },
  ),
  scene(
    {
      title: "Оцени составной ответ",
      goal: "Вопрос требует сразу P11 и P13. Сравни две выдачи и выбери минимальную глубину, при которой оба источника попадут в ответ.",
      hint: "Попадание одного документа даёт Hit = 1, но покрывает лишь половину эталона.",
    },
    [
      ["Порядок", ["X · P11 · P13", "P13 · P11 · X"]],
      ["Глубина", ["1", "2", "3"], 0],
    ],
    (i, j) => {
      const top = (i ? ["P13", "P11", "X"] : ["X", "P11", "P13"]).slice(0, j + 1);
      const found = top.filter((id) => id !== "X");
      const rr = found.length ? 1 / (top.indexOf(found[0]) + 1) : 0;
      return {
        ok: found.length === 2 && j === 1,
        stats: [
          ["Hit", found.length ? "1" : "0"],
          ["Recall", String(found.length / 2)],
          ["RR", String(rr)],
        ],
        visual: {
          kind: "rank",
          list: top.map((id) => [
            id,
            id === "X" ? "Чужая тема" : id === "P13" ? "Повторное списание" : "Таймаут оплаты",
          ]),
          highlight: found,
        },
        report:
          found.length < 2
            ? "Среди первых результатов нет полной пары. Один полезный фрагмент не отвечает на обе части вопроса."
            : j === 2
              ? "Ответ возможен. Можно ли сократить контекст ещё на один фрагмент при другом порядке?"
              : "Оба основания на первых двух местах. Ранжирование позволило сократить объём контекста.",
      };
    },
  ),
];
