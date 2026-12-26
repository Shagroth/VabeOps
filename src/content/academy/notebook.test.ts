import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { COURSE_KEYS } from "../course-list.ts";
import { exercisePath, notebook, workbookPath } from "./notebook.ts";

test("each public notebook contains five individual illustrated exercises and eight printable pages", () => {
  const titles = new Set<string>();
  const urls = new Set<string>();
  for (const key of COURSE_KEYS) {
    const book = notebook(key);
    assert.equal(book.length, 5);
    const pdf = readFileSync("public" + workbookPath(key)).toString("latin1");
    assert(pdf.startsWith("%PDF-"));
    assert.equal((pdf.match(/\/Type\s*\/Page\b/g) ?? []).length, 8);
    assert(!pdf.includes("/JavaScript"));
    assert(!pdf.includes("localhost"));
    book.forEach((row, i) => {
      assert(!titles.has(row.title));
      titles.add(row.title);
      assert(row.answer.length >= 100 && row.alt.length > 30 && row.follow.trim().length > 20);
      assert(row.ask.trim().length > 30 && row.tip.trim() && row.lead.trim());
      const file = exercisePath(key, i + 1);
      assert(!urls.has(file));
      urls.add(file);
      const image = readFileSync("public" + file);
      assert.equal(image.subarray(8, 12).toString(), "WEBP");
      assert(image.length > 3000 && image.length < 125000);
    });
    for (const invalid of [-1, 0, 1.2, 6, NaN]) assert.throws(() => exercisePath(key, invalid), RangeError);
  }
  assert.equal(titles.size, 30);
});
