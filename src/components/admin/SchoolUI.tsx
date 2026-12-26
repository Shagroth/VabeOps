import { type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { CircleCheck, TriangleAlert } from "lucide-react";
import css from "./School.module.css";

export function PageTitle({ title, lead, children }: { title: string; lead?: string; children?: ReactNode }) {
  return (
    <div className={css.pageTitle}>
      <div>
        <h1>{title}</h1>
        {lead && <p>{lead}</p>}
      </div>
      {children}
    </div>
  );
}

export function SectionTitle({
  children,
  action,
  icon: Icon,
}: {
  children: ReactNode;
  action?: ReactNode;
  icon?: LucideIcon;
}) {
  return (
    <div className={css.sectionTitle}>
      <h2>
        {Icon && <Icon size={21} />}
        {children}
      </h2>
      {action}
    </div>
  );
}

export function Note({ warn, children }: { warn?: boolean; children: ReactNode }) {
  const Icon = warn ? TriangleAlert : CircleCheck;
  return (
    <div role={warn ? "alert" : "status"} className={warn ? css.warning : css.success}>
      <Icon size={18} />
      <div>{children}</div>
    </div>
  );
}

export function Empty({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children?: ReactNode }) {
  return (
    <div className={css.empty}>
      <Icon size={28} strokeWidth={1.7} />
      <h2>{title}</h2>
      {children && <div>{children}</div>}
    </div>
  );
}
