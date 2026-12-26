import { MAX_SUBMISSION_CONTENT_LEN, SUBMISSION_FIELD_LIMIT } from "./submission-limits.ts";

export type DecisionBreakdown = {
  content: string;
  task: string;
  approach: string;
  rejectedAlternative: string;
  verification: string;
  riskOrLimit: string;
  revisitCondition: string;
  conditionsResponse: string;
};

const fields = [
  "content",
  "task",
  "approach",
  "rejectedAlternative",
  "verification",
  "riskOrLimit",
  "revisitCondition",
  "conditionsResponse",
] as const;

export type AssignmentDraft = { version: string; values: DecisionBreakdown };

// The only values that can be recovered are the learner's own text fields.
// Privacy settings and permission for AI review are never part of a draft.
export function textFields(input: Partial<DecisionBreakdown>, decisionOnly = false): DecisionBreakdown {
  return Object.fromEntries(
    fields.map((key) => {
      const excluded = decisionOnly && key !== "content" && key !== "conditionsResponse";
      return [key, !excluded && typeof input[key] === "string" ? input[key] : ""];
    }),
  ) as DecisionBreakdown;
}

export function readDraft(raw: string | null, decisionOnly = false): AssignmentDraft | null {
  if (!raw) return null;
  try {
    const draft = JSON.parse(raw);
    if (typeof draft?.version !== "string" || !draft.values || typeof draft.values !== "object") return null;
    return { version: draft.version, values: textFields(draft.values, decisionOnly) };
  } catch {
    return null;
  }
}

export function sameAssignment(a: DecisionBreakdown, b: DecisionBreakdown) {
  return fields.every((key) => a[key] === b[key]);
}

export function withinLimits(value: DecisionBreakdown) {
  return fields.every(
    (key) =>
      typeof value[key] === "string" &&
      value[key].length <= (key === "content" ? MAX_SUBMISSION_CONTENT_LEN : SUBMISSION_FIELD_LIMIT),
  );
}
