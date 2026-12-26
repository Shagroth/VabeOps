import { test } from "node:test";
import { strict as assert } from "node:assert";
import { parseReview } from "./manual-review.ts";

const rubric = [
  { label: "Решение", points: 4 },
  { label: "Проверка", points: 6 },
];
function data(...scores: string[]) {
  const post = new FormData();
  post.set("intent", "accept");
  post.set("comment", "  Отлично  ");
  scores.forEach((v, i) => post.set("score-" + i, v));
  return post;
}
test("A mentor may use an unscored decision or the entire rubric", () => {
  assert.deepEqual(parseReview(data(), rubric, 7), { status: "ACCEPTED", comment: "Отлично", scores: null });
  assert.deepEqual(parseReview(data("2", "5"), rubric, 7), { status: "ACCEPTED", comment: "Отлично", scores: [2, 5] });
  assert.deepEqual(parseReview(data("0", "0"), [], 0), { status: "ACCEPTED", comment: "Отлично", scores: null });
});
test("Reject ambiguous intents, partial, low and out of bounds grades without losing the draft", () => {
  for (const post of [new FormData(), data(""), data("4"), data("1", "5"), data("2.5", "5"), data("1", "7")]) {
    if (post.has("intent") && post.get("score-0") === "") post.set("score-1", "5");
    assert.ok("error" in parseReview(post, rubric, 7));
  }
  const revise = data("2", "3");
  revise.set("intent", "revise");
  assert.deepEqual(parseReview(revise, rubric, 7), { status: "NEEDS_REVISION", comment: "Отлично", scores: [2, 3] });
});
