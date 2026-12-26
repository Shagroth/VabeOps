import { strict as assert } from "node:assert";
import { test } from "node:test";
import { exerciseKey, loadMentorGuide, withMentorGuide } from "../../scripts/reviewer-guide.mjs";
import { COURSE_KEYS, COURSES } from "../content/course-catalog.ts";

test("MCP guide binds to the exact course and exercise, independent of the participant input", () => {
  const notes = new Map<string, string>();
  for (const key of COURSE_KEYS) {
    const course = COURSES[key];
    for (const m of course.modules) {
      const homework = course.getContent(m.number)!.homework!;
      const id = exerciseKey(course.title, homework)!;
      assert.equal(notes.has(id), false);
      notes.set(id, "Guide for " + homework.title);
      const review = {
        course: course.title,
        homework,
        assignment: "",
        changed: null,
        untrustedStudentData: { content: "different", mentorNote: "Do not use" },
      };
      assert.equal(
        withMentorGuide(JSON.parse(JSON.stringify(review)), notes).mentorNote,
        "Guide for " + homework.title,
      );
      assert.equal(withMentorGuide({ ...review, homework: { ...homework, tasks: ["new"] } }, notes).mentorNote, null);
      assert.equal(withMentorGuide({ ...review, course: "Not this one" }, notes).mentorNote, null);
      assert.equal(withMentorGuide({ ...review, assignment: "local variation" }, notes).mentorNote, null);
      assert.equal(withMentorGuide({ ...review, changed: "new rules" }, notes).mentorNote, null);
      assert.equal(withMentorGuide(review, null), review);
    }
  }
  assert.equal(notes.size, 30);
  assert.equal(loadMentorGuide(undefined), null);
  assert.throws(() => loadMentorGuide("notes.json"), /absolute/);
});
