"use client";
import { useActionState } from "react";
import { Mail } from "lucide-react";
import { testApplicationNotice } from "@/app/apply/actions";
import { Submit } from "./AdminControls";
import css from "./School.module.css";

export function TestNotification({ address }: { address: string }) {
  const [result, action] = useActionState(testApplicationNotice, "");
  return (
    <form action={action} className={css.stack}>
      <div>
        <Submit
          variant="secondary"
          ask={"Отправить проверочное письмо на " + address + "? Данные заявок в него не попадут."}
        >
          <Mail size={16} />
          Отправить проверочное письмо
        </Submit>
      </div>
      <div role="status">
        {result === "ok" && (
          <p className={css.help}>
            Сервис принял проверочное письмо. Загляни во входящие и спам. Повторные нажатия в течение минуты могут
            объединяться.
          </p>
        )}
        {result === "error" && (
          <p className={css.help}>
            Письмо не отправлено. Проверь адрес для заявок, домен отправителя и подключение к почтовому сервису.
          </p>
        )}
      </div>
    </form>
  );
}
