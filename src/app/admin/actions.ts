"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/require-admin";
import { requireRole } from "@/lib/require-role";
import { prisma } from "@/lib/prisma";
import { parseCourseModuleNumber, planProgramWeeks } from "@/lib/course-module-link";
import { getCourse, isCourseKey } from "@/content/course-catalog";
import { isAssignableRole, parseEnrollmentInput } from "@/lib/enrollment";
import { getOrCreateCorrelationId } from "@/lib/logger";
import { isEmailProviderConfigured, resendCredentials, siteUrl } from "@/lib/env";
import { sendNotifyEmail } from "@/lib/notify-email";
import { buildFeedbackNotifyEmail } from "@/lib/notify-templates";
import { Prisma, type SubmissionStatus } from "@prisma/client";
import { parseReview } from "@/lib/manual-review";
import { totalMaxScore } from "@/lib/homework-scoring";
import { meetingUrl, schoolTime } from "@/lib/school";
import { signIn } from "@/auth";
import { planAcceptance } from "@/lib/application-accept";

function readModuleFields(formData: FormData) {
  return {
    cohortId: String(formData.get("cohortId") ?? ""),
    weekNumber: Number(formData.get("weekNumber")),
    title: String(formData.get("title") ?? "").trim(),
    videoKey: String(formData.get("videoKey") || "") || null,
    notesMd: String(formData.get("notesMd") || ""),
    assignmentMd: String(formData.get("assignmentMd") || ""),
    isOpen: formData.get("isOpen") === "on",
    conditionsChangedMd: String(formData.get("conditionsChangedMd") || "") || null,
    courseModuleNumber: parseCourseModuleNumber(formData.get("courseModuleNumber")),
  };
}

export async function saveModule(moduleId: string | null, _state: string, formData: FormData): Promise<string> {
  await requireAdmin();
  const data = readModuleFields(formData);
  if (
    !data.cohortId ||
    !data.title ||
    !Number.isSafeInteger(data.weekNumber) ||
    data.weekNumber < 1 ||
    data.weekNumber > 2147483647
  ) {
    return "Укажи поток, положительный целый номер и название модуля.";
  }
  let id: string;
  try {
    const mod = moduleId
      ? await prisma.module.update({ where: { id: moduleId, cohortId: data.cohortId }, data })
      : await prisma.module.create({ data });
    id = mod.id;
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002")
      return "Такой номер в потоке уже занят. Выбери другой номер.";
    throw err;
  }
  for (const path of [
    "/admin",
    "/admin/groups",
    "/admin/students",
    "/admin/modules/" + id,
    "/modules/" + id,
    "/modules",
    "/",
  ]) {
    revalidatePath(path);
  }
  redirect("/admin/modules/" + id + "?saved=1");
}

function splitQuestions(raw: string) {
  return raw
    .split("\n")
    .map((q) => q.trim())
    .filter(Boolean);
}

export async function setFeedbackQuestions(moduleId: string, level: "NOVICE" | "STRONG", questionsRaw: string) {
  await requireAdmin();
  const questions = splitQuestions(questionsRaw);

  await prisma.feedbackForm.upsert({
    where: { moduleId_level: { moduleId, level } },
    update: { questions },
    create: { moduleId, level, questions },
  });

  revalidatePath(`/admin/modules/${moduleId}`);
  revalidatePath(`/modules/${moduleId}`);
  redirect(`/admin/modules/${moduleId}?questions=${level}#survey`);
}

