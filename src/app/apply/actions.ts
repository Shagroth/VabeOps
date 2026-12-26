"use server";

import { applicationPath } from "@/lib/admin-navigation";
import { applicationInbox } from "@/lib/application-inbox";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getOrCreateCorrelationId, log } from "@/lib/logger";
import { processApplicationSubmission, type ApplyResult } from "@/lib/apply-application";
import type { ApplicationFieldErrors } from "@/lib/validation";
import { requireAdmin } from "@/lib/require-admin";
import { isEmailProviderConfigured, resendCredentials, siteUrl } from "@/lib/env";
import { sendNotifyEmail } from "@/lib/notify-email";
import { COURSE_LIST, type CourseKey } from "@/content/course-list";

export type ApplyFieldErrors = ApplicationFieldErrors;
export type { ApplyResult };

async function notify(id: string, correlationId: string) {
  try {
    const application = await prisma.application.findFirst({
      where: { id, status: "PENDING", notifiedAt: null },
      select: { course: true },
    });
    if (!application || !isEmailProviderConfigured()) return;
    const { recipient: to } = await applicationInbox();
    if (!to) return;
    const course = COURSE_LIST[application.course].title;
    const result = await sendNotifyEmail(
      {
        ...resendCredentials(),
        to,
        subject: "KiteGrip · новая заявка на " + course,
        text:
          "Новая заявка на " +
          course +
          ".\n\nОткрыть в управлении школой\n" +
          new URL(applicationPath(id), siteUrl()).href,
        idempotencyKey: "application-" + id,
      },
      correlationId,
      "application_notify_sent",
    );
    if (result.ok) await prisma.application.update({ where: { id }, data: { notifiedAt: new Date() } });
  } catch {
    log({ level: "warn", event: "application_notify_failed", operation: "apply.notify", correlationId });
  }
}

export async function testApplicationNotice(): Promise<string> {
  const session = await requireAdmin();
  const { recipient } = await applicationInbox();
  if (!recipient || !isEmailProviderConfigured()) return "error";
  const result = await sendNotifyEmail(
    {
      ...resendCredentials(),
      to: recipient,
      subject: "KiteGrip · проверка почты для заявок",
      text:
        "Настройки уведомлений KiteGrip проверены вручную. Это тестовое письмо. Новых заявок при проверке не создавалось.\n\nОткрыть настройки школы\n" +
        new URL("/admin/settings#mail", siteUrl()).href,
      idempotencyKey: "notice-test-" + session.user.id + "-" + Math.floor(Date.now() / 60000),
    },
    getOrCreateCorrelationId(await headers()),
    "application_test_sent",
  );
  return result.ok ? "ok" : "error";
}

export async function retryApplicationNotice(id: string) {
  await requireAdmin();
  await notify(id, getOrCreateCorrelationId(await headers()));
  revalidatePath("/admin/applications");
  revalidatePath("/admin");
  const updated = await prisma.application.findUnique({ where: { id }, select: { notifiedAt: true } });
  const key = encodeURIComponent(id);
  redirect(
    `/admin/applications?result=${updated?.notifiedAt ? "notified" : "unsent"}&application=${key}#application-${key}`,
  );
}

// A new intake is open to past applicants. Only a current membership or an
// undecided application can suppress a request. No application is overwritten.
async function activeRequest(db: Prisma.TransactionClient, email: string, course: CourseKey) {
  const pending = await db.application.findFirst({ where: { email, course, status: "PENDING" }, select: { id: true } });
  return pending ?? db.enrollment.findFirst({ where: { user: { email }, cohort: { course } }, select: { id: true } });
}

export async function submitApplication(formData: FormData): Promise<ApplyResult> {
  const correlationId = getOrCreateCorrelationId(await headers());
  let createdId: string | undefined;
  const result = await processApplicationSubmission(
    formData,
    {
      findByEmailAndCourse: (email, course) => activeRequest(prisma, email, course),
      create: async (data) => {
        // Serialize simultaneous retries without requiring a destructive cleanup of legacy applications.
        createdId = await prisma.$transaction(async (tx) => {
          const { email, course } = data;
          await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${email}),hashtext(${course}))::text`;
          if (await activeRequest(tx, email, course)) return;
          return (await tx.application.create({ data, select: { id: true } })).id;
        });
      },
    },
    correlationId,
  );
  if (result.ok && createdId) {
    await notify(createdId, correlationId);
    revalidatePath("/");
    revalidatePath("/admin/applications");
    revalidatePath("/admin");
  }
  return result;
}
