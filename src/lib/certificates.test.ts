import assert from "node:assert/strict";
import { test } from "node:test";
import { fitRecipient, renderCertificatePdf } from "./certificate-pdf.ts";
import { credentialStyle } from "../content/academy/credentials.ts";
import { COURSE_KEYS, COURSE_LIST } from "../content/course-list.ts";
import { CERTIFICATE_MODULE_NUMBERS, countAcceptedCertificateModules } from "./certificates.ts";

const weeks = CERTIFICATE_MODULE_NUMBERS.map((number) => ({
  weekNumber: number,
  courseModuleNumber: number,
  submissions: [{ userId: "engineer" }],
}));

test("counts distinct accepted modules for the participant", () => {
  assert.equal(countAcceptedCertificateModules(weeks, "engineer"), 5);
  assert.equal(countAcceptedCertificateModules(weeks, "another-engineer"), 0);
  assert.equal(
    countAcceptedCertificateModules(
      [...weeks.slice(0, 4), { ...weeks[3], weekNumber: 5 }, { ...weeks[4], weekNumber: 6, courseModuleNumber: 6 }],
      "engineer",
    ),
    4,
  );
});

test("supports old weeks and gives an explicit course mapping priority", () => {
  const legacy = weeks.map((week) => ({ ...week, courseModuleNumber: null }));
  assert.equal(countAcceptedCertificateModules(legacy, "engineer"), 5);
  assert.equal(
    countAcceptedCertificateModules([...legacy, { weekNumber: 6, courseModuleNumber: 4, submissions: [] }], "engineer"),
    4,
  );
});

test("certificate topics are unique to known titles, with a neutral fallback", () => {
  const colors = COURSE_KEYS.map((key) => {
    const theme = credentialStyle(COURSE_LIST[key].title);
    assert.equal(theme.key, key);
    assert.equal(theme.topics.length, 3);
    return theme.color;
  });
  assert.equal(new Set(colors).size, COURSE_KEYS.length);
  assert.deepEqual(credentialStyle("Курс из архива").topics, []);
});
test("recipient layout fits long and unbroken names", () => {
  const measure = (s: string, n: number) => s.length * 1.11 * n;
  for (const name of ["Анна Ким", "Владислав Антонович Смирнов", "Ю".repeat(120), "Имя Фамилия ".repeat(10).trim()]) {
    const { lines, size } = fitRecipient(name, measure, 507);
    assert.ok(lines.length <= 3 && lines.every((s) => measure(s, size) < 507.01));
    assert.equal(lines.join("").replaceAll(" ", ""), name.replaceAll(" ", ""));
  }
});
test("generates a readable PDF from production certificate fonts", async () => {
  const id = "7bb86d61-fc51-4026-818f-626466fe2a29";
  const pdf = await renderCertificatePdf(
    {
      id,
      recipientName: "Анастасия Орлова",
      courseTitle: COURSE_LIST.RAG_ENGINEERING.title,
      issuedAt: new Date("2026-12-05"),
    },
    "https://kitegrip.com/verify/" + id,
  );
  assert.equal(Buffer.from(pdf.slice(0, 4)).toString(), "%PDF");
  assert.ok(pdf.length > 5000);
});
