"use client";

import { useState, type ReactNode } from "react";
import { BookmarkPlus, Check, CheckCheck, ChevronRight, FlaskConical, Lightbulb, RotateCcw } from "lucide-react";
import {
  contrastRatio,
  evaluateScores,
  partitionErrors,
  rankWords,
  selectState,
  validateSample,
  type Outcome,
  type Stat,
  type Visual,
  type Workshop as Experiment,
} from "@/content/academy/sim";
import { BookingDemo } from "./BookingDemo";
import css from "./Workshop.module.css";

type Props = { experiment: Experiment; observation?: string; onRecord: (s: string) => void };
type Note = Pick<Props, "onRecord" | "observation">;

function Stats({ items }: { items: Stat[] }) {
  return (
    <dl className={css.stats}>
      {items.map(([name, value]) => (
        <div key={name}>
          <dt>{name}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Choices({
  label,
  items,
  value,
  change,
}: {
  label: string;
  items: string[];
  value: number;
  change: (i: number) => void;
}) {
  return (
    <fieldset className={css.choices}>
      <legend>{label}</legend>
      <div>
        {items.map((item, i) => (
          <button type="button" key={item} aria-pressed={value === i} onClick={() => change(i)}>
            {item}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function Picture({ visual }: { visual: Visual }) {
  if (visual.kind === "timeline")
    return (
      <div className={css.timeline}>
        {visual.spans.map(([label, start, ms]) => (
          <div key={label}>
            <span>{label}</span>
            <div>
              <b style={{ left: (100 * start) / visual.max + "%", width: (100 * ms) / visual.max + "%" }} />
            </div>
            <span>
              {ms} {visual.unit ?? "мс"}
            </span>
          </div>
        ))}
        <small>
          Шкала от 0 до {visual.max} {visual.unit ?? "мс"}. Совпадающие участки выполняются параллельно.
        </small>
      </div>
    );
  if (visual.kind === "bars") {
    const max = Math.max(...visual.bars.map((b) => b[1]), visual.limit ?? 0, 1);
    return (
      <div className={css.bars}>
        {visual.bars.map(([label, n, unit]) => (
          <div key={label}>
            <div>
              <span>{label}</span>
              <strong>
                {Number(n.toFixed(2))} {unit}
              </strong>
            </div>
            <div className={css.track}>
              <span style={{ width: Math.max(0, (100 * n) / max) + "%" }} />
              {visual.limit !== undefined && <b style={{ left: (100 * visual.limit) / max + "%" }} />}
            </div>
          </div>
        ))}
        {visual.limit !== undefined && <small>Штрих отмечает лимит {visual.limit}</small>}
      </div>
    );
  }
  if (visual.kind === "rank")
    return (
      <ol className={css.ranking}>
        {visual.list.map(([label, note], i) => (
          <li key={label} data-mark={visual.highlight.includes(label)}>
            <span>{i + 1}</span>
            <div>
              <strong>{label}</strong>
              <small>{note}</small>
            </div>
            {visual.highlight.includes(label) && <Check size={18} aria-label="Подходит" />}
          </li>
        ))}
      </ol>
    );
  if (visual.kind === "page")
    return (
      <div className={css.frame}>
        <div className={css.phone}>
          <span className={css.notch} />
          <h4>{visual.title}</h4>
          {visual.rows.map((row) => (
            <p key={row}>{row}</p>
          ))}
          {visual.message && <div className={css.notice}>{visual.message}</div>}
          <span className={css.fakeAction} data-disabled={visual.disabled}>
            {visual.action}
          </span>
          {visual.extra && <small>{visual.extra}</small>}
        </div>
      </div>
    );
  return (
    <ol className={css.route}>
      {visual.steps.map(([name, detail], i) => (
        <li
          key={i}
          data-state={visual.stop === undefined || i < visual.stop ? "go" : i === visual.stop ? "stop" : "off"}
        >
          <span aria-hidden="true">{i === visual.stop ? "!" : i + 1}</span>
          <div>
            <b>{name}</b>
            <small>{detail}</small>
          </div>
          {i < visual.steps.length - 1 && <ChevronRight className={css.arrow} size={17} aria-hidden="true" />}
        </li>
      ))}
    </ol>
  );
}

export function Result({
  ok,
  report,
  stats,
  children,
  note,
  onRecord,
  observation,
}: Pick<Outcome, "ok" | "report" | "stats"> & Note & { children?: ReactNode; note: string }) {
  const entry = [note, stats.map((s) => s.join(" — ")).join(" · "), report].filter(Boolean).join("\n");
  const saved = observation === entry;
  return (
    <>
      {children}
      <div aria-live="polite" aria-atomic="true">
        {stats.length > 0 && <Stats items={stats} />}
        <div className={css.report} data-ok={ok}>
          <strong>
            {ok ? <CheckCheck aria-hidden="true" size={18} /> : <Lightbulb aria-hidden="true" size={18} />}
            {ok ? "Условие выполнено" : "Что изменилось"}
          </strong>
          <p>{report}</p>
        </div>
      </div>
      <button className={css.record} type="button" disabled={saved} onClick={() => onRecord(entry)}>
        {saved ? <Check size={16} /> : <BookmarkPlus size={16} />}
        {saved ? "Наблюдение в конспекте" : observation ? "Обновить запись в конспекте" : "Записать в конспект"}
      </button>
    </>
  );
}

function Scene({ experiment: scene, ...note }: Props & { experiment: Extract<Experiment, { type: "scene" }> }) {
  const [indices, setIndices] = useState(() => scene.selectors.map((s) => s[2] ?? 0));
  const outcome = selectState(scene, indices);
  const summary = scene.selectors.map(([label, choices], i) => label + " — " + choices[indices[i]]).join(" · ");
  return (
    <>
      {scene.selectors.map(([label, options], i) => (
        <Choices
          key={label}
          label={label}
          items={options}
          value={indices[i]}
          change={(j) => setIndices((old) => old.map((prev, k) => (i === k ? j : prev)))}
        />
      ))}
      <Result {...note} {...outcome} note={summary}>
        <Picture visual={outcome.visual} />
      </Result>
    </>
  );
}

function Partition({ exercise, ...note }: Note & { exercise: Extract<Experiment, { type: "partition" }> }) {
  const [parts, setParts] = useState(() => exercise.rows.map((r) => r[3]));
  const { groups, counts, ok } = partitionErrors(exercise.rows, parts);
  const names = ["Разработка", "Проверка", "Тест"];
  return (
    <>
      <div className={css.rows}>
        {exercise.rows.map(([id, group, excerpt], i) => (
          <label key={id} data-warning={groups.includes(group)}>
            <span>
              <b>
                {group} · {id}
              </b>
              {excerpt}
            </span>
            <select
              value={parts[i]}
              onChange={(event) => {
                const chosen = Number(event.target.value);
                setParts((p) => p.map((prev, j) => (i === j ? chosen : prev)));
              }}
            >
              {names.map((name, j) => (
                <option key={name} value={j}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <Result
        {...note}
        ok={ok}
        report={
          groups.length
            ? "События в разных разделах — " + groups.join(", ") + ". Перенеси связанные реплики вместе."
            : ok
              ? "Ни одно событие не попало в два раздела. Теперь проверь ещё и время получения примеров."
              : "Один из разделов пуст. Перенеси туда целую группу."
        }
        stats={names.map((n, i) => [n, String(counts[i])])}
        note={exercise.rows.map(([id], i) => id + " → " + names[parts[i]]).join(", ")}
      />
    </>
  );
}

function Validator({ exercise, ...note }: Note & { exercise: Extract<Experiment, { type: "validator" }> }) {
  const [value, setValue] = useState(exercise.candidate);
  const { ok, report, layer, quote } = validateSample(value, exercise.sentence, exercise.expected);
  const start = exercise.sentence.indexOf(quote);
  const names = ["JSON", "Схема", "Цитата", "Смысл"];
  return (
    <>
      <blockquote className={css.quote}>
        {exercise.sentence.slice(0, start)}
        <mark>{quote}</mark>
        {exercise.sentence.slice(start + quote.length)}
      </blockquote>
      <label className={css.editor}>
        Ответ помощника
        <textarea
          rows={5}
          lang="ru"
          spellCheck={false}
          value={value}
          maxLength={1024}
          onChange={(e) => setValue(e.target.value)}
        />
      </label>
      <Result
        {...note}
        ok={ok}
        report={report}
        stats={[]}
        note={"Пройдено проверок — " + layer + " / 4" + (quote ? ". Основание — «" + quote + "»" : "")}
      >
        <ol className={css.layers}>
          {names.map((n, i) => (
            <li key={n} data-pass={i < layer}>
              {i < layer ? "✓" : i === layer ? "×" : "·"} {n}
            </li>
          ))}
        </ol>
      </Result>
    </>
  );
}

function Threshold({ exercise: ex, ...note }: Note & { exercise: Extract<Experiment, { type: "threshold" }> }) {
  const [t, setT] = useState(60);
  const [limit, setLimit] = useState(4);
  const score = (x: number) => evaluateScores(ex.data, x, ex.miss, ex.alarm);
  const { rows, alerts, cost, cells } = score(t);
  const best = Math.min(
    ...[101, ...ex.data.map((d) => d[1])]
      .map(score)
      .filter((s) => s.alerts <= limit)
      .map((s) => s.cost),
  );
  const ok = alerts <= limit && cost === best;
  const pct = (n: number, d: number) => (d ? Math.round((1000 * n) / d) / 10 + "%" : "—");
  return (
    <>
      <Choices
        label="Мест в очереди"
        items={["2", "3", "4", "5", "6"]}
        value={limit - 2}
        change={(i) => setLimit(i + 2)}
      />
      <label className={css.slider}>
        Порог сигнала <b>{(t / 100).toFixed(2)}</b>
        <input type="range" min={0} max={100} value={t} onChange={(e) => setT(Number(e.target.value))} />
      </label>
      <div className={css.scores}>
        {rows.map((r) => (
          <div key={r.id} data-cell={r.cell}>
            <strong>{r.id}</strong>
            <div>
              <span style={{ width: r.score + "%" }} />
              <b style={{ left: t + "%" }} />
            </div>
            <span>{(r.score / 100).toFixed(2)}</span>
            <strong>{r.cell}</strong>
          </div>
        ))}
        <small>Тёмная линия — порог. TP и FN обозначают реальные сбои.</small>
      </div>
      <Result
        {...note}
        ok={ok}
        report={
          alerts > limit
            ? "Сигналов больше, чем мест. Подними порог или расширь очередь."
            : ok
              ? "Потери минимальны при выбранной ёмкости. Измени её на одно место и посмотри, когда решение поменяется."
              : "Вместимость соблюдена. Сравни соседние баллы, здесь ещё можно уменьшить потери."
        }
        note={`Порог ${t / 100}, вместимость ${limit}. TP ${cells.TP}, FP ${cells.FP}, FN ${cells.FN}, TN ${cells.TN}.`}
        stats={[
          ["Сигналы", alerts + " / " + limit],
          ["Потери", String(cost)],
          ["Precision", pct(cells.TP, alerts)],
          ["Recall", pct(cells.TP, cells.TP + cells.FN)],
        ]}
      >
        <div className={css.grid}>
          {Object.entries(cells).map(([key, n]) => (
            <span key={key} data-cell={key}>
              {key} <b>{n}</b>
            </span>
          ))}
        </div>
      </Result>
    </>
  );
}

function Contrast({ exercise, ...note }: Note & { exercise: Extract<Experiment, { type: "contrast" }> }) {
  const [fg, setFg] = useState(exercise.foreground);
  const [bg, setBg] = useState(exercise.background);
  const [showSample, setShowSample] = useState(false);
  const ratio = contrastRatio(fg, bg);
  const lowContrast = ratio < 4.5;
  return (
    <>
      <div className={css.pickers}>
        <label>
          <input type="color" value={fg} onChange={(e) => setFg(e.target.value)} />
          Текст · {fg}
        </label>
        <label>
          <input type="color" value={bg} onChange={(e) => setBg(e.target.value)} />
          Фон · {bg}
        </label>
      </div>
      <div className={css.comparison}>
        <div>
          <span>Контрольный образец</span>
          <div className={css.sample}>
            <b>Керамика для начинающих</b>
            <p>Воскресенье, 11:00 · осталось два места</p>
          </div>
        </div>
        <div>
          <span>Выбранные цвета · {lowContrast && !showSample ? "макет" : "тот же текст"}</span>
          {/* This visual duplicate can be intentionally illegible. The reference remains readable at every setting. */}
          <div className={css.sample} aria-hidden="true" style={{ background: bg, color: fg }}>
            {lowContrast && !showSample ? (
              <div className={css.strokes}>
                <span />
                <span />
                <span />
              </div>
            ) : (
              <>
                <b>Керамика для начинающих</b>
                <p>Воскресенье, 11:00 · осталось два места</p>
              </>
            )}
          </div>
        </div>
      </div>
      <p className="sr-only" role="status">
        Контраст {(Math.floor(ratio * 100) / 100).toFixed(2)} к 1.{" "}
        {lowContrast ? "Ниже порога для обычного текста." : "Достаточно для обычного текста."}
      </p>
      {lowContrast && (
        <label className={css.sampleToggle}>
          <input type="checkbox" checked={showSample} onChange={(e) => setShowSample(e.target.checked)} />
          Показать текст с низким контрастом для сравнения
        </label>
      )}
      <button
        type="button"
        className="kg-link min-h-11 self-start text-sm font-semibold text-signal"
        onClick={() => {
          setShowSample(false);
          setFg(exercise.foreground);
          setBg(exercise.background);
        }}
      >
        Вернуть исходные цвета
      </button>
      <Result
        {...note}
        ok={ratio >= 4.5}
        note={"Текст " + fg + ", фон " + bg}
        stats={[
          ["Контраст", (Math.floor(ratio * 100) / 100).toFixed(2) + "∶1"],
          ["Обычный текст", ratio >= 4.5 ? "AA ✓" : "Ниже AA"],
          ["Крупный", ratio >= 3 ? "AA ✓" : "Ниже AA"],
        ]}
        report={
          ratio >= 4.5
            ? "Пара подходит для обычного текста по контрасту AA. Отдельно проверь фокус, иконки и состояния ошибок."
            : "Для основного текста нужен контраст от 4,5∶1. Измени светлоту одного из цветов. Проверка использует исходное отношение без округления."
        }
      />
    </>
  );
}

function Retrieval({ exercise: ex, ...note }: Note & { exercise: Extract<Experiment, { type: "retrieval" }> }) {
  const [query, setQuery] = useState(ex.query);
  const [prod, setProd] = useState(0);
  const [active, setActive] = useState(0);
  const [order, setOrder] = useState(0);
  const run = (reverse: boolean) => rankWords(ex.documents, query, !!prod, !!active, reverse);
  const first = (rows: ReturnType<typeof run>) => (rows[0]?.hits.length ? rows[0].id : "Отказ");
  const rows = run(!!order);
  const found = first(rows);
  const other = first(run(!order));
  const original = query.trim().toLowerCase() === ex.query.toLowerCase();
  const ok = original && found === ex.answer && other === ex.answer && !!prod && !!active;
  return (
    <>
      <label className={css.editor}>
        Запрос из учебной базы
        <input
          type="text"
          className="mt-2 block min-h-11 w-full min-w-0 rounded-xl border border-slate-300 px-3 text-base font-normal"
          maxLength={140}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>
      <Choices label="Среда" items={["Все", "Только prod"]} value={prod} change={setProd} />
      <Choices label="Состояние" items={["Все версии", "Действующие"]} value={active} change={setActive} />
      <Choices label="Исходный порядок" items={["Прямой", "Обратный"]} value={order} change={setOrder} />
      <Result
        {...note}
        ok={ok}
        note={`Окружение ${prod ? "prod" : "любое"}, ${active ? "действующие" : "все версии"}, порядок ${order ? "обратный" : "прямой"}.`}
        stats={[
          ["Выбран", found],
          ["При развороте", other],
          ["Кандидаты", String(rows.length)],
        ]}
        report={
          !original
            ? "Можно исследовать свои формулировки. Для проверки верни исходный вопрос кнопкой «Заново»."
            : ok
              ? "Документ остаётся первым в обоих порядках. Проверь запрос, для которого слов в базе нет."
              : found !== other
                ? "При развороте победитель меняется. Сравни среду и возраст лидеров."
                : "Проверь, подходит ли среда и действует ли документ."
        }
      >
        <ol className={css.ranking}>
          {rows.map((d) => (
            <li key={d.id} data-mark={found === d.id}>
              <span>{d.hits.length}</span>
              <div>
                <strong>
                  {d.id} · {d.env} · {d.current ? "действует" : "устарела"}
                </strong>
                <small>{d.words}</small>
                <small>Совпало — {d.hits.join(", ") || "нет слов"}</small>
              </div>
            </li>
          ))}
        </ol>
      </Result>
    </>
  );
}

function Exercise({ experiment, ...note }: Props) {
  switch (experiment.type) {
    case "retrieval":
      return <Retrieval {...note} exercise={experiment} />;
    case "prototype":
      return <BookingDemo {...experiment} {...note} />;
    case "scene":
      return <Scene {...note} experiment={experiment} />;
    case "partition":
      return <Partition {...note} exercise={experiment} />;
    case "validator":
      return <Validator {...note} exercise={experiment} />;
    case "threshold":
      return <Threshold {...note} exercise={experiment} />;
    case "contrast":
      return <Contrast {...note} exercise={experiment} />;
  }
}

export function Workshop(props: Props) {
  const { experiment } = props;
  const [version, setVersion] = useState(0);
  return (
    <section className={css.workshop} aria-label="Тренажёр">
      <div className={css.top}>
        <span>
          <FlaskConical size={18} aria-hidden="true" />
          Тренажёр
        </span>
        <button type="button" onClick={() => setVersion((n) => n + 1)}>
          <RotateCcw size={15} aria-hidden="true" />
          Заново
        </button>
      </div>
      <h3>{experiment.title}</h3>
      <p>{experiment.goal}</p>
      <div className={css.paper}>
        <Exercise key={version} {...props} />
      </div>
      <details>
        <summary>Подсказка</summary>
        <p>{experiment.hint}</p>
      </details>
    </section>
  );
}
