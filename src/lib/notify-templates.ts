import { moduleReviewPath } from "./admin-navigation.ts";
// Plain-text (no HTML) subject/body builders for the two review-loop
// notifications. Pure so the copy is unit-tested without touching Resend
// or Prisma — see notify-email.ts for the actual send.

export type SubmissionNotifyInput = {
  participantEmail: string;
  submissionId?: string;
  weekNumber: number;
  weekTitle: string;
  moduleId: string;
  siteUrl: string;
};

/** New submission or new version of an existing one → the author/reviewer. */
export function buildSubmissionNotifyEmail(input: SubmissionNotifyInput): { subject: string; text: string } {
  const subject = `KiteGrip · Новая работа по модулю ${input.weekNumber}`;
  const link = input.siteUrl + moduleReviewPath(input.moduleId, input.submissionId);
  const text = [
    `Новая версия работы по модулю ${input.weekNumber} «${input.weekTitle}».`,
    input.participantEmail,
    "",
    "Перейти к проверке",
    link,
  ].join("\n");
  return { subject, text };
}

export type ReviewStatusForNotify = "ACCEPTED" | "NEEDS_REVISION";

const STATUS_LABEL: Record<ReviewStatusForNotify, string> = {
  ACCEPTED: "принята",
  NEEDS_REVISION: "отправлена на доработку",
};

export type FeedbackNotifyInput = {
  weekNumber: number;
  weekTitle: string;
  moduleId: string;
  status: ReviewStatusForNotify;
  feedbackText: string;
  agent?: boolean;
  siteUrl: string;
  /** Rubric total, if this review included scoring (see homework-scoring.ts). */
  score?: { total: number; max: number; pass: number } | null;
};

/** Reviewer set a status (and optionally feedback/score) → the participant. */
export function buildFeedbackNotifyEmail(input: FeedbackNotifyInput): { subject: string; text: string } {
  const subject = `KiteGrip · Модуль ${input.weekNumber} · Работа ${STATUS_LABEL[input.status]}`;
  const link = `${input.siteUrl}/modules/${input.moduleId}?review=1#review`;
  const lines = [`Работа по модулю ${input.weekNumber} «${input.weekTitle}» ${STATUS_LABEL[input.status]}.`];
  if (input.score) {
    const { total, max, pass } = input.score;
    lines.push("", `Оценка · ${total} из ${max} (проходной — ${pass}).`);
  }
  const feedback = input.feedbackText.trim();
  if (feedback) lines.push("", input.agent ? "Разбор ИИ-агента" : "Комментарий наставника", feedback);
  lines.push("", "Посмотреть разбор", link);
  return { subject, text: lines.join("\n") };
}
