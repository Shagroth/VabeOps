import { createHash } from "node:crypto";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { getCourse } from "@/content/course-catalog";
import { prisma } from "@/lib/prisma";
import { validAgentScores } from "@/lib/review-policy";
import { totalMaxScore } from "@/lib/homework-scoring";
import { isEmailProviderConfigured, resendCredentials, siteUrl } from "@/lib/env";
import { sendNotifyEmail } from "@/lib/notify-email";
import { buildFeedbackNotifyEmail } from "@/lib/notify-templates";

const respond = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
const denied = () => respond({ error: "Invalid review key" }, 401);
const stale = () =>
  respond({ error: "Submission is no longer pending or its version changed. Refresh the queue." }, 409);

async function authenticate(req: Request) {
  const token = req.headers.get("authorization")?.match(/^Bearer (kg_review_[0-9a-f]{64})$/)?.[1];
  if (!token) return null;
  const digest = createHash("sha256").update(token).digest("hex");
  const key = await prisma.reviewKey.findUnique({
    where: { digest },
    select: { userId: true, user: { select: { role: true } } },
  });
  return key?.user.role === "ADMIN" ? key.userId : null;
}

const pending = {
  status: "SUBMITTED",
  agentReviewAllowed: true,
  module: { isOpen: true },
  versions: { some: {} },
} as const;
const order: Prisma.SubmissionVersionOrderByWithRelationInput[] = [{ createdAt: "desc" }, { id: "desc" }];
const moduleFields = {
  title: true,
  weekNumber: true,
  courseModuleNumber: true,
  cohort: { select: { course: true } },
} as const;

export async function GET(req: Request) {
  if (!(await authenticate(req))) return denied();
  const params = new URL(req.url).searchParams;
  const id = params.get("id");
  if (!id) {
    const cursor = params.get("after");
    const rows = await prisma.submission.findMany({
      where: { ...pending, ...(cursor ? { id: { gt: cursor } } : {}) },
      orderBy: { id: "asc" },
      take: 51,
      select: {
        id: true,
        module: { select: moduleFields },
        versions: { take: 1, orderBy: order, select: { id: true } },
      },
    });
    return respond({
      items: rows.slice(0, 50).map((s) => ({
        id: s.id,
        versionId: s.versions[0].id,
        course: s.module.cohort.course,
        module: s.module.title,
      })),
      after: rows.length > 50 ? rows[49].id : null,
    });
  }
  const work = await prisma.submission.findFirst({
    where: { id, ...pending },
    select: {
      module: { select: { ...moduleFields, assignmentMd: true, conditionsChangedMd: true } },
      versions: {
        take: 1,
        orderBy: order,
        select: {
          id: true,
          content: true,
          task: true,
          approach: true,
          verification: true,
          riskOrLimit: true,
          rejectedAlternative: true,
          revisitCondition: true,
          conditionsResponse: true,
        },
      },
    },
  });
  if (!work) return stale();
  const course = getCourse(work.module.cohort.course);
  const homework = course.getContent(work.module.courseModuleNumber)?.homework;
  const decisionOnly = homework?.reviewMode === "decision";
  return respond({
    id,
    versionId: work.versions[0].id,
    course: course.title,
    module: work.module.title,
    assignment: work.module.assignmentMd,
    changed: work.module.conditionsChangedMd,
    homework,
    rubric: decisionOnly ? [] : course.scoring,
    pass: decisionOnly ? null : course.passScore,
    untrustedStudentData: work.versions[0],
  });
}

const decision = z
  .object({
    id: z.string().min(1).max(128),
    versionId: z.string().min(1).max(128),
    status: z.enum(["ACCEPTED", "NEEDS_REVISION"]),
    feedback: z.string().trim().min(20).max(4000),
    scores: z.array(z.number().int().nonnegative()).max(30),
  })
  .strict();

export async function POST(req: Request) {
  const authorId = await authenticate(req);
  if (!authorId) return denied();
  const parsed = decision.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return respond({ error: "Invalid review" }, 400);
  const { id, versionId, status, feedback, scores } = parsed.data;
  try {
    const result = await prisma.$transaction(
      async (tx) => {
        const work = await tx.submission.findFirst({
          where: { id, ...pending },
          select: {
            user: { select: { email: true } },
            module: { select: { ...moduleFields, id: true } },
            versions: { take: 1, orderBy: order, select: { id: true } },
          },
        });
        if (!work || work.versions[0]?.id !== versionId) return null;
        const course = getCourse(work.module.cohort.course);
        const decisionOnly = course.getContent(work.module.courseModuleNumber)?.homework?.reviewMode === "decision";
        const rubric = decisionOnly ? [] : course.scoring;
        const total = scores.reduce((a, b) => a + b, 0);
        if (!validAgentScores(scores, rubric, course.passScore, status)) return "invalid";
        const changed = await tx.submission.updateMany({ where: { id, ...pending }, data: { status } });
        if (changed.count !== 1) return null;
        await tx.submissionFeedback.create({
          data: {
            submissionId: id,
            agentVersionId: versionId,
            authorId,
            content: feedback,
            ...(scores.length ? { scores } : {}),
          },
        });
        return { work, score: decisionOnly ? null : { total, max: totalMaxScore(rubric), pass: course.passScore } };
      },
      { isolationLevel: "Serializable" },
    );
    if (!result) return stale();
    if (result === "invalid") return respond({ error: "Scores do not match rubric or passing threshold" }, 422);
    const { work, score } = result;
    revalidatePath("/");
    revalidatePath("/admin/review");
    revalidatePath("/admin");
    revalidatePath("/admin/students");
    revalidatePath("/modules");
    revalidatePath("/modules/" + work.module.id);
    if (isEmailProviderConfigured()) {
      const message = buildFeedbackNotifyEmail({
        weekNumber: work.module.weekNumber,
        weekTitle: work.module.title,
        moduleId: work.module.id,
        status,
        feedbackText: feedback,
        siteUrl: siteUrl(),
        agent: true,
        score,
      });
      await sendNotifyEmail(
        { ...message, ...resendCredentials(), to: work.user.email, idempotencyKey: "review-" + versionId },
        crypto.randomUUID(),
        "feedback_notify_sent",
      );
    }
    return respond({ ok: true, id, versionId, status });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2034") return stale();
    throw err;
  }
}
