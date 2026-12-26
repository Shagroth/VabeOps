import { test } from "node:test";
import { strict as assert } from "node:assert";
import { meetingUrl, plural, schoolDay, schoolTime, timeline } from "./school.ts";

test("Meeting times keep the same Tbilisi clock on UTC hosts and reject invalid dates", () => {
  assert.equal(schoolTime("2027-01-01T01:45")?.toISOString(), "2026-12-31T21:45:00.000Z");
  assert.equal(schoolTime("2027-02-29T20:00"), null);
  assert.equal(schoolTime("2027-03-01T24:30"), null);
  assert.equal(schoolTime("2027-01-01"), null);
  assert.equal(schoolDay(new Date("2026-12-31T20:00:00Z")), "2027-01-01");
});

test("Application and submission series cover seven inclusive school days", () => {
  const now = new Date("2027-01-01T16:00Z");
  const data = timeline(
    now,
    [new Date("2026-12-25T19:59Z"), new Date("2026-12-25T20:00Z"), new Date("2026-12-31T20:00Z")],
    [now, now],
  );
  assert.equal(data.length, 7);
  assert.deepEqual(
    data.map((d) => d.applications),
    [1, 0, 0, 0, 0, 0, 1],
  );
  assert.deepEqual(
    data.map((d) => d.submissions),
    [0, 0, 0, 0, 0, 0, 2],
  );
});

test("Meeting links use HTTPS and contain no embedded user information", () => {
  assert.equal(meetingUrl(" https://meet.example.org/room "), "https://meet.example.org/room");
  for (const value of ["", "bad link", "http://example.org/", "https://a:b@example.org"])
    assert.equal(meetingUrl(value), null);
});

test("Dashboard counters decline Russian nouns correctly", () => {
  assert.deepEqual(
    [0, 1, 3, 10, 11, 12, 14, 21, 32, 106, 111].map((n) => plural(n, "a", "b", "c")),
    ["c", "a", "b", "c", "c", "c", "c", "a", "b", "c", "c"],
  );
});
