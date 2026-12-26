import { parseScores, type RubricCriterion } from "./homework-scoring.ts";

export type Verdict = "ACCEPTED" | "NEEDS_REVISION";
export type ManualReview =
  | { error: string }
  | {
      status: Verdict;
      comment: string;
      scores: number[] | null;
    };

export function parseReview(form: FormData, rubric: readonly RubricCriterion[], passScore: number): ManualReview {
  const intent = form.get("intent");
  if (intent !== "accept" && intent !== "revise") return { error: "Выбери решение по работе." };
  const status = intent === "accept" ? "ACCEPTED" : "NEEDS_REVISION";
  const comment = String(form.get("comment") ?? "").trim();
  if (comment.length > 12000) return { error: "Сократи комментарий до 12 000 знаков." };
  const raw = Object.fromEntries(rubric.map((_, i) => [String(i), form.get("score-" + i)]));
  const score = parseScores(rubric, raw);
  if (score.kind === "invalid") return { error: score.error };
  if (score.kind === "complete") {
    if (!score.scores.every(Number.isInteger)) return { error: "Для каждого критерия нужны целые баллы." };
    if (status === "ACCEPTED" && score.total < passScore)
      return { error: `Итого ${score.total}. Для зачёта нужно ${passScore}. Проверь баллы или отправь на доработку.` };
  }
  return { status, comment, scores: score.kind === "complete" ? score.scores : null };
}
