import assert from "node:assert/strict";
import test from "node:test";
import { existsSync, readFileSync } from "node:fs";
import { COURSE_KEYS, COURSES } from "../course-catalog.ts";
import { COURSE_LIST, courseForPath, courseImage } from "../course-list.ts";
import { studyWeeks, teamPlan, TEAM_ORDER, TEAM_PROGRAMME } from "./team.ts";
import { getDeck } from "./recall/index.ts";
import { getWorkshop } from "./workshops.ts";
import { contrastRatio, evaluateScores, partitionErrors, rankWords, selectState, validateSample } from "./sim.ts";
import { fuse } from "./rag/workshops.ts";

test("catalog covers the database enum and each course has its own page and artwork", () => {
  const schema = readFileSync("prisma/schema.prisma", "utf8");
  const keys = schema
    .match(/enum CourseKey\s*\{([^}]*)\}/)?.[1]
    .trim()
    .split(/\s+/);
  assert.deepEqual(keys, [...COURSE_KEYS]);
  assert.equal(new Set(COURSE_KEYS.map(courseImage)).size, 6);
  for (const key of COURSE_KEYS) {
    assert.equal(courseForPath(COURSE_LIST[key].path), key);
    assert.ok(existsSync("public" + courseImage(key)));
  }
  assert.equal(courseForPath("/learn/unknown"), undefined);
});

test("all modules have distinct save slots, full theory, diagrams, checkpoints and guided work", () => {
  const storage = new Set<string>();
  let lessons = 0;
  for (const key of COURSE_KEYS) {
    const course = COURSES[key];
    for (const summary of course.modules) {
      const content = course.getContent(summary.number)!;
      const p = content.prototype;
      const tag = key + "/" + summary.number;
      assert.equal(p.steps.length, 7, tag);
      assert.deepEqual(
        p.steps.slice(-2).map((s) => s.id),
        ["lab", "artifact"],
      );
      assert.equal(new Set(p.steps.map((s) => s.id)).size, 7, tag);
      assert.equal(p.coursePath ?? "/demo-course", course.path, tag);
      const slot = p.storageKey ?? "vabeops-module-" + p.number + "-v1";
      assert.ok(!storage.has(slot), tag);
      storage.add(slot);
      assert.equal(new Set(p.labFields.map((field) => field.key)).size, p.labFields.length);
      assert.ok(p.labFields.every((field) => field.example.trim().length >= 12));
      for (const lesson of p.steps.slice(1, 5)) {
        assert.ok(lesson.diagram && lesson.theory && lesson.theory.length >= 2, tag + "/" + lesson.id);
        assert.ok(lesson.checkpoint);
        const { options, correctId, success, retry } = lesson.checkpoint;
        assert.ok(options.some((o) => o.id === correctId) && options.length >= 2 && success && retry, tag);
        assert.equal(new Set(options.map((o) => o.id)).size, options.length);
        lessons++;
      }
      const hw = content.homework!;
      if (hw.templateHref) assert.ok(existsSync("public" + hw.templateHref), tag);
      if (key !== "ENGINEERS" && key !== "FIRST_FLIGHT") {
        assert.ok(!("steps" in summary) && !("labFields" in summary), tag);
        assert.ok(hw.tasks.length >= 4 && hw.acceptance.length >= 4 && hw.validationScenarios!.length >= 3, tag);
        assert.equal(
          p.steps.reduce((n, s) => n + s.minutes, 0),
          p.guidedMinutes[0],
        );
        assert.ok(
          p.steps.slice(1, 5).every((s) => s.examples?.[0].code && s.notes.length >= 2),
          tag,
        );
        assert.ok(
          p.steps.some((s) => s.references?.length),
          tag,
        );
      }
    }
  }
  assert.equal(lessons, 120);
  assert.equal(storage.size, 30);
});

test("each workshop is reachable and all preset combinations produce complete results", () => {
  const all = new Set();
  for (const key of COURSE_KEYS)
    for (const { number } of COURSES[key].modules) {
      const w = getWorkshop(key, number);
      assert.ok(w && w.title && w.hint && w.goal);
      all.add(w.title);
      if (w.type !== "scene") continue;
      const sizes = w.selectors.map((s) => s[1].length);
      assert.equal(
        w.states.length,
        sizes.reduce((x, y) => x * y, 1),
      );
      assert.ok(w.states.some((s) => s.ok) && w.states.some((s) => !s.ok), w.title);
      for (const [n, state] of w.states.entries()) {
        const ids = sizes.map((size, i) => Math.floor(n / sizes.slice(i + 1).reduce((x, y) => x * y, 1)) % size);
        assert.equal(selectState(w, ids), state);
        assert.ok(state.stats.length > 0 && state.report.length > 15);
        assert.doesNotMatch(JSON.stringify(state), /NaN|undefined/);
      }
    }
  assert.equal(all.size, 30);
});

test("scoring lab matches the worked threshold example, including a point exactly on the threshold", () => {
  const w = getWorkshop("AI_ENGINEERING", 4);
  assert.ok(w.type === "threshold");
  const calc = (threshold: number) => evaluateScores(w.data, threshold, w.miss, w.alarm);
  assert.deepEqual(calc(60).cells, { TP: 2, FP: 2, FN: 1, TN: 3 });
  assert.deepEqual(
    [50, 60, 80, 90].map((n) => calc(n).cost),
    [4, 24, 22, 40],
  );
  assert.equal(calc(100).alerts, 0);
  assert.equal(calc(0).alerts, 8);
});

