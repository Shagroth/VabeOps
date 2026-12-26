"use client";

import { useState } from "react";
import type { ScoringCriterion } from "@/content/course-catalog";
import { totalMaxScore } from "@/lib/homework-scoring";
import css from "./School.module.css";

export function ScoreInputs({
  rubric,
  pass,
  pending,
}: {
  rubric: readonly ScoringCriterion[];
  pass: number;
  pending: boolean;
}) {
  const [scores, setScores] = useState<string[]>(() => rubric.map(() => ""));
  const total = scores.reduce((sum, input) => sum + Number(input), 0);
  const partial = scores.some(Boolean) && !scores.every(Boolean);
  if (!rubric.length) return null;
  return (
    <fieldset className="min-w-0" disabled={pending}>
      <legend className="mb-1 text-base font-semibold">Баллы по критериям</legend>
      <p className={css.muted + " mb-3"}>Оценка по желанию. Заполни все критерии или оставь их пустыми.</p>
      <div className={css.grid + " !gap-3"}>
        {rubric.map((criterion, i) => (
          <label key={criterion.label} className={css.flat + " flex min-w-0 items-start justify-between gap-3"}>
            <span className="min-w-0 text-sm font-semibold">
              {criterion.label}
              <span className={css.muted + " mt-1 block"}>{criterion.detail}</span>
            </span>
            <span className="flex shrink-0 flex-col items-center gap-1">
              <input
                type="number"
                name={"score-" + i}
                min={0}
                max={criterion.points}
                step={1}
                value={scores[i]}
                onChange={(e) => setScores(scores.map((v, k) => (i === k ? e.target.value : v)))}
                className="w-[68px] text-center"
                aria-label={criterion.label + " из " + criterion.points}
              />
              <span className={css.muted}>из {criterion.points}</span>
            </span>
          </label>
        ))}
      </div>
      <div className={css.line + " mt-3"}>
        <span className={css.help}>
          Проходной балл · {pass} из {totalMaxScore(rubric)}
        </span>
        <span
          className={partial || (scores.some(Boolean) && total < pass) ? css.attention : css.badge}
          aria-live="polite"
        >
          {partial ? "Заполни все критерии" : scores.some(Boolean) ? "Итого · " + total : "Без баллов"}
        </span>
      </div>
    </fieldset>
  );
}
