"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getOrCreateCorrelationId, log } from "@/lib/logger";
import { processApplicationSubmission, type ApplyResult } from "@/lib/apply-application";
import type { ApplicationFieldErrors } from "@/lib/validation";
import { requireAdmin } from "@/lib/require-admin";
import { isEmailProviderConfigured, notifyAdminEmail, resendCredentials, siteUrl } from "@/lib/env";
import { sendNotifyEmail } from "@/lib/notify-email";
import { COURSE_LIST } from "@/content/course-list";

export type ApplyFieldErrors = ApplicationFieldErrors;
export type { ApplyResult };

async function notify(id: string, correlationId: string) {
  try {
    const application = await prisma.application.findFirst({
      where: { id, status: "PENDING", notifiedAt: null },
      select: { course: true },
    });
    if (!application || !isEmailProviderConfigured()) return;
    const to =
      notifyAdminEmail() ||
      (
        await prisma.user.findFirst({
          where: { role: "ADMIN" },
          orderBy: { createdAt: "asc" },
          select: { email: true },
        })
      )?.email;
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
          new URL("/admin/applications#application-" + id, siteUrl()).href,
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

export async function retryApplicationNotice(id: string) {
  await requireAdmin();
  await notify(id, getOrCreateCorrelationId(await headers()));
  revalidatePath("/admin/applications");
}

export async function submitApplication(formData: FormData): Promise<ApplyResult> {
  const correlationId = getOrCreateCorrelationId(await headers());
  let createdId: string | undefined;
  const result = await processApplicationSubmission(
    formData,
    {
      findByEmailAndCourse: (email, course) =>
        prisma.application.findFirst({ where: { email, course }, select: { id: true } }),
      create: async (data) => {
        // Serialize simultaneous retries without requiring a destructive cleanup of legacy applications.
        createdId = await prisma.$transaction(async (tx) => {
          const { email, course } = data;
          await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${email}),hashtext(${course}))::text`;
          if (await tx.application.findFirst({ where: { email, course }, select: { id: true } })) return;
          return (await tx.application.create({ data, select: { id: true } })).id;
        });
      },
    },
    correlationId,
  );
  if (result.ok && createdId) {
    await notify(createdId, correlationId);
    revalidatePath("/admin/applications");
    revalidatePath("/admin");
  }
  return result;
}