test("partition lab catches a shared case and rejects empty partitions", () => {
  const w = getWorkshop("AI_ENGINEERING", 2);
  assert.ok(w.type === "partition");
  assert.deepEqual(
    partitionErrors(
      w.rows,
      w.rows.map((r) => r[3]),
    ).groups,
    ["A", "B"],
  );
  assert.equal(partitionErrors(w.rows, [0, 0, 0, 0, 0, 0]).ok, false);
  assert.equal(partitionErrors(w.rows, [0, 1, 2, 0, 1, 2]).ok, true);
});

test("validation lab distinguishes syntax, schema, invented evidence and an outdated inference", () => {
  const w = getWorkshop("AI_ENGINEERING", 3);
  assert.ok(w.type === "validator");
  const input = [
    "{",
    "{}",
    '{"label":"normal","evidence":"  "}',
    w.candidate,
    '{"label":"normal","evidence":"всё работает"}',
  ];
  assert.deepEqual(
    input.map((s) => validateSample(s, w.sentence, w.expected).layer),
    [0, 1, 2, 3, 4],
  );
  assert.equal(
    validateSample('{"label":"normal","evidence":"всё работает","action":true}', w.sentence, w.expected).ok,
    false,
  );
});

test("the correct active instruction wins in both input orders and unmatched questions score zero", () => {
  const w = getWorkshop("RAG_ENGINEERING", 1);
  assert.ok(w.type === "retrieval");
  const first = (filter: boolean, reverse: boolean) => rankWords(w.documents, w.query, filter, filter, reverse)[0].id;
  assert.equal(first(false, false), "P10");
  assert.equal(first(false, true), "P12");
  for (const reverse of [true, false]) assert.equal(first(true, reverse), "P11");
  assert.equal(rankWords(w.documents, "тарифы", true, true, false)[0].hits.length, 0);
});

test("RRF uses ranks starting at one, a document only once per list and stable tie-breaking", () => {
  const lists = [
    ["A", "B", "B", "D"],
    ["C", "B", "A"],
  ];
  assert.deepEqual(
    fuse(lists, 2, 1).map((s) => s[0]),
    ["A", "C"],
  );
  assert.equal(fuse(lists, 2, 2)[0][0], "B");
  assert.deepEqual(fuse(lists, 2, 3), [
    ["A", 1 / 3 + 1 / 5],
    ["B", 0.5],
    ["C", 1 / 3],
    ["D", 0.2],
  ]);
});

test("sRGB contrast uses linear channels before threshold comparison", () => {
  assert.equal(contrastRatio("#000000", "#ffffff"), 21);
  assert.equal(contrastRatio("#b23a4a", "#b23a4a"), 1);
  assert.equal(contrastRatio("#8D737B", "#FFFFFF").toFixed(2), "4.31");
  assert.equal(contrastRatio("#A33355", "#FFF4F6").toFixed(2), "6.17");
  assert.ok(contrastRatio("#777777", "#ffffff") < 4.5);
});

test("every course includes an open offline lab and tabular inputs can be imported", () => {
  const kits = new Set<string>();
  for (const key of COURSE_KEYS) {
    const course = COURSES[key];
    const openLabs = new Set<string>();
    for (const m of course.modules) {
      const h = course.getContent(m.number)!.homework!;
      if (h.templateHref) {
        const bytes = readFileSync("public" + h.templateHref);
        if (h.templateHref.endsWith(".zip")) {
          assert.equal(bytes.subarray(0, 2).toString(), "PK");
          if (course.publicModules.includes(m.number)) openLabs.add(h.templateHref);
        }
      }
      if (h.code && /\.[tc]sv$/.test(h.code.label)) {
        const delimiter = h.code.label.endsWith(".csv") ? "," : "\t";
        const [head, ...rows] = h.code.value.trim().split("\n");
        const width = head.split(delimiter).length;
        assert.ok(width > 1 && rows.length > 0, h.code.label);
        for (const row of rows) assert.equal(row.split(delimiter).length, width, h.code.label);
      }
    }
    assert.ok(openLabs.size > 0, key);
    for (const kit of openLabs) kits.add(kit);
  }
  assert.equal(kits.size, 6);
});

test("each lesson has a distinct practice case with an explanatory answer", () => {
  const seen = new Set<string>();
  for (const key of COURSE_KEYS)
    for (const m of COURSES[key].modules) {
      const deck = getDeck(key, m.number);
      assert.equal(deck.length, 4);
      for (const [term, definition, prompt, answer] of deck) {
        assert.ok(term && definition.length > 35 && prompt.includes("?") && answer.length > 60, term);
        assert.ok(!seen.has(prompt), prompt);
        seen.add(prompt);
      }
    }
  assert.equal(seen.size, 120);
  assert.throws(() => getDeck("ENGINEERS", 6), RangeError);
});

test("the team guide covers the whole catalogue and estimates effort from actual minutes", () => {
  assert.deepEqual(new Set(TEAM_ORDER), new Set(COURSE_KEYS));
  assert.equal(
    readFileSync("public" + TEAM_PROGRAMME)
      .subarray(0, 5)
      .toString(),
    "%PDF-",
  );
  for (const key of TEAM_ORDER) {
    const plan = teamPlan(COURSES[key]);
    assert.equal(plan.modules.length, COURSES[key].modules.length);
    assert.equal(plan.hours.length, 2);
    assert.ok(plan.minutes[0] > 0 && plan.minutes[0] < plan.minutes[1]);
  }
  assert.equal(studyWeeks([120, 120], 2), "1");
  assert.equal(studyWeeks([120, 121], 2), "1–2");
  assert.equal(studyWeeks(teamPlan(COURSES.ENGINEERS).minutes, 4), "6–8");
});
