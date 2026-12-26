"use client";

import { useState, useTransition } from "react";
import { postComment } from "@/app/stream/actions";

export function CommentThread({
  moduleId,
  comments,
}: {
  moduleId: string;
  /** `author` is a display name — never pass emails or full user rows to this client component. */
  comments: { id: string; content: string; createdAt: Date; author: string }[];
}) {
  const [content, setContent] = useState("");
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex flex-col gap-3">
      {comments.map((c) => (
        <div key={c.id} className="text-sm">
          <span className="text-slate-600">{c.author}: </span>
          {c.content}
        </div>
      ))}
      {comments.length === 0 && <p className="text-sm text-slate-600">Обсуждения пока нет.</p>}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          startTransition(async () => {
            await postComment(moduleId, content);
            setContent("");
          });
        }}
        className="flex flex-wrap gap-2"
      >
        <input
          value={content}
          onChange={(e) => setContent(e.target.value)}
          aria-label="Комментарий к модулю"
          placeholder="Написать комментарий…"
          className="min-w-[min(100%,11rem)] flex-1 rounded-lg border border-slate-400 bg-white p-2 text-base placeholder:text-slate-600"
        />
        <button
          type="submit"
          disabled={isPending || !content.trim()}
          className="rounded-lg border border-black/15 px-3 py-2 text-sm disabled:opacity-50"
        >
          Отправить
        </button>
      </form>
    </div>
  );
}
