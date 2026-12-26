"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { KeyRound } from "lucide-react";
import { startAuthentication, startRegistration } from "passkey-browser";

export function PasskeyButton({ register = false }: { register?: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  async function run() {
    setError(false);
    setBusy(true);
    async function post(stage: string, response?: unknown) {
      const res = await fetch("/api/admin/passkey", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: register ? "register" : "login", stage, response }),
      });
      if (!res.ok) throw new Error("Passkey");
      return res.json();
    }
    try {
      const optionsJSON = await post("start");
      const proof = register ? await startRegistration({ optionsJSON }) : await startAuthentication({ optionsJSON });
      await post("finish", proof);
      router.replace("/admin");
      router.refresh();
      setBusy(false);
    } catch {
      setError(true);
      setBusy(false);
    }
  }
  return (
    <div>
      <button
        type="button"
        onClick={run}
        disabled={busy}
        className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-signal px-4 text-sm font-semibold text-white disabled:opacity-60"
      >
        <KeyRound size={17} />
        {busy ? "Подтверди на устройстве…" : register ? "Добавить ключ доступа" : "Войти ключом доступа"}
      </button>
      {error && (
        <p className="mt-2 text-sm" role="alert">
          Не удалось подтвердить вход. Повтори попытку или используй почту.
        </p>
      )}
    </div>
  );
}
