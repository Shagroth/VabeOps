"use client";

import { type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { LoaderCircle } from "lucide-react";
import css from "./School.module.css";

export function Submit({
  children,
  variant = "primary",
  ask,
  compact = false,
  name,
  value,
}: {
  children: ReactNode;
  variant?: "primary" | "secondary" | "danger" | "textLink";
  ask?: string;
  compact?: boolean;
  name?: string;
  value?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      name={name}
      value={value}
      type="submit"
      disabled={pending}
      onClick={(e) => {
        if (ask && !window.confirm(ask)) e.preventDefault();
      }}
      className={css[variant] + (compact ? " " + css.small : "")}
    >
      {pending && <LoaderCircle size={16} className="motion-safe:animate-spin" />}
      {children}
    </button>
  );
}
