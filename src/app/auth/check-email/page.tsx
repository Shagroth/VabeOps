import { MailCheck } from "lucide-react";
import { AccessBox } from "@/components/academy/AccessBox";

export default function CheckEmailPage() {
  return (
    <AccessBox
      title="Проверь почту"
      lead="Отправили письмо со ссылкой для входа в KiteGrip. Открой его на устройстве, с которого хочешь войти."
    >
      <div className="flex gap-3 rounded-2xl bg-sky-tint p-4 text-sm leading-relaxed text-sky-deep">
        <MailCheck className="mt-0.5 shrink-0" size={19} />
        <p>Если через несколько минут письма нет, загляни в папку «Спам» и проверь адрес.</p>
      </div>
    </AccessBox>
  );
}
