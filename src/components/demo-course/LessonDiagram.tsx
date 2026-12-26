"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, CornerDownLeft, Expand, Layers3, Route, Scale, Split, X } from "lucide-react";
import type { DiagramTone, LessonDiagram } from "@/content/demo-course-program";
import css from "./Diagram.module.css";

const kind = {
  flow: { caption: "Процесс", icon: Route },
  compare: { caption: "Сравнение", icon: Split },
  stack: { caption: "Устройство", icon: Layers3 },
  scale: { caption: "Шкала", icon: Scale },
};

function Box({ label, note, tone = "plain" }: { label: string; note?: string; tone?: DiagramTone }) {
  return (
    <div className={css.box} data-tone={tone}>
      <strong>{label}</strong>
      {note && <p>{note}</p>}
    </div>
  );
}

function Stages({ diagram }: { diagram: LessonDiagram }) {
  if (diagram.kind === "flow")
    return (
      <>
        <ol className={css.route} data-long={diagram.nodes.length > 3}>
          {diagram.nodes.map((node, i) => (
            <li key={i}>
              {i > 0 && <ArrowRight className={css.arrow} size={21} aria-hidden="true" />}
              <Box {...node} />
            </li>
          ))}
        </ol>
        {diagram.loop && (
          <p className={css.loop}>
            <CornerDownLeft size={18} />
            {diagram.loop}
          </p>
        )}
      </>
    );
  if (diagram.kind === "compare")
    return (
      <div className={css.compare} data-long={diagram.columns.length > 2}>
        {diagram.columns.map((column, i) => (
          <div key={i} className={css.box} data-tone={column.tone ?? "plain"}>
            <strong>{column.label}</strong>
            <ul>
              {column.points.map((point, n) => (
                <li key={n}>{point}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    );
  if (diagram.kind === "stack")
    return (
      <ol className={css.stack}>
        {diagram.layers.map((layer, i) => (
          <li key={i}>
            <span aria-hidden="true">{i + 1}</span>
            <Box {...layer} />
          </li>
        ))}
      </ol>
    );
  return (
    <div className={css.scale} data-long={diagram.stops.length > 3}>
      <div className={css.ends}>
        <span>{diagram.from}</span>
        <span>{diagram.to}</span>
      </div>
      <ol>
        {diagram.stops.map((stop, i) => (
          <li key={i}>
            <span className={css.pin} aria-hidden="true">
              {i + 1}
            </span>
            <Box {...stop} />
          </li>
        ))}
      </ol>
      <p className={css.end}>{diagram.to}</p>
    </div>
  );
}

export function LessonDiagramFigure({ diagram }: { diagram: LessonDiagram }) {
  const [expanded, expand] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (expanded) ref.current?.showModal();
  }, [expanded]);
  const Icon = kind[diagram.kind].icon;
  return (
    <figure className={css.figure}>
      <div className={css.header}>
        <span>
          <Icon size={17} />
          {kind[diagram.kind].caption}
        </span>
        <button type="button" aria-label="Увеличить схему" aria-haspopup="dialog" onClick={() => expand(true)}>
          <Expand size={17} />
        </button>
      </div>
      <figcaption>{diagram.title}</figcaption>
      <Stages diagram={diagram} />
      {diagram.caption && <p className={css.caption}>{diagram.caption}</p>}
      {expanded && (
        <dialog aria-label={diagram.title} className={css.modal} ref={ref} onClose={() => expand(false)}>
          <div className={css.figure}>
            <div className={css.header}>
              <span>
                <Icon size={17} />
                {kind[diagram.kind].caption}
              </span>
              <button type="button" aria-label="Закрыть схему" onClick={() => ref.current?.close()}>
                <X size={19} />
              </button>
            </div>
            <h3>{diagram.title}</h3>
            <Stages diagram={diagram} />
            {diagram.caption && <p className={css.caption}>{diagram.caption}</p>}
          </div>
        </dialog>
      )}
    </figure>
  );
}
