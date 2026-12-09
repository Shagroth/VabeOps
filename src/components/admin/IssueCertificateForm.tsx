"use client";

import { useActionState } from "react";
import { issueCertificate } from "@/app/admin/certificate-actions";
import { CERTIFICATE_NAME_LIMIT } from "@/lib/certificates";

export function IssueCertificateForm({ enrollmentId, name }: { enrollmentId: string; name: string }) {
  const [error, action, pending] = useActionState(issueCertificate.bind(null, enrollmentId), "");

  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <input
        required
        disabled={pending}
        name="recipientName"
        aria-label="Имя и фамилия для сертификата"
        placeholder="Имя и фамилия для сертификата"
        defaultValue={name}
        maxLength={CERTIFICATE_NAME_LIMIT}
        className="min-w-56 rounded border border-black/15 p-1"
      />
      <button disabled={pending} className="rounded border border-black/15 px-2 py-1 hover:bg-black/5 disabled:opacity-50">
        {pending ? "Выдаём…" : "Выдать сертификат"}
      </button>
      {error && <p role="alert" className="basis-full text-danger">{error}</p>}
    </form>
  );
}
