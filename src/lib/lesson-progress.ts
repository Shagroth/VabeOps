// Drafts use stable option IDs. Only a local navigation that has not yet been
// acknowledged may override a valid server cursor on a subsequent visit.
export function resumeLesson(
  length: number,
  server: number | undefined,
  draft: { step?: unknown; maxStepReached?: unknown; pendingStep?: unknown } = {},
) {
  const valid = (value: unknown): value is number =>
    typeof value === "number" && Number.isInteger(value) && value >= 0 && value < length;
  const local = valid(draft.step) ? draft.step : 0;
  const pending = valid(draft.step) && draft.pendingStep === draft.step;
  const step = pending || !valid(server) ? local : server;
  const max = valid(draft.maxStepReached) ? draft.maxStepReached : local;
  return { step, maxStepReached: Math.max(step, local, max) };
}
