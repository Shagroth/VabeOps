import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { readTeamSelection, sampleCertificate, teamPath, TEAM_ORDER, WEEKLY_HOURS } from "./team.ts";

test("shared team links preserve the programme and workload in all 24 combinations", () => {
  const paths = new Set<string>();
  for (const course of TEAM_ORDER) {
    for (const hours of WEEKLY_HOURS) {
      const selection = { course, hours };
      const url = new URL(teamPath(selection), "https://kitegrip.com");
      assert.equal(url.pathname, "/teams");
      assert.deepEqual(readTeamSelection(Object.fromEntries(url.searchParams)), selection);
      assert.deepEqual([...url.searchParams.keys()], ["course", "hours"]);
      paths.add(url.href);
    }
  }
  assert.equal(paths.size, 24);
});

test("shared team links ignore extra, duplicate and unsupported values", () => {
  const fallback = { course: "ENGINEERS", hours: 4 };
  assert.deepEqual(readTeamSelection({}), fallback);
  for (const hours of ["0", "-2", "6.0", "8h", "06", " 6", "NaN", ["2", "8"]]) {
    assert.deepEqual(readTeamSelection({ course: ["DESIGNERS", "ENGINEERS"], hours }), fallback);
  }
  assert.deepEqual(readTeamSelection({ course: "constructor", hours: "2" }), { ...fallback, hours: 2 });
  assert.equal(
    teamPath(readTeamSelection({ course: "DESIGNERS", campaign: "a", hours: "8", redirect: "b" })),
    "/teams?course=DESIGNERS&hours=8",
  );
});

test("each course has a distinct, full-size certificate sample outside the issuance route", () => {
  const previews = new Set<string>();
  for (const course of TEAM_ORDER) {
    const path = sampleCertificate(course);
    assert.match(path, /^\/teams\/[a-z]+-sample\.png$/);
    const file = readFileSync("public" + path);
    assert.equal(file.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
    assert.equal(file.readUInt32BE(16), 1684);
    assert.equal(file.readUInt32BE(20), 1190);
    previews.add(path);
  }
  assert.equal(previews.size, TEAM_ORDER.length);
});
