import assert from "node:assert/strict";
import test from "node:test";
import { resumeLesson } from "./lesson-progress.ts";

test("a pending advance, back or reset survives a reload before the save", () => {
  for (const [server, step, maxStepReached] of [[0, 1, 1], [2, 1, 2], [1, 0, 0]]) {
    const draft = { step, maxStepReached, pendingStep: step };
    assert.deepEqual(resumeLesson(7, server, draft), { step, maxStepReached });
    assert.deepEqual(resumeLesson(7, step, draft), { step, maxStepReached });
  }
});

test("server progress wins after a save or on another device, including old drafts", () => {
  assert.deepEqual(resumeLesson(7, 3), { step: 3, maxStepReached: 3 });
  assert.deepEqual(resumeLesson(7, 1, { step: 4, maxStepReached: 5 }), { step: 1, maxStepReached: 5 });
  assert.equal(resumeLesson(7, 2, { step: 3, pendingStep: 1 }).step, 2);
  assert.equal(resumeLesson(7, undefined, { step: 3 }).step, 3);
});

test("malformed local and server cursors cannot point outside the lesson", () => {
  for (const step of [-1, 1.5, 7, NaN, Infinity]) {
    const draft = { step, pendingStep: step, maxStepReached: step };
    assert.deepEqual(resumeLesson(7, step, draft), { step: 0, maxStepReached: 0 });
    assert.equal(resumeLesson(7, 4, draft).step, 4);
  }
  assert.equal(resumeLesson(7, 2, { step: "4", pendingStep: "4" }).step, 2);
});
