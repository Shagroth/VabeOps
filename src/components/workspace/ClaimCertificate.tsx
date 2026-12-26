"use client";
import { useActionState } from "react";
import { claimCertificate } from "@/app/admin/certificate-actions";
import { CERTIFICATE_NAME_LIMIT } from "@/lib/certificates";

export function ClaimCertificate({ cohortId, name }: { cohortId: string; name: string }) {
  const [error, action, pending] = useActionState(claimCertificate.bind(null, cohortId), "");
  return (
    <form action={action} className="flex flex-wrap items-end gap-3">
      <label className="flex flex-col gap-2 text-sm">
        Имя и фамилия для PDF
        <input
          className="rounded-xl border border-slate-300 p-3"
          name="recipientName"
          defaultValue={name}
          maxLength={CERTIFICATE_NAME_LIMIT}
          required
        />
      </label>
      <button className="rounded-xl bg-signal px-5 py-3 text-sm font-bold text-white" disabled={pending}>
        {pending ? "Готовим PDF…" : "Получить сертификат"}
      </button>
      <p className="basis-full text-sm text-slate-600">
        Проверь написание. После выдачи изменить имя в кабинете нельзя.
      </p>
      {error && (
        <p role="alert" className="text-danger">
          {error}
        </p>
      )}
    </form>
  );
}
