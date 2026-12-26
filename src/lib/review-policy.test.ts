import test from "node:test";
import assert from "node:assert/strict";
import { validAgentScores } from "./review-policy.ts";

const rubric = [
  { label: "Результат", points: 4 },
  { label: "Проверка", points: 6 },
];

test("a review with no numeric criteria requires an empty score sheet", () => {
  assert.equal(validAgentScores([], [], 7, "ACCEPTED"), true);
  assert.equal(validAgentScores([2], [], 7, "ACCEPTED"), false);
});

test("agent must not accept below threshold, but can request revision", () => {
  assert.equal(validAgentScores([2, 4], rubric, 7, "ACCEPTED"), false);
  assert.equal(validAgentScores([2, 4], rubric, 7, "NEEDS_REVISION"), true);
  assert.equal(validAgentScores([2, 5], rubric, 7, "ACCEPTED"), true);
});

test("each criterion requires exactly one integer in range", () => {
  for (const scores of [[], [3], [4, 6, 0], [4, 7], [5, 4], [-1, 2], [2.5, 5]]) {
    assert.equal(validAgentScores(scores, rubric, 7, "NEEDS_REVISION"), false);
  }
});
