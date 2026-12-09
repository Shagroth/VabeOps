export const CERTIFICATE_MODULE_NUMBERS = [1, 2, 3, 4, 5] as const;
export const CERTIFICATE_NAME_LIMIT = 120;

type CertificateWeek = {
  weekNumber: number;
  courseModuleNumber: number | null;
  submissions: { userId: string }[];
};

/** Callers load accepted submissions only. Explicit module mappings take precedence over legacy weeks. */
export function countAcceptedCertificateModules(weeks: CertificateWeek[], userId: string): number {
  return CERTIFICATE_MODULE_NUMBERS.filter((number) => {
    const mapped = weeks.filter((week) => week.courseModuleNumber === number);
    const required = mapped.length > 0
      ? mapped
      : weeks.filter((week) => week.courseModuleNumber === null && week.weekNumber === number);

    return required.some((week) => week.submissions.some((submission) => submission.userId === userId));
  }).length;
}

export function normalizeCertificateName(name: string): string {
  return name.normalize("NFC").trim().replace(/\s+/gu, " ");
}

export function isCertificateId(id: string): boolean {
  return /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/u.test(id);
}

export function formatCertificateDate(date: Date): string {
  return new Intl.DateTimeFormat("ru-RU", { dateStyle: "long", timeZone: "Asia/Tbilisi" }).format(date);
}
