"use client";

import { useState, useTransition } from "react";
import { updateMyProfile } from "@/app/stream/actions";

export function ParticipantProfileForm({
  cohortId,
  initial,
}: {
  cohortId: string;
  initial: { name: string; doingNow: string; exploring: string; canHelpWith: string };
}) {
  const [saved, setSaved] = useState(false);
  const [isPending, startTransition] = useTransition();

  return (
    <form
      action={(formData) => {
        startTransition(async () => {
          await updateMyProfile(cohortId, formData);
          setSaved(true);
        });
      }}
      className="flex flex-col gap-4 rounded-[20px] border border-[var(--frame)] bg-white p-6 text-sm xl:sticky xl:top-6"
    >
      <h2 className="text-xl font-bold tracking-tight">Профиль в потоке</h2>
      <label className="flex flex-col gap-1">
        Как тебя называть
        <input
          name="name"
          defaultValue={initial.name}
          maxLength={60}
          required
          placeholder="Имя, которое увидит группа"
          onChange={() => setSaved(false)}
          className="min-h-11 w-full rounded-xl border border-hairline-strong bg-[var(--surface)] px-3 py-2 text-base"
        />
        <span className="text-xs text-graphite-muted">Имя общее для всех курсов. Почту участники не видят.</span>
      </label>
      <label className="flex flex-col gap-1">
        Что делаю
        <input
          name="doingNow"
          maxLength={600}
          defaultValue={initial.doingNow}
          onChange={() => setSaved(false)}
          className="min-h-11 w-full rounded-xl border border-hairline-strong bg-[var(--surface)] px-3 py-2 text-base"
        />
      </label>
      <label className="flex flex-col gap-1">
        Что исследую
        <input
          name="exploring"
          maxLength={600}
          defaultValue={initial.exploring}
          onChange={() => setSaved(false)}
          className="min-h-11 w-full rounded-xl border border-hairline-strong bg-[var(--surface)] px-3 py-2 text-base"
        />
      </label>
      <label className="flex flex-col gap-1">
        Где могу помочь
        <input
          name="canHelpWith"
          maxLength={600}
          defaultValue={initial.canHelpWith}
          onChange={() => setSaved(false)}
          className="min-h-11 w-full rounded-xl border border-hairline-strong bg-[var(--surface)] px-3 py-2 text-base"
        />
      </label>
      <button
        type="submit"
        disabled={isPending}
        className="min-h-11 rounded-xl bg-signal px-4 py-2 font-semibold text-white hover:bg-sky-deep disabled:opacity-60"
      >
        {isPending ? "Сохраняю..." : saved ? "Сохранено ✓" : "Сохранить"}
      </button>
    </form>
  );
}
