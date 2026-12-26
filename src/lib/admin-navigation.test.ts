import { strict as assert } from "node:assert";
import { test } from "node:test";
import { adminSignIn, adminDestination, applicationPath, moduleReviewPath } from "./admin-navigation.ts";
import { buildSubmissionNotifyEmail } from "./notify-templates.ts";

test("admin sign-in preserves the notification target, including the card fragment", () => {
  const opts = [
    "/admin/settings",
    "/admin/review",
    "/admin/applications?state=missing",
    applicationPath("a-z_12"),
    moduleReviewPath("example"),
    moduleReviewPath("s1", "s2"),
    "/admin/preview/RAG_ENGINEERING/4",
  ];
  for (const dest of opts) {
    const login = new URL(adminSignIn(dest), "https://example.invalid");
    assert.equal(login.pathname, "/admin/login");
    assert.equal(login.hash, "");
    assert.equal(adminDestination(login.searchParams.get("next")), dest);
  }
  const mail = buildSubmissionNotifyEmail({
    participantEmail: "a@example.invalid",
    moduleId: "m01",
    submissionId: "e04",
    siteUrl: "https://example.invalid",
    weekNumber: 1,
    weekTitle: "A",
  });
  assert.ok(mail.text.endsWith("/admin/modules/m01?submission=e04#work-e04"));
  assert.equal(applicationPath("abc"), "/admin/applications?application=abc#application-abc");
});
test("admin links accept only exact internal locations", () => {
  for (const value of [
    null,
    undefined,
    [],
    "/admin/login",
    "/admin/../",
    "https://example.invalid",
    "//example.invalid",
    "/admin/settings?next=/",
    "/admin/applications?application=a#application-b",
    "/admin/modules/m?submission=work#work-b",
    "/admin/preview/COURSE/0",
    "/admin/preview/COURSE/3\n",
  ]) {
    assert.equal(adminDestination(value), "/admin");
    assert.equal(adminSignIn(value), "/admin/login");
  }
  assert.equal(moduleReviewPath(null), "/admin/review");
  assert.equal(applicationPath(["x", "y"]), "/admin/applications");
});
