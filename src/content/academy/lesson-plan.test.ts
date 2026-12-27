import assert from "node:assert/strict";
import test from "node:test";
import { COURSES, COURSE_KEYS } from "../course-catalog.ts";
import { orderLessonChoices } from "../../lib/lesson-choices.ts";
import { teamPlan } from "./team.ts";

test("all lesson budgets include the steps and show the same practice minutes as the assignment", () => {
  let count = 0;
  for (const key of COURSE_KEYS) {
    const course = COURSES[key];
    for (const item of course.modules) {
      const { prototype, homework, summary } = course.getContent(item.number)!;
      const ref = key + "/" + item.number;
      const { steps, guidedMinutes, practiceMinutes } = prototype;
      const sum = steps.reduce((v, step) => v + step.minutes, 0);
      assert(steps.every((s) => Number.isInteger(s.minutes) && s.minutes > 0), ref);
      assert(sum >= guidedMinutes[0] && sum <= guidedMinutes[1], ref + " · " + sum);
      assert.deepEqual(summary.guidedMinutes, guidedMinutes, ref);
      assert.deepEqual(item.guidedMinutes, guidedMinutes, ref);
      assert.deepEqual(item.practiceMinutes, practiceMinutes, ref);
      assert.deepEqual(summary.practiceMinutes, practiceMinutes, ref);
      assert.deepEqual(homework!.estimatedMinutes, practiceMinutes, ref);
      assert.equal(homework!.moduleNumber, item.number);
      count++;
    }
  }
  assert.equal(count, 30);
  assert.deepEqual(teamPlan(COURSES.FIRST_FLIGHT).hours, [8, 12]);
  assert.deepEqual(teamPlan(COURSES.ENGINEERS).hours, [21, 31]);
  const first = COURSES.ENGINEERS.getContent(1)!.prototype;
  assert.equal(first.steps.find((step) => step.includesHomework)?.id, "lab");
  assert.deepEqual(first.practiceMinutes, [30, 45]);
});

test("choices keep saved IDs and use all positions across the four lessons, including First Flight", () => {
  let count = 0;
  for (const key of COURSE_KEYS) {
    const course = COURSES[key];
    for (const item of course.modules) {
      const { prototype } = course.getContent(item.number)!;
      const steps = prototype.steps;
      const n = steps[1].checkpoint!.options.length;
      const positions = new Set<number>();
      const draft = "example/" + key + "/" + item.number;
      for (const [i, { checkpoint }] of steps.entries()) {
        if (!checkpoint) continue;
        const { options, correctId } = checkpoint;
        const original = structuredClone(options);
        const displayed = orderLessonChoices(checkpoint, draft, i);
        assert.deepEqual(orderLessonChoices(structuredClone(checkpoint), draft, i), displayed);
        assert.deepEqual(options, original);
        assert.deepEqual(displayed.map((v) => v.id).sort(), options.map((v) => v.id).sort());
        assert.equal(displayed.find((v) => v.id === correctId), options.find((v) => v.id === correctId));
        if (i >= 1 && i <= n) positions.add(displayed.findIndex((o) => o.id === correctId));
        count++;
      }
      assert.equal(positions.size, n, draft);
    }
  }
  assert.equal(count, 130);
});
