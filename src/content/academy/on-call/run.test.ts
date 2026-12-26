import test from "node:test";
import assert from "node:assert/strict";
import { scenarios, type Incident } from "./scenario.ts";
import {
  actions,
  evaluate,
  firstAlert,
  parsePercent,
  ranked,
  ready,
  report,
  share,
  startTurn,
  trace,
  type Action,
  type Turn,
} from "./run.ts";

const A = scenarios.payment,
  B = scenarios.mail;
function completed(s: Incident): Turn {
  const payment = s.id === "payment";
  return {
    ...startTurn(),
    minute: payment ? 4 : 2,
    hypothesis: payment ? 1 : 0,
    filters: { prod: true, active: true, service: true },
    context: payment ? "document" : "brief",
    actions: payment ? ["lookup"] : ["lookup", "retry"],
    percent: payment ? "4,9" : "7.5",
    next: payment ? 2 : 1,
  };
}
test("two consecutive new-series windows, inclusive at the threshold and independent from control", () => {
  assert.equal(A.time[firstAlert(A)], "21:04");
  assert.equal(B.time[firstAlert(B)], "07:12");
  const copy = { ...A, current: { ...A.current, values: [3, 3, 2, 2, 4, 0] } };
  assert.equal(firstAlert(copy), 1);
  copy.current.values = [3, 0, 3, 0, 3, 0];
  assert.equal(firstAlert(copy), -1);
});
test("case data remain internally consistent", () => {
  for (const s of [A, B]) {
    assert.equal(new Set(s.notes.map((n) => n.key)).size, s.notes.length);
    for (const list of [s.hypotheses, s.checks]) assert.equal(list.filter((i) => i.correct).length, 1);
    for (const g of [s.current, s.previous]) {
      assert.equal(g.values.length, s.time.length);
      assert(g.affected <= g.total);
      assert(g.values.every((v) => v >= 0 && v <= s.ceiling));
      if (s.unit === "%") assert.equal(g.values.at(-1), (100 * g.affected) / g.total);
    }
    assert.notEqual(
      ((100 * s.current.affected) / s.current.total + (100 * s.previous.affected) / s.previous.total) / 2,
      share(s),
    );
  }
  assert.equal(share(A), 4.9);
  assert.equal(share(B), 7.5);
});
test("hand-off numbers tolerate Russian decimals, refuse percentages outside the range or malformed values", () => {
  for (const [value, expected] of [
    [" 4,900 ", 4.9],
    [".5", 0.5],
    ["0", 0],
    ["100", 100],
    ["01.1", 1.1],
  ] as const)
    assert.equal(parsePercent(value), expected);
  for (const text of [
    "",
    " ",
    ",",
    "4%",
    "2.3.1",
    "0x1",
    "-5",
    "1e2",
    "2,",
    "0.0009",
    "100,01",
    "101",
    "Infinity",
    "NaN",
  ])
    assert.equal(parsePercent(text), null);
});
test("a run needs four complete stages", () => {
  for (const s of [A, B]) {
    const turn = startTurn();
    for (const k of [0, 1, 2, 3, 4]) assert.equal(ready(s, turn, k), false);
    assert.throws(() => evaluate(s, turn));
    assert.equal(ready(B, { ...completed(B), context: "document" }, 1), false);
    assert.equal(ready(s, { ...completed(s), next: -1 }, 3), false);
    assert.equal(ready(s, { ...completed(s), minute: 0, hypothesis: 0 }, 0), true);
  }
});
test("out-of-scope high-score notes are only ruled out by using all three filters", () => {
  for (const s of [A, B]) {
    const original = s.notes.map((n) => n.key);
    for (let i = 0; i <= 7; i++) {
      const filter = { prod: !!(i & 1), active: !!(i & 2), service: !!(i & 4) };
      const top = ranked(s, filter)[0];
      if (i === 7) assert.equal(top?.key, s === A ? "P-22" : undefined);
      else {
        assert(top);
        assert.notEqual(top.key, "P-22");
      }
      assert.deepEqual(ranked({ ...s, notes: [...s.notes].reverse() }, filter), ranked(s, filter));
    }
    assert.deepEqual(
      original,
      s.notes.map((n) => n.key),
    );
  }
});
test("status is authoritative for the simulated outbox, with a strict call budget", () => {
  const options = Object.keys(actions) as Action[];
  for (const s of [A, B]) {
    assert(!trace(s, []).done);
    for (const first of options)
      for (const second of options) {
        const end = trace(s, [first, second]);
        assert(end.done);
        assert.equal(end.read, first === "lookup");
        assert.equal(end.proof, first === "lookup" && (s === A || second === "retry"));
        assert.equal(end.lines.length, first === "lookup" && s === B ? 2 : 1);
        assert.deepEqual(trace(s, [first, second, "replace"]), end);
      }
  }
  assert(trace(A, ["lookup"]).summary.includes("Потерялась"));
  assert(!trace(B, ["lookup"]).done);
});
test("the feedback is reproducible and individual for both missions", () => {
  for (const s of [A, B]) {
    const turn = completed(s);
    const result = evaluate(s, turn);
    assert.equal(result.points, 8);
    assert.equal(result.possible, 8);
    assert.equal(result.parts.length, 4);
    assert.equal(evaluate(s, { ...turn, percent: "0" }).points, 7);
    assert.equal(evaluate(s, { ...turn, actions: ["replace"] }).points, 6);
    const bad = {
      ...turn,
      minute: 0,
      hypothesis: 2,
      filters: startTurn().filters,
      context: s === A ? ("brief" as const) : ("document" as const),
      actions: ["retry"] as Action[],
      percent: "50",
      next: 0,
    };
    assert.equal(evaluate(s, bad).points, 0);
    assert.equal(evaluate(s, { ...bad, reason: "Участник" }).points, 0);
    const note = report(evaluate(s, { ...turn, reason: "Пояснение автора" }));
    assert(note.includes("Пояснение автора"));
    assert(!report(result).includes("Пояснение автора"));
    assert(note.includes("8 из 8"));
    assert(note.includes(s.change));
    assert(!note.includes("undefined"));
    assert(!note.includes("/admin"));
  }
});
