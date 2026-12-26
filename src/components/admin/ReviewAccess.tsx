"use client";
import { useActionState } from "react";
import { manageReviewKey } from "@/app/admin/review-key";
export function ReviewAccess({ active }: { active: boolean }) {
  const [secret, action, pending] = useActionState(manageReviewKey, "");
  return (
    <details className="rounded-2xl border border-slate-200 bg-white p-5">
      <summary className="cursor-pointer font-semibold">
        Проверка работ через MCP · {active ? "ключ активен" : "выключена"}
      </summary>
      <p className="my-3 text-sm">
        Агент сможет читать и оценивать последние версии работ с согласием на ИИ-проверку. Заявки и управление доступами
        ему недоступны. Проверка запускается из твоего MCP-клиента.
      </p>
      <form className="flex flex-wrap items-center gap-3" action={action}>
        {active ? (
          <button name="action" value="revoke" disabled={pending} className="text-danger">
            Отозвать ключ
          </button>
        ) : (
          <button
            className="rounded-xl bg-ink px-4 py-2 text-sm text-white"
            name="action"
            value="create"
            disabled={pending}
          >
            Создать ключ проверки
          </button>
        )}
        <a className="text-sm underline" href="https://github.com/Shagroth/VabeOps/blob/main/docs/reviewer.md">
          Как подключить агента
        </a>
      </form>
      {secret && (
        <div className="mt-4">
          <p>Сохрани ключ в KITEGRIP_REVIEW_TOKEN. Он виден только сейчас.</p>
          <input
            type="password"
            aria-label="Ключ MCP"
            value={secret}
            readOnly
            onFocus={(e) => e.target.select()}
            className="mt-2 w-full rounded-lg border p-2"
          />
          <button
            type="button"
            className="mt-2 text-signal"
            onClick={async (e) => {
              const b = e.currentTarget;
              await navigator.clipboard.writeText(secret);
              b.textContent = "Скопировано";
            }}
          >
            Скопировать ключ
          </button>
        </div>
      )}
    </details>
  );
}
