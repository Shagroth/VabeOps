"use client";

import { useState, type FormEvent } from "react";
import { CERTIFICATE_NAME_LIMIT } from "@/lib/certificates";

export function NameCheckForm({ id }: { id: string }) {
  const [result, setResult] = useState<"matched" | "different" | "error" | null>(null);
  const [pending, setPending] = useState(false);

  async function checkName(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = new FormData(event.currentTarget).get("recipientName");
    if (typeof name !== "string") return;
    setPending(true);
    setResult(null);
    try {
      const response = await fetch(`/api/certificates/${id}/verify`, {
        method: "POST",
        body: new URLSearchParams({ recipientName: name }),
      });
      if (!response.ok) throw new Error("Verification failed");
      const { matched } = await response.json();
      setResult(matched ? "matched" : "different");
    } catch {
      setResult("error");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={checkName} method="post" className="space-y-3 border-t border-hairline pt-5">
      <label className="block text-sm font-medium" htmlFor="recipient-name">
        Имя и фамилия с сертификата
      </label>
      <div className="flex flex-wrap gap-2">
        <input
          id="recipient-name"
          name="recipientName"
          required
          disabled={pending}
          maxLength={CERTIFICATE_NAME_LIMIT}
          onChange={() => setResult(null)}
          className="min-h-12 min-w-0 flex-1 basis-56 rounded-xl border border-hairline-strong px-3 py-2"
        />
        <button
          disabled={pending}
          className="min-h-12 rounded-xl bg-signal px-5 py-2 text-[15px] font-semibold text-white hover:bg-sky-deep disabled:opacity-50"
        >
          {pending ? "Проверяем…" : "Сверить имя"}
        </button>
      </div>
      {result && (
        <p
          role="status"
          className={
            result === "matched" ? "text-sm font-semibold text-green-800" : "text-sm font-semibold text-red-700"
          }
        >
          {result === "matched" && "Имя и фамилия совпадают с данными KiteGrip."}
          {result === "different" && "Имя и фамилия не совпали с данными KiteGrip."}
          {result === "error" && "Проверка сейчас недоступна. Попробуйте ещё раз."}
        </p>
      )}
    </form>
  );
}