export async function createCohort(formData: FormData) {
  await requireAdmin();
  const name = String(formData.get("name") ?? "").trim();
  const startDate = schoolTime(String(formData.get("startDate")) + "T12:00");
  // A new cohort gets the whole course program at once, so an enrolled
  // participant never lands in an empty workspace.
  const courseRaw = formData.get("course");
  if (!isCourseKey(courseRaw) || !startDate || !name || name.length > 100) {
    redirect("/admin/groups/new?problem=fields");
  }
  const course = courseRaw;
  const firstOnly = formData.get("pace") === "guided";
  const weeks = planProgramWeeks(getCourse(course).modules, []);
  const cohort = await prisma.cohort.create({
    data: {
      name,
      startDate,
      course,
      modules: {
        create: weeks.map((w) => ({ ...w, isOpen: !firstOnly || w.weekNumber === 1, notesMd: "", assignmentMd: "" })),
      },
    },
  });
  revalidatePath("/admin");
  revalidatePath("/admin/applications");
  revalidatePath("/admin/groups");
  const origin = String(formData.get("application") ?? "");
  if (origin && /^[a-zA-Z0-9_-]+$/.test(origin)) redirect("/admin/applications#application-" + origin);
  redirect("/admin/groups?cohort=" + cohort.id + "&created=1");
}

/** Creates the missing weeks of a cohort from the course program (idempotent). */
export async function createProgramWeeks(formData: FormData) {
  await requireAdmin();
  const cohortId = String(formData.get("cohortId"));
  const cohort = await prisma.cohort.findUnique({
    where: { id: cohortId },
    select: { course: true, modules: { select: { weekNumber: true } } },
  });
  if (!cohort) return;
  const plan = planProgramWeeks(
    getCourse(cohort.course).modules,
    cohort.modules.map((m) => m.weekNumber),
  );
  if (plan.length > 0) {
    await prisma.module.createMany({
      skipDuplicates: true,
      data: plan.map((w) => ({ ...w, cohortId, notesMd: "", assignmentMd: "" })),
    });
  }
  revalidatePath("/admin");
  revalidatePath("/admin/groups");
  revalidatePath("/modules");
  revalidatePath("/");
}

export async function setModuleOpen(moduleId: string, isOpen: boolean) {
  await requireAdmin();
  await prisma.module.update({ where: { id: moduleId }, data: { isOpen } });
  revalidatePath("/admin");
  revalidatePath("/admin/groups");
  revalidatePath("/modules");
  revalidatePath(`/modules/${moduleId}`);
  revalidatePath("/");
}

export async function createLiveSession(formData: FormData) {
  await requireAdmin();
  const cohortId = String(formData.get("cohortId"));
  const type = String(formData.get("type")) as "KICKOFF" | "MIDPOINT" | "FINAL";
  const scheduledAt = schoolTime(String(formData.get("scheduledAt")));
  const link = meetingUrl(String(formData.get("link")));
  if (!scheduledAt || !link || !["KICKOFF", "MIDPOINT", "FINAL"].includes(type)) {
    redirect("/admin/groups?cohort=" + encodeURIComponent(cohortId) + "&problem=meeting#meetings");
  }
  await prisma.liveSession.create({ data: { cohortId, type, scheduledAt, link } });
  revalidatePath("/admin");
  revalidatePath("/admin/groups");
  revalidatePath("/stream");
  revalidatePath("/");
  redirect("/admin/groups?cohort=" + encodeURIComponent(cohortId) + "&meeting=1#meetings");
}

export type ReviewState = { error?: string; notice?: string };

