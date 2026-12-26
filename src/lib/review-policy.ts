import type { RubricCriterion } from "./homework-scoring.ts";

export function validAgentScores(
  scores: readonly number[],
  rubric: readonly RubricCriterion[],
  passScore: number,
  status: "ACCEPTED" | "NEEDS_REVISION",
) {
  if (scores.length !== rubric.length) return false;
  if (!rubric.length) return true;
  if (!scores.every((n, i) => Number.isInteger(n) && n >= 0 && n <= rubric[i].points)) return false;
  return status === "NEEDS_REVISION" || scores.reduce((a, b) => a + b, 0) >= passScore;
}
