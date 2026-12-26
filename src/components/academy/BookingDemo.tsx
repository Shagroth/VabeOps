"use client";

import { useState } from "react";
import { ArrowLeft, CalendarDays, Check, CheckCircle2, Clock3, MapPin, UsersRound } from "lucide-react";
import css from "./BookingDemo.module.css";

type Screen = "choose" | "confirm" | "sending" | "full" | "success" | "exit";

export function BookingDemo({
  time,
  place,
  observation,
  onRecord,
}: {
  time: string;
  place: string;
  observation?: string;
  onRecord: (s: string) => void;
}) {
  const [screen, setScreen] = useState<Screen>("choose");
  const [simulate, setSimulate] = useState(false);
  const [closed, setClosed] = useState(false);
  const [slot, setSlot] = useState<number | null>(null);
  const [contact, setContact] = useState(false);
  const slotName = slot === 0 ? time : "16:00–17:30";
  const result =
    screen === "full"
      ? "На выбранное утро мест нет. Запись не создана, данные формы сохранены."
      : screen === "success"
        ? "После ответа расписания гость видит номер записи и интервал " + slotName + "."
        : screen === "exit"
          ? "Гость вышел без записи. Другое время не выбрано автоматически."
          : "";
  const note = result + (closed && screen === "success" ? " Утреннее место заняли, другое время выбрано вручную." : "");
  function chooseAgain() {
    setScreen("choose");
    if (closed && slot === 0) setSlot(null);
  }
  return (
    <div className={css.demo}>
      <label className={css.control}>
        <input
          type="checkbox"
          checked={simulate}
          disabled={closed || screen === "success" || screen === "exit"}
          onChange={(e) => setSimulate(e.target.checked)}
        />
        Разыграть потерю места на 11:00 при отправке
      </label>
      <div className={css.stage}>
        <div className={css.device}>
          <div className={css.nav}>
            {screen === "confirm" ? (
              <button type="button" onClick={chooseAgain} aria-label="Изменить время">
                <ArrowLeft size={17} />
              </button>
            ) : (
              <span className={css.logo}>глина.</span>
            )}
            <span>Студия керамики</span>
          </div>
          <div aria-live="polite" className={css.screen}>
            {screen === "choose" && (
              <>
                <div className={css.poster} aria-hidden="true">
                  <svg viewBox="0 0 320 118" fill="none">
                    <path d="M-2 88Q110 51 242 82T330 99V123H-2Z" fill="#efb194" />
                    <ellipse cx="173" cy="91" rx="94" ry="12" fill="#bd7959" opacity=".4" />
                    <path d="M197 31c72-18 59 56 0 43" stroke="#994227" strokeWidth="11" />
                    <path d="M100 26q1 65 32 70h48q32-5 33-70" fill="#b95234" />
                    <path d="M109 56q37 23 97 0l-5 12q-42 20-87-1Z" fill="#ffe9cf" />
                    <ellipse cx="156.5" cy="26" rx="56.5" ry="15" fill="#ffe0c7" />
                    <ellipse cx="156.5" cy="26" rx="48" ry="10.5" fill="#7a3224" />
                    <path
                      d="M56 20q2 17 16 17-14 1-16 18-2-17-16-18 14 0 16-17M260 58q1 9 10 10-9 0-10 10-1-10-10-10 9-1 10-10"
                      fill="#fff5d8"
                    />
                  </svg>
                </div>
                <h4>Первая чашка</h4>
                <p>Для новичков · 90 минут</p>
                <div className={css.line}>
                  <CalendarDays size={16} />
                  Вс, 18 апреля · Тбилиси
                </div>
                <div className={css.slots}>
                  {[time, "16:00–17:30"].map((v, i) => (
                    <button
                      key={v}
                      type="button"
                      aria-pressed={slot === i}
                      disabled={i === 0 && closed}
                      onClick={() => setSlot(i)}
                    >
                      <b>
                        {slot === i && <Check size={13} />}
                        {v}
                      </b>
                      <span>{i === 0 ? (closed ? "Мест нет" : "2 места") : "5 мест"}</span>
                    </button>
                  ))}
                </div>
                <p>
                  <b>45 ₾</b> · материалы включены
                  <br />
                  Оплата в студии
                </p>
                <button
                  className={css.primary}
                  type="button"
                  disabled={slot === null}
                  onClick={() => setScreen("confirm")}
                >
                  Проверить детали
                </button>
                {closed && (
                  <button type="button" className={css.secondary} onClick={() => setScreen("exit")}>
                    Уйти без записи
                  </button>
                )}
              </>
            )}
            {screen === "confirm" && (
              <>
                <h4>Проверьте детали</h4>
                <Summary time={slotName} place={place} />
                <button type="button" className={css.secondary} onClick={chooseAgain}>
                  Изменить время
                </button>
                <label className={css.control}>
                  <input type="checkbox" checked={contact} onChange={(e) => setContact(e.target.checked)} />
                  Учебный контакт Ники
                </label>
                <p>Место закрепится, когда вы получите номер записи.</p>
                <button type="button" className={css.primary} disabled={!contact} onClick={() => setScreen("sending")}>
                  Отправить запрос
                </button>
              </>
            )}
            {screen === "sending" && (
              <>
                <Clock3 size={32} />
                <h4>Проверяем место</h4>
                <p>Вы отправили запрос на {slotName}. Место пока не подтверждено. Повторять запрос не нужно.</p>
              </>
            )}
            {screen === "full" && (
              <>
                <UsersRound size={32} />
                <h4>Место на 11:00 уже заняли</h4>
                <p>Запись не создана. Мы сохранили занятие и контакт в этой форме.</p>
                <button type="button" className={css.primary} onClick={chooseAgain}>
                  Другое время
                </button>
                <button type="button" className={css.secondary} onClick={() => setScreen("exit")}>
                  Уйти без записи
                </button>
              </>
            )}
            {screen === "success" && (
              <>
                <CheckCircle2 size={32} />
                <h4>Вы записаны</h4>
                <p>Запись № KG-42</p>
                <Summary time={slotName} place={place} />
              </>
            )}
            {screen === "exit" && (
              <>
                <h4>Запись не создана</h4>
                <p>Вы не выбрали другое время. Оплаты не было.</p>
              </>
            )}
          </div>
        </div>
        {screen === "sending" && (
          <button
            type="button"
            className={css.trigger}
            onClick={() => {
              if (simulate && slot === 0) {
                setClosed(true);
                setScreen("full");
              } else setScreen("success");
            }}
          >
            Сымитировать ответ расписания →
          </button>
        )}
      </div>
      <p className={css.caption}>Учебный макет. Все действия происходят в браузере. Данные мастерской вымышлены.</p>
      {result && (
        <div className={css.result}>
          <b>Итог прогона</b>
          <p>{result}</p>
          <button type="button" disabled={note === observation} onClick={() => onRecord(note)}>
            {note === observation ? "✓ Записано в конспект" : "Записать в конспект"}
          </button>
        </div>
      )}
    </div>
  );
}

function Summary({ time, place }: { time: string; place: string }) {
  return (
    <div className={css.summary}>
      <b>Первая чашка · 1 гость</b>
      <div className={css.line}>
        <CalendarDays size={16} />
        18 апреля · {time}
      </div>
      <div className={css.line}>
        <MapPin size={16} />
        Тбилиси · {place}
      </div>
      <p>45 ₾ · оплата в студии</p>
    </div>
  );
}