export async function reviewSubmission(
  submissionId: string,
  versionId: string,
  expectedStatus: SubmissionStatus,
  _previous: ReviewState,
  fd: FormData,
): Promise<ReviewState> {
  const session = await requireRole(["ADMIN", "MENTOR"]);
  const stale = { error: "Работа уже изменилась. Обнови страницу и проверь последнюю версию." };
  if (!["SUBMITTED", "ACCEPTED", "NEEDS_REVISION"].includes(expectedStatus)) return stale;
  const target = await prisma.submission.findUnique({
    where: { id: submissionId },
    select: {
      module: {
        select: {
          id: true,
          title: true,
          weekNumber: true,
          courseModuleNumber: true,
          cohort: { select: { course: true } },
        },
      },
      user: { select: { email: true } },
    },
  });
  if (!target) return stale;
  const m = target.module;
  const track = getCourse(m.cohort.course);
  const decision = track.getContent(m.courseModuleNumber)?.homework?.reviewMode === "decision";
  const rubric = decision ? [] : track.scoring;
  const parsed = parseReview(fd, rubric, track.passScore);
  if ("error" in parsed) return parsed;

  try {
    const saved = await prisma.$transaction(
      async (tx) => {
        const latest = await tx.submissionVersion.findFirst({
          where: { submissionId },
          orderBy: [{ createdAt: "desc" }, { id: "desc" }],
          select: { id: true },
        });
        if (!latest || latest.id !== versionId) return false;
        const changed = await tx.submission.updateMany({
          where: { id: submissionId, status: expectedStatus },
          data: { status: parsed.status },
        });
        if (!changed.count) return false;
        // Always keep a record of the new decision. Otherwise a blank comment
        // could reveal feedback from a previous revision as the current one.
        await tx.submissionFeedback.create({
          data: {
            submissionId,
            authorId: session.user.id,
            content: parsed.comment,
            ...(parsed.scores ? { scores: parsed.scores } : {}),
          },
        });
        return true;
      },
      { isolationLevel: "Serializable" },
    );
    if (!saved) return stale;
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2034") return stale;
    throw err;
  }
  for (const path of [
    "/",
    "/admin",
    "/admin/review",
    "/admin/students",
    "/modules",
    "/modules/" + m.id,
    "/admin/modules/" + m.id,
  ]) {
    revalidatePath(path);
  }

  if (target.user.email && isEmailProviderConfigured()) {
    const { subject, text } = buildFeedbackNotifyEmail({
      weekNumber: m.weekNumber,
      weekTitle: m.title,
      moduleId: m.id,
      status: parsed.status,
      feedbackText: parsed.comment,
      siteUrl: siteUrl(),
      score: parsed.scores
        ? { total: parsed.scores.reduce((a, b) => a + b, 0), max: totalMaxScore(rubric), pass: track.passScore }
        : null,
    });
    await sendNotifyEmail(
      { to: target.user.email, subject, text, ...resendCredentials() },
      getOrCreateCorrelationId(await headers()),
      "feedback_notify_sent",
    );
  }
  return { notice: parsed.status === "ACCEPTED" ? "Работа принята." : "Работа возвращена на доработку." };
}

// The enrollment and application change commit together. Only the request
// that created access sends a welcome link, after the transaction.
export async function setApplicationStatus(
  applicationId: string,
  status: "ACCEPTED" | "REJECTED",
  formData?: FormData,
) {
  await requireAdmin();
  if (status !== "REJECTED" && status !== "ACCEPTED") return;
  const result = await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT "id" FROM "Application" WHERE "id"=${applicationId} FOR UPDATE`;
    const application = await tx.application.findUnique({ where: { id: applicationId } });
    if (!application || application.status === "REJECTED") return { problem: "stale" };
    if (status === "REJECTED") {
      if (application.status !== "PENDING") return { problem: "stale" };
      await tx.application.update({ where: { id: applicationId }, data: { status } });
      return { outcome: "rejected" };
    }
    const access = await tx.enrollment.findFirst({
      where: { user: { email: application.email }, cohort: { course: application.course } },
      select: { id: true },
    });
    if (access) {
      await tx.application.update({ where: { id: applicationId }, data: { status } });
      return { outcome: "accepted" };
    }
    const cohorts = await tx.cohort.findMany({
      where: { course: application.course },
      orderBy: [{ startDate: "desc" }, { id: "asc" }],
      select: { id: true },
    });
    const plan = planAcceptance(String(formData?.get("level") ?? ""), String(formData?.get("cohortId") ?? ""), cohorts);
    if (!plan.ok) return { problem: plan.problem };
    const email = application.email;
    const user = await tx.user.upsert({
      where: { email },
      update: {},
      create: { email, role: "STUDENT" },
      select: { id: true },
    });
    const enrolled = await tx.enrollment.createMany({
      data: [{ userId: user.id, cohortId: plan.cohortId, level: plan.level }],
      skipDuplicates: true,
    });
    await tx.application.update({ where: { id: applicationId }, data: { status } });
    return { outcome: "accepted", email: enrolled.count ? email : undefined, cohort: plan.cohortId };
  });
  let issue = result.problem;
  if (result.email) {
    if (!isEmailProviderConfigured()) issue = "mail";
    else
      try {
        const url = await signIn("resend", {
          email: result.email,
          redirect: false,
          redirectTo: "/?course=" + encodeURIComponent(result.cohort!),
        });
        if (typeof url !== "string" || new URL(url, siteUrl()).searchParams.has("error")) issue = "mail";
      } catch {
        issue = "mail";
      }
  }
  revalidatePath("/admin/applications");
  revalidatePath("/admin/groups");
  revalidatePath("/admin/students");
  revalidatePath("/admin");
  revalidatePath("/");
  const id = encodeURIComponent(applicationId);
  if (issue) redirect(`/admin/applications?problem=${issue}&application=${id}#application-${id}`);
  redirect("/admin/applications?result=" + result.outcome);
}

