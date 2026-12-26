"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { COURSES } from "@/content/course-catalog";
import { canPrintCertificateName } from "@/lib/certificate-pdf";
import { requireAdmin } from "@/lib/require-admin";
import { prisma } from "@/lib/prisma";
import {
  CERTIFICATE_MODULE_NUMBERS,
  CERTIFICATE_NAME_LIMIT,
  countAcceptedCertificateModules,
  normalizeCertificateName,
} from "@/lib/certificates";

export async function issueCertificate(enrollmentId: string, _previous: string, formData: FormData): Promise<string> {
  await requireAdmin();
  return issueForEnrollment(enrollmentId, formData);
}

export async function claimCertificate(cohortId: string, _previous: string, formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) return "Войди в кабинет ещё раз.";
  const own = await prisma.enrollment.findUnique({
    where: { userId_cohortId: { userId: session.user.id, cohortId } },
    select: { id: true },
  });
  if (!own) return "Нет доступа к этому курсу.";
  return issueForEnrollment(own.id, formData, session.user.id);
}

async function issueForEnrollment(enrollmentId: string, formData: FormData, ownerId?: string) {
  const rawName = formData.get("recipientName");
  const recipientName = typeof rawName === "string" ? normalizeCertificateName(rawName) : "";
  if (!recipientName || recipientName.length > CERTIFICATE_NAME_LIMIT || /\p{C}/u.test(recipientName)) {
    return "Укажи имя и фамилию для сертификата.";
  }
  if (!(await canPrintCertificateName(recipientName))) {
    return "Шрифт сертификата не поддерживает часть символов. Укажи согласованное с участником написание имени.";
  }

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const error = await prisma.$transaction(
        async (tx) => {
          const enrollment = await tx.enrollment.findUnique({
            where: { id: enrollmentId },
            select: { userId: true, cohortId: true, cohort: { select: { course: true } } },
          });
          if (!enrollment || (ownerId && enrollment.userId !== ownerId)) {
            return "Зачисление не найдено.";
          }
          const { userId, cohortId } = enrollment;
          const existing = await tx.certificate.findUnique({ where: { userId_cohortId: { userId, cohortId } } });
          if (existing) return "";

          const weeks = await tx.module.findMany({
            where: { cohortId },
            select: {
              weekNumber: true,
              courseModuleNumber: true,
              submissions: { where: { userId, status: "ACCEPTED" }, select: { userId: true } },
            },
          });
          if (countAcceptedCertificateModules(weeks, userId) !== CERTIFICATE_MODULE_NUMBERS.length) {
            return "Выдача доступна после приёмки практических работ по всем пяти модулям.";
          }

          await tx.certificate.create({
            data: { userId, cohortId, recipientName, courseTitle: COURSES[enrollment.cohort.course].title },
          });
          return "";
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      );

      if (!error) {
        revalidatePath("/admin");
        revalidatePath("/admin/students");
        revalidatePath("/");
      }
      return error;
    } catch (error) {
      if (!(error instanceof Prisma.PrismaClientKnownRequestError) || !["P2034", "P2002"].includes(error.code)) {
        throw error;
      }
    }
  }
  return "Выдачу не удалось завершить. Обнови страницу и попробуй снова.";
}
