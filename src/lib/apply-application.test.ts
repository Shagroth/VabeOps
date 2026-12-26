import { test } from "node:test";
import assert from "node:assert/strict";
import type { ApplicationInput } from "./validation.ts";
import { processApplicationSubmission, type ApplicationStore } from "./apply-application.ts";

function validFormData(overrides: Record<string, string> = {}) {
  const fd = new FormData();
  fd.set("name", overrides.name ?? "Alex");
  fd.set("email", overrides.email ?? "alex@example.com");
  fd.set("experience", overrides.experience ?? "Used Claude Code daily");
  fd.set("workGoal", overrides.workGoal ?? "Ship agent workflows safely");
  fd.set("consent", overrides.consent ?? "on");
  if (overrides.course) fd.set("course", overrides.course);
  if (overrides.company) fd.set("company", overrides.company);
  return fd;
}

function memoryStore() {
  const created: Pick<ApplicationInput, "email" | "course">[] = [];
  return {
    created,
    async findByEmailAndCourse(email, course) {
      return created.find((row) => row.email === email && row.course === course) ?? null;
    },
    async create({ email, course }) {
      created.push({ email, course });
    },
  } satisfies ApplicationStore & { created: typeof created };
}

test("processApplicationSubmission defaults to Engineers on first submit without a course", async () => {
  const store = memoryStore();
  const result = await processApplicationSubmission(validFormData(), store, "cid-1");
  assert.equal(result.ok, true);
  assert.deepEqual(store.created, [{ email: "alex@example.com", course: "ENGINEERS" }]);
});

test("repeat applications to the same course use the normalized email", async () => {
  const store = memoryStore();
  for (const email of [" Alex@EXAMPLE.com ", "alex@example.com", "other@example.com"]) {
    const result = await processApplicationSubmission(validFormData({ email }), store, "cid-2");
    assert.equal(result.ok, true);
  }
  assert.deepEqual(store.created, [
    { email: "alex@example.com", course: "ENGINEERS" },
    { email: "other@example.com", course: "ENGINEERS" },
  ]);
});

test("one email can apply to both courses while repeat submissions stay idempotent", async () => {
  const store = memoryStore();
  for (const course of ["ENGINEERS", "FIRST_FLIGHT", "FIRST_FLIGHT", "ENGINEERS"]) {
    const result = await processApplicationSubmission(validFormData({ course }), store, "cid-courses");
    assert.equal(result.ok, true);
  }
  assert.deepEqual(store.created, [
    { email: "alex@example.com", course: "ENGINEERS" },
    { email: "alex@example.com", course: "FIRST_FLIGHT" },
  ]);
});

test("processApplicationSubmission silently accepts a honeypot-tripped bot without writing", async () => {
  const store = memoryStore();
  const result = await processApplicationSubmission(validFormData({ company: "Acme Corp" }), store, "cid-3");
  assert.equal(result.ok, true);
  assert.deepEqual(store.created, []);
});

test("processApplicationSubmission returns field errors without touching the store", async () => {
  const store = memoryStore();
  const result = await processApplicationSubmission(validFormData({ email: "not-an-email" }), store, "cid-4");
  assert.equal(result.ok, false);
  if (!result.ok) assert.ok(result.errors.email);
  assert.deepEqual(store.created, []);
});

test("processApplicationSubmission returns a neutral error when the store write fails", async () => {
  const store: ApplicationStore = {
    async findByEmailAndCourse() {
      return null;
    },
    async create() {
      throw new Error("connection terminated unexpectedly");
    },
  };

  const result = await processApplicationSubmission(validFormData(), store, "cid-5");
  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.ok(result.errors.email);
    assert.doesNotMatch(result.errors.email ?? "", /connection terminated/);
  }
});

test("processApplicationSubmission returns a neutral error when the duplicate check itself fails", async () => {
  const store: ApplicationStore = {
    async findByEmailAndCourse() {
      throw new Error("ECONNREFUSED");
    },
    async create() {
      throw new Error("should not be reached");
    },
  };

  const result = await processApplicationSubmission(validFormData(), store, "cid-6");
  assert.equal(result.ok, false);
});
