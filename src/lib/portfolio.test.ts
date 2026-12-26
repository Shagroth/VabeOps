import { strict as assert } from "node:assert";
import { test } from "node:test";
import { portfolio } from "./portfolio.ts";

test("the learner portfolio contains only their written answers as literal text", () => {
  const version = {
    content: "Исходные данные\n![рисунок](https://example.invalid/pixel)\r\n# заголовок",
    task: "Классификация",
    verification: "Матрица ошибок",
    approach: "",
    email: "omitted",
    feedback: "mentor-only",
    scores: [20],
  };
  const result = portfolio("AI_ENGINEERING", [{ weekNumber: 2, title: "Выборка", version }]);
  assert.match(result, /Мои работы · AI Engineering/);
  assert.match(result, /### Проверка\n\n    Матрица ошибок/);
  assert.match(result, /\n    !\[рисунок\]/);
  assert.match(result, /\n    # заголовок/);
  assert.doesNotMatch(result, /omitted|mentor-only|### Подход|undefined|null/);
});
