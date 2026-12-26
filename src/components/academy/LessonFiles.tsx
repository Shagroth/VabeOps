"use client";

import { Download } from "lucide-react";

export function LessonFile({ value, filename, label }: { value: string; filename: string; label: string }) {
  function download() {
    const blob = new Blob([value], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  return (
    <button
      className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-current px-4 py-2 text-sm font-semibold transition-opacity hover:opacity-80"
      type="button"
      onClick={download}
    >
      <Download size={16} aria-hidden="true" />
      {label}
    </button>
  );
}
