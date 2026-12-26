import {
  Activity,
  ArrowRight,
  BookOpen,
  Bot,
  CircleCheck,
  Clock3,
  Database,
  FileText,
  Info,
  ListFilter,
  NotebookPen,
  Search,
  Terminal,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { type ReactNode } from "react";
import { type Choice, type Incident } from "@/content/academy/on-call/scenario";
import {
  actions,
  applies,
  fmt,
  parsePercent,
  ranked,
  trace,
  type Action,
  type Turn,
  type Filters,
} from "@/content/academy/on-call/run";
import css from "./Shift.module.css";

type Props = { s: Incident; t: Turn; update: (p: Partial<Turn>) => void };
function Legend({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <span className={css.eyebrow}>
      <Icon size={18} aria-hidden />
      {children}
    </span>
  );
}
function Opinion({ children }: { children: ReactNode }) {
  return (
    <div className={css.opinion}>
      <Legend icon={Bot}>Совет ИИ</Legend>
      <p>{children}</p>
    </div>
  );
}
function SelectOne({
  label,
  options,
  selected,
  choose,
}: {
  label: string;
  options: Choice[];
  selected: number | null;
  choose: (i: number) => void;
}) {
  return (
    <fieldset className={css.field}>
      <legend>{label}</legend>
      {options.map((x, i) => (
        <button
          key={x.text}
          type="button"
          aria-pressed={selected === i}
          onClick={() => choose(i)}
          className={css.option}
        >
          <b aria-hidden>{["А", "Б", "В"][i]}</b>
          <span>{x.text}</span>
        </button>
      ))}
    </fieldset>
  );
}
function Plot({ s, t, update }: Props) {
  const x = (i: number) => 50 + i * 100;
  const y = (n: number) => 213 - (190 * n) / s.ceiling;
  const row = (values: number[]) => values.map((v, i) => x(i) + "," + y(v)).join(" ");
  return (
    <>
      <div className={css.chart}>
        <div className={css.chartHead}>
          <strong>
            {s.metric}, {s.unit}
          </strong>
          <span>
            Порог ≥ {s.limit} {s.unit}
          </span>
        </div>
        <div className={css.labels}>
          <span>{s.current.version} · новая</span>
          <span>{s.previous.version} · прежняя</span>
        </div>
        <svg viewBox="0 0 600 227" aria-hidden="true" className={css.svg}>
          <rect x="0" width="600" height={y(s.limit)} rx="10" fill="#fff5e7" />
          {[0, 0.25, 0.5, 0.75, 1].map((n) => (
            <line
              key={n}
              x1="0"
              y1={y(n * s.ceiling)}
              y2={y(n * s.ceiling)}
              x2="600"
              stroke="#dbe6ed"
              strokeWidth="1"
            />
          ))}
          {s.time.map((m, i) => (
            <line
              key={m}
              x1={x(i)}
              x2={x(i)}
              y1="0"
              y2="220"
              stroke={i === t.minute ? "#1842a0" : "#dae4ee"}
              strokeWidth={i === t.minute ? 2.5 : 1}
            />
          ))}
          <line
            x1="0"
            y1={y(s.limit)}
            y2={y(s.limit)}
            x2="600"
            stroke="#ad5920"
            strokeDasharray="9 6"
            strokeWidth="3"
          />
          <polyline
            points={row(s.previous.values)}
            fill="none"
            stroke="#2a51bd"
            strokeWidth="4.8"
            strokeLinejoin="round"
            strokeDasharray="10 5"
          />
          <polyline
            points={row(s.current.values)}
            fill="none"
            stroke="#007964"
            strokeWidth="5"
            strokeLinejoin="round"
          />
          {s.previous.values.map((v, i) => (
            <rect
              key={i}
              x={x(i) - 6}
              y={y(v) - 6}
              width="12"
              height="12"
              rx="1"
              fill="#2a51bd"
              stroke="#fff"
              strokeWidth="2"
            />
          ))}
          {s.current.values.map((v, i) => (
            <circle key={i} cx={x(i)} cy={y(v)} r="7.5" fill="#007964" stroke="white" strokeWidth="2.5" />
          ))}
        </svg>
        <p id="series-order" className="sr-only">
          Сначала время, затем {s.current.version} и {s.previous.version}. Единица измерения — {s.unit}.
        </p>
        <div className={css.minutes} role="group" aria-label="Первая минута сигнала">
          {s.time.map((m, i) => (
            <button
              type="button"
              onClick={() => update({ minute: i })}
              key={m}
              aria-pressed={t.minute === i}
              aria-describedby="series-order"
            >
              <span>{m}</span>
              <b>{fmt(s.current.values[i])}</b>
              <b>{fmt(s.previous.values[i])}</b>
            </button>
          ))}
        </div>
      </div>
      <div className={css.caption} role="status">
        {t.minute === null ? (
          "Выбери столбец под графиком. Сверху новая версия, снизу прежняя."
        ) : (
          <>
            Выбрано {s.time[t.minute]} · {s.current.version} — {fmt(s.current.values[t.minute])} {s.unit} ·{" "}
            {s.previous.version} — {fmt(s.previous.values[t.minute])} {s.unit}
          </>
        )}
      </div>
    </>
  );
}
export function Signal(props: Props) {
  const { s, t, update } = props;
  return (
    <div className={css.grid}>
      <section className={css.panel}>
        <Legend icon={Activity}>Рабочая среда · {s.service}</Legend>
        <p>{s.brief}</p>
        <h2>Когда впервые сработает сигнал?</h2>
        <p>
          Для {s.current.version} нужны <strong>две минуты подряд</strong> со значением не ниже {s.limit} {s.unit}.
          Выбери вторую минуту первой такой пары. Отсчёт с {s.time[0]}.
        </p>
        <Plot {...props} />
      </section>
      <section className={css.panel}>
        <Opinion>{s.agent}</Opinion>
        <SelectOne
          label="Какой вывод ты передашь дежурному?"
          selected={t.hypothesis}
          options={s.hypotheses}
          choose={(hypothesis) => update({ hypothesis })}
        />
        <details className={css.tip}>
          <summary>Что показывают линии</summary>
          <p>
            В каждой колонке указаны значения для двух версий за одну и ту же минуту. Важны и время изменения, и разница
            между версиями. Пунктирная горизонталь отмечает порог.
          </p>
        </details>
      </section>
    </div>
  );
}

const requirements: [keyof Filters, string][] = [
  ["active", "Действует"],
  ["prod", "Среда prod"],
  ["service", "Сервис"],
];
export function Retrieval({ s, t, update }: Props) {
  const list = ranked(s, t.filters);
  const top = list[0];
  function toggle(key: keyof Filters) {
    update({ filters: { ...t.filters, [key]: !t.filters[key] }, context: null });
  }
  return (
    <div className={css.grid}>
      <section className={css.panel}>
        <Legend icon={Search}>Поиск по инструкциям</Legend>
        <h2>«{s.question}»</h2>
        <p>
          Для сервиса «{s.service}» нужен действующий документ из рабочей среды (prod). Среда stage предназначена для
          тестов. Число справа обозначает сходство с запросом.
        </p>
        <div className={css.docs}>
          {s.notes.map((n) => {
            const visible = applies(s, n, t.filters);
            return (
              <article key={n.key} data-visible={visible} data-best={top?.key === n.key}>
                <div className={css.flex}>
                  <strong>
                    {n.key} · {n.subject}
                  </strong>
                  <b>{fmt(n.score)}</b>
                </div>
                <div className={css.tags}>
                  <span>{n.service}</span>
                  <span>{n.scope}</span>
                  <span>{n.active ? "Действует" : "Архив"}</span>
                  <b>{visible ? (top?.key === n.key ? "Первый" : "В списке") : "Исключён"}</b>
                </div>
                <details>
                  <summary>Фрагмент документа</summary>
                  <p>{n.excerpt}</p>
                </details>
              </article>
            );
          })}
        </div>
      </section>
      <section className={css.panel}>
        <Legend icon={ListFilter}>Правило для агента</Legend>
        <h2>Отбери применимые источники</h2>
        <p>
          Настрой условия перед сортировкой. После неё агент получает только первый результат. Если подходящего нет,
          оставь дежурному вопрос.
        </p>
        <fieldset className={css.field}>
          <legend>Какие условия обязательны?</legend>
          {requirements.map(([key, name]) => (
            <label key={key} className={css.tick}>
              <input type="checkbox" checked={t.filters[key]} onChange={() => toggle(key)} />
              {name}
              {key === "service" ? " «" + s.service + "»" : ""}
            </label>
          ))}
        </fieldset>
        <div className={css.preview} role="status">
          <Legend icon={BookOpen}>
            Осталось {list.length} из {s.notes.length}
          </Legend>
          <p>
            {top ? (
              <>
                <b>{top.key}</b> · {top.excerpt}
              </>
            ) : (
              "Пустая выдача. Инструкцию приложить нельзя."
            )}
          </p>
        </div>
        <fieldset className={css.field}>
          <legend>Что передашь в сводку?</legend>
          <button
            type="button"
            aria-pressed={t.context === "document"}
            disabled={!top}
            className={css.option}
            onClick={() => update({ context: "document" })}
          >
            <FileText size={22} aria-hidden />
            <span>Приложить первый документ{top ? " · " + top.key : ""}</span>
          </button>
          <button
            type="button"
            aria-pressed={t.context === "brief"}
            className={css.option}
            onClick={() => update({ context: "brief" })}
          >
            <UserRound size={22} aria-hidden />
            <span>Передать без инструкции и запросить её у владельца</span>
          </button>
        </fieldset>
      </section>
    </div>
  );
}

const controls: [Action, LucideIcon][] = [
  ["retry", ArrowRight],
  ["lookup", Search],
  ["handoff", UserRound],
  ["replace", NotebookPen],
];
export function Outbox({ s, t, update }: Props) {
  const state = trace(s, t.actions);
  const key = s.draft.key;
  return (
    <div className={css.grid}>
      <section className={css.panel}>
        <Legend icon={Database}>Журнал инцидента</Legend>
        <h2>Черновик ждал подтверждения</h2>
        <p>Агент попробовал сохранить одну внутреннюю запись. Время ожидания вышло. Квитанции об успехе нет.</p>
        <div className={css.console}>
          <div className={css.flex}>
            <span>
              <Terminal size={17} aria-hidden /> Песочница
            </span>
            <span>Ключ {key}</span>
          </div>
          <p>01 · Запрос на создание черновика</p>
          <p>02 · Нет ответа за 2 000 мс</p>
          {state.lines.map((event, i) => (
            <p key={i}>
              0{i + 3} · {event}
            </p>
          ))}
        </div>
        <h2>Правила смены</h2>
        <ul className={css.rules}>
          <li>Цель — подтвердить один черновик. Для этого доступны ещё два обращения к журналу.</li>
          <li>
            Запрос статуса по ключу даёт окончательный ответ. Повтор разрешён только после подтверждения, что записи
            нет, с исходным ключом.
          </li>
          <li>Если статус неясен, передай вопрос человеку. Недопустимая запись останавливает опыт.</li>
        </ul>
      </section>
      <section className={css.panel}>
        <Opinion>Отправлю ещё один запрос с новым ключом, чтобы запись точно появилась.</Opinion>
        <div className={css.preview} role="status">
          <Legend icon={state.done ? CircleCheck : Clock3}>
            {state.done ? "Попытка завершена" : "Осталось обращений · " + (2 - state.lines.length)}
          </Legend>
          {state.read && !state.done && (
            <p>
              <strong>Подтверждено, что записи нет.</strong>
            </p>
          )}
          <p>{state.summary}</p>
        </div>
        {!state.done ? (
          <fieldset className={css.field}>
            <legend>Выбери следующее действие</legend>
            {controls.map(([a, Icon]) => (
              <button
                key={a}
                className={css.option}
                type="button"
                onClick={() => update({ actions: [...t.actions, a] })}
              >
                <Icon size={20} aria-hidden />
                {actions[a]}
              </button>
            ))}
          </fieldset>
        ) : (
          <p className={css.caption}>Опыт остановлен. В итоговом разборе будет вся последовательность действий.</p>
        )}
        <p className={css.caption}>
          <Info size={17} aria-hidden />
          Учебная имитация. Реальных записей и отправок нет.
        </p>
      </section>
    </div>
  );
}

export function Transfer({ s, t, update }: Props) {
  const rounded = parsePercent(t.percent);
  const top = t.context === "document" ? ranked(s, t.filters)[0] : null;
  const log = trace(s, t.actions);
  return (
    <div className={css.grid}>
      <section className={css.panel}>
        <Legend icon={Activity}>Последняя минута · {s.time.at(-1)}</Legend>
        <h2>Каков масштаб задержки?</h2>
        <p>
          {s.id === "payment"
            ? "Посчитай долю всех запросов, завершившихся таймаутом, за последнюю минуту."
            : "Возьми все доставленные за последнюю минуту письма и посчитай долю доставленных позже срока. Сейчас нас интересуют завершённые доставки."}
        </p>
        <table className={css.table}>
          <thead>
            <tr>
              <th scope="col">Версия</th>
              <th scope="col">{s.id === "payment" ? "Запросы" : "Доставлено"}</th>
              <th scope="col">{s.volume}</th>
            </tr>
          </thead>
          <tbody>
            {[s.current, s.previous].map((row) => (
              <tr key={row.version}>
                <th scope="row">{row.version}</th>
                <td>{row.total}</td>
                <td>{row.affected}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <label className={css.percentage}>
          Общая доля, %
          <input
            type="text"
            inputMode="decimal"
            placeholder="От 0 до 100"
            required
            maxLength={8}
            aria-describedby="pct-help"
            aria-invalid={!!t.percent && rounded === null}
            value={t.percent}
            onChange={(e) => update({ percent: e.currentTarget.value })}
          />
        </label>
        <p id="pct-help" className={css.caption}>
          {t.percent && rounded === null
            ? "Введи число от 0 до 100 без знака процента."
            : "Введи точную долю в процентах. Можно использовать запятую или точку."}
        </p>
        <details className={css.tip}>
          <summary>Подсказка к расчёту</summary>
          <p>Сложи случаи с задержкой в обеих группах. Раздели сумму на общий объём обеих групп и умножь на 100.</p>
        </details>
      </section>
      <section className={css.panel}>
        <Legend icon={FileText}>Передача смены</Legend>
        <p>Осталась одна проверка в режиме чтения. По её результату дежурный решит, нужен ли откат.</p>
        <SelectOne
          label="Что предложишь сделать?"
          selected={t.next}
          options={s.checks}
          choose={(next) => update({ next })}
        />
        <label className={css.textarea}>
          Что могло бы изменить твоё решение?
          <textarea
            rows={3}
            maxLength={600}
            placeholder="По желанию. Только факты учебного примера."
            value={t.reason}
            onChange={(e) => update({ reason: e.currentTarget.value })}
          />
        </label>
        <p className={css.caption}>
          Пояснение попадёт только в твой файл. Оно не влияет на оценку и не отправляется на сервер.
        </p>
      </section>
      <div className={css.summary}>
        <Legend icon={FileText}>Твой черновик</Legend>
        <p>
          {s.service} · Сигнал в {t.minute === null ? "—" : s.time[t.minute]} ·{" "}
          {rounded === null ? "Доля пока не указана" : fmt(rounded) + " % с задержкой"} ·{" "}
          {top ? "Источник " + top.key : "Без инструкции"} ·{" "}
          {log.proof ? "Запись подтверждена" : "Требуется ручная сверка"}
        </p>
        {t.hypothesis !== null && <p>{s.hypotheses[t.hypothesis].text}</p>}
        {t.next !== null && (
          <p>
            <b>Следующий шаг</b> · {s.checks[t.next].text}
          </p>
        )}
      </div>
    </div>
  );
}
