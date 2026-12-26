import { strict as assert } from "node:assert";
import { test } from "node:test";
import { readDraft, sameAssignment, textFields, withinLimits } from "./assignment-draft.ts";
import { mergeArtifactIntoContent } from "./artifact-bridge.ts";

test("submission drafts restore only text, never visibility or review consent", () => {
  const raw = JSON.stringify({
    version: "v1",
    values: { content: "Моя версия", task: "Цель", verification: 3, publish: true, allowAgent: true },
  });
  const draft = readDraft(raw)!;
  assert.equal(draft.version, "v1");
  assert.deepEqual(draft.values, textFields({ content: "Моя версия", task: "Цель" }));
  assert.equal(readDraft(raw, true)?.values.task, "");
  assert.equal(readDraft("{"), null);
  assert.equal(readDraft("null"), null);
  assert.equal(readDraft('{"version":"no-values"}'), null);
  assert.equal(sameAssignment(draft.values, textFields({ content: "Моя версия" })), false);
});

test("large transfers preserve the entire text and block submission until it fits", () => {
  const valid = textFields({ content: "ф".repeat(12000), verification: "р".repeat(2000) });
  assert.ok(withinLimits(valid));
  assert.ok(!withinLimits({ ...valid, verification: valid.verification + "!" }));
  const merged = mergeArtifactIntoContent(valid.content, "конец");
  assert.ok(merged.startsWith(valid.content) && merged.endsWith("конец"));
  assert.ok(!withinLimits({ ...valid, content: merged }));
});