/**
 * Enrolls a participant by email. The User row is created up front if it
 * doesn't exist yet — Auth.js's Prisma adapter matches the later magic-link
 * sign-in to it by (lower-cased) email, so no manual DB step is needed.
 */
export async function enrollParticipant(formData: FormData) {
  await requireAdmin();
  const cohortId = String(formData.get("cohortId") || "");
  const parsed = parseEnrollmentInput({
    email: formData.get("email"),
    level: formData.get("level"),
    name: formData.get("name"),
  });
  if (!cohortId || !parsed.ok) {
    redirect(
      cohortId ? "/admin/groups?cohort=" + encodeURIComponent(cohortId) + "&problem=enroll#enroll" : "/admin/groups",
    );
  }
  const { email, level, name } = parsed.value;

  const existing = await prisma.user.findUnique({ where: { email } });
  const user = existing
    ? !existing.name && name
      ? await prisma.user.update({ where: { id: existing.id }, data: { name } })
      : existing
    : await prisma.user.create({ data: { email, name } });

  await prisma.enrollment.upsert({
    where: { userId_cohortId: { userId: user.id, cohortId } },
    update: { level },
    create: { userId: user.id, cohortId, level },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/applications");
  revalidatePath("/stream");
  revalidatePath("/admin/groups");
  revalidatePath("/admin/students");
  revalidatePath("/");
  redirect("/admin/groups?cohort=" + encodeURIComponent(cohortId) + "&enrolled=1#enroll");
}

export async function removeEnrollment(enrollmentId: string) {
  await requireAdmin();
  await prisma.$transaction(async (tx) => {
    const membership = await tx.enrollment.findUnique({
      where: { id: enrollmentId },
      select: { cohortId: true, userId: true },
    });
    if (!membership) return;
    await tx.enrollment.deleteMany({ where: { id: enrollmentId } });
    // Keep grading records and issued certificates intact, but withdraw
    // the work from peer and agent access when membership ends.
    await tx.submission.updateMany({
      where: { userId: membership.userId, module: { cohortId: membership.cohortId } },
      data: { agentReviewAllowed: false, publishedToCohort: false },
    });
  });
  revalidatePath("/admin/review");
  revalidatePath("/admin/students");
  revalidatePath("/admin/groups");
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/stream");
}

export async function setUserRole(userId: string, role: string) {
  const session = await requireAdmin();
  if (!isAssignableRole(role)) throw new Error("Role is not assignable from the UI");
  if (userId === session.user.id) throw new Error("Нельзя менять собственную роль");
  const target = await prisma.user.findUnique({ where: { id: userId }, select: { role: true } });
  // Never silently demote another admin/editor/author from this screen.
  if (!target || !isAssignableRole(target.role)) throw new Error("Роль этого пользователя меняется только в базе");
  await prisma.user.update({ where: { id: userId }, data: { role } });
  revalidatePath("/admin/students");
  revalidatePath("/admin");
}
