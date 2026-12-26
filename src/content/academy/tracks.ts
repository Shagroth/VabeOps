import type { CourseContent, CourseDefinition, ScoringCriterion } from "../course-catalog.ts";
import { COURSE_LIST, type CourseKey } from "../course-list.ts";
import aie1 from "./aie/module-1.ts";
import aie2 from "./aie/module-2.ts";
import aie3 from "./aie/module-3.ts";
import aie4 from "./aie/module-4.ts";
import aie5 from "./aie/module-5.ts";
import rag1 from "./rag/module-1.ts";
import rag2 from "./rag/module-2.ts";
import rag3 from "./rag/module-3.ts";
import rag4 from "./rag/module-4.ts";
import rag5 from "./rag/module-5.ts";
import ops1 from "./ops/module-1.ts";
import ops2 from "./ops/module-2.ts";
import ops3 from "./ops/module-3.ts";
import ops4 from "./ops/module-4.ts";
import ops5 from "./ops/module-5.ts";
import design1 from "./design/module-1.ts";
import design2 from "./design/module-2.ts";
import design3 from "./design/module-3.ts";
import design4 from "./design/module-4.ts";
import design5 from "./design/module-5.ts";

type TrackKey = Exclude<CourseKey, "ENGINEERS" | "FIRST_FLIGHT">;

function track(
  key: TrackKey,
  lessons: CourseContent[],
  scoring: ScoringCriterion[],
  scoringNote: string,
  submissionHint: string,
): CourseDefinition {
  return {
    key,
    ...COURSE_LIST[key],
    modules: lessons.map((l) => l.summary),
    publicModules: [1, 2],
    scoring,
    passScore: 14,
    scoringNote,
    submissionHint,
    tasksTitle: "План работы",
    getContent(number) {
      return lessons.find((l) => l.summary.number === number) ?? null;
    },
  };
}

export const academyTracks = {
  AI_ENGINEERING: track(
    "AI_ENGINEERING",
    [aie1, aie2, aie3, aie4, aie5],
    [
      {
        points: 5,
        label: "Задача и данные",
        detail: "Понятно, какое решение принимается, на каких примерах и с какими ограничениями.",
      },
      {
        points: 6,
        label: "Результат и расчёты",
        detail: "Есть работающая проверка или таблица с воспроизводимыми формулами и исходными числами.",
      },
      {
        points: 5,
        label: "Ошибки и сравнение",
        detail: "Видно, как изменилось решение при другом условии. Разобран хотя бы один неудачный случай.",
      },
      {
        points: 4,
        label: "Вывод",
        detail: "Предложенное действие следует из результата. Указано, какие данные могут изменить вывод.",
      },
    ],
    "Для проверки достаточно воспроизводимой таблицы или небольшого скрипта. Учебные результаты пометь отдельно от наблюдений в своей системе.",
    "Приложи ссылку на расчёты или вставь таблицу с пояснениями и разбором решения.",
  ),
  RAG_ENGINEERING: track(
    "RAG_ENGINEERING",
    [rag1, rag2, rag3, rag4, rag5],
    [
      {
        points: 6,
        label: "Воспроизводимость",
        detail: "Даны входные данные, способ повторить проверку и фактический результат.",
      },
      {
        points: 5,
        label: "Основания ответа",
        detail: "Показано, почему источник применим, откуда взята информация и что делать при нехватке оснований.",
      },
      {
        points: 5,
        label: "Испытания",
        detail: "Присутствуют положительные и отрицательные случаи. Счётчики согласованы с эталоном.",
      },
      {
        points: 4,
        label: "Анализ",
        detail: "Установлена причина ошибки, указан предел метода и предложено следующее испытание.",
      },
    ],
    "Для каждого важного вывода укажи запрос, версию документа и наблюдаемый результат. Проверь все обязательные сценарии задания.",
    "Приложи ссылку на решение или вставь материалы с результатами прогона и разбором ошибок.",
  ),
  PRODUCTION_AGENTS: track(
    "PRODUCTION_AGENTS",
    [ops1, ops2, ops3, ops4, ops5],
    [
      { points: 5, label: "Управление", detail: "Явно заданы этапы, входы, полномочия и условия остановки." },
      {
        points: 6,
        label: "Проверки отказов",
        detail: "Воспроизведены сбои. Итоговое состояние и количество действий соответствуют ограничениям.",
      },
      {
        points: 5,
        label: "Наблюдаемость",
        detail: "Поведение восстанавливается по событиям и измерениям без передачи секретов.",
      },
      { points: 4, label: "Решение о запуске", detail: "Разобраны риск, способ восстановления и критерий пересмотра." },
    ],
    "Проводим опыты на локальной имитации без доступа к рабочим сервисам. Оцениваем наблюдаемое поведение и обоснование решений.",
    "Приложи учебный сценарий, обезличенный журнал прогона и короткое объяснение решения.",
  ),
  DESIGNERS: track(
    "DESIGNERS",
    [design1, design2, design3, design4, design5],
    [
      {
        points: 5,
        label: "Потребность человека",
        detail: "У решения есть наблюдаемая причина. Исходные сведения отделены от предположений.",
      },
      {
        points: 5,
        label: "Сценарий и макет",
        detail: "Показан путь к цели и существенные состояния. Вариант можно рассмотреть или воспроизвести.",
      },
      {
        points: 6,
        label: "Проверка",
        detail: "Приведены способ проверки, наблюдение, найденная проблема и изменение после него.",
      },
      {
        points: 4,
        label: "Обоснование",
        detail: "Понятно, какие варианты рассматривались, что предложил ИИ и что решил автор.",
      },
    ],
    "Оцениваем логику, проверяемость и удобство решения. Можно использовать любой редактор. Условные прогоны и реальные наблюдения пометь отдельно.",
    "Приложи ссылку на доступный для просмотра макет или вставь описание экранов и результаты проверки.",
  ),
} satisfies Record<TrackKey, CourseDefinition>;
