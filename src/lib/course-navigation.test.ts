import { strict as assert } from "node:assert";
import { test } from "node:test";
import { requestedWithoutAccess, courseChoice, courseLink, selectEnrollment } from "./course-navigation.ts";

const cohorts = [
  { cohort: { id: "recent", course: "DESIGNERS", name: "Январь" } },
  { cohort: { id: "first", course: "ENGINEERS", name: "Декабрь" } },
  { cohort: { id: "old", course: "DESIGNERS", name: "Сентябрь" } },
] as const;

test("An explicit cohort beats course and default priorities, including repeat students", () => {
  assert.equal(selectEnrollment(cohorts, "old", "first"), cohorts[2]);
  assert.equal(selectEnrollment(cohorts, "DESIGNERS", "first"), cohorts[0]);
  assert.equal(selectEnrollment(cohorts, "ENGINEERS"), cohorts[1]);
  assert.equal(courseChoice(cohorts[2]).cohortName, "Сентябрь");
});

test("Selection never adds an enrollment from the URL", () => {
  for (const value of ["x", "FIRST_FLIGHT", undefined, ["old", "first"], "__proto__"]) {
    assert.equal(selectEnrollment(cohorts, value, "first"), cohorts[1]);
    assert.equal(selectEnrollment(cohorts, value), cohorts[0]);
    assert.equal(selectEnrollment([], value), undefined);
  }
});

test("Workspace URLs preserve the view and hash without duplicating the course", () => {
  assert.equal(courseLink("/modules", "abc"), "/modules?course=abc");
  assert.equal(courseLink("/?view=feedback&course=old#review", "b&1"), "/?view=feedback&course=b%261#review");
  assert.equal(courseLink("/stream"), "/stream");
});

test("A public login link to an unavailable programme keeps the intended course", () => {
  assert.equal(requestedWithoutAccess([], "PRODUCTION_AGENTS"), "PRODUCTION_AGENTS");
  assert.equal(requestedWithoutAccess(cohorts, "FIRST_FLIGHT"), "FIRST_FLIGHT");
  for (const requested of ["DESIGNERS", "old", "not-mine", null, ["DESIGNERS"]]) {
    assert.equal(requestedWithoutAccess(cohorts, requested), undefined);
  }
});
