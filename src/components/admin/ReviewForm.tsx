"use client";

import { useActionState, useState } from "react";
import { Check, RotateCcw } from "lucide-react";
import type { SubmissionStatus } from "@prisma/client";
import { reviewSubmission } from "@/app/admin/actions";
import type { ScoringCriterion } from "@/content/course-catalog";
import { ScoreInputs } from "./ScoreInputs";
import { Submit } from "./AdminControls";
import { Note } from "./SchoolUI";
import css from "./School.module.css";

export function ReviewForm({
  id,
  version,
  expected,
  rubric,
  pass,
}: {
  id: string;
  version: string;
  expected: SubmissionStatus;
  rubric: readonly ScoringCriterion[];
  pass: number;
}) {
  const [state, action, pending] = useActionState(reviewSubmission.bind(null, id, version, expected), {});
  const [comment, setComment] = useState("");
  return (
    <form action={action} className={css.stack + " " + css.rule}>
      <ScoreInputs rubric={rubric} pass={pass} pending={pending} />
      <label className={css.field}>
        Комментарий ученику
        <textarea
          rows={3}
          name="comment"
          maxLength={12000}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Что получилось, где нужны доказательства и что попробовать дальше"
          disabled={pending}
        />
      </label>
      {state.error && <Note warn>{state.error}</Note>}
      {state.notice && <Note>{state.notice}</Note>}
      <div className={css.tight}>
        <Submit name="intent" value="accept">
          <Check size={16} />
          Принять
        </Submit>
        <Submit name="intent" value="revise" variant="secondary">
          <RotateCcw size={16} />
          На доработку
        </Submit>
      </div>
    </form>
  );
}
