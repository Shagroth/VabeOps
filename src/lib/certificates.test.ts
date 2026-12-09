import assert from "node:assert/strict";
import { test } from "node:test";
import { CERTIFICATE_MODULE_NUMBERS, countAcceptedCertificateModules } from "./certificates.ts";

const weeks = CERTIFICATE_MODULE_NUMBERS.map((number) => ({
  weekNumber: number,
  courseModuleNumber: number,
  submissions: [{ userId: "engineer" }],
}));

test("counts distinct accepted modules for the participant", () => {
  assert.equal(countAcceptedCertificateModules(weeks, "engineer"), 5);
  assert.equal(countAcceptedCertificateModules(weeks, "another-engineer"), 0);
  assert.equal(countAcceptedCertificateModules([
    ...weeks.slice(0, 4),
    { ...weeks[3], weekNumber: 5 },
    { ...weeks[4], weekNumber: 6, courseModuleNumber: 6 },
  ], "engineer"), 4);
});

test("supports old weeks and gives an explicit course mapping priority", () => {
  const legacy = weeks.map((week) => ({ ...week, courseModuleNumber: null }));
  assert.equal(countAcceptedCertificateModules(legacy, "engineer"), 5);
  assert.equal(countAcceptedCertificateModules([
    ...legacy,
    { weekNumber: 6, courseModuleNumber: 4, submissions: [] },
  ], "engineer"), 4);
});
