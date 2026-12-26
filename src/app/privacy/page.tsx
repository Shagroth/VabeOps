import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";

export const metadata = {
  title: "Как школа использует данные",
  robots: { index: false, follow: false },
};

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-paper text-graphite">
      <Header />
      <main id="main-content" className="flex-1">
        <section className="mx-auto max-w-[720px] px-6 py-16 lg:px-10">
          <h1 className="text-2xl font-semibold tracking-tight">Как школа использует данные</h1>
          <p className="mt-4 text-sm text-graphite-muted">
            Здесь описано, как школа работает с заявками, учебными работами и сертификатами.
          </p>

          <div className="mt-8 flex flex-col gap-6 text-sm">
            <div>
              <h2 className="font-medium text-graphite">Что собираем</h2>
              <p className="mt-1 text-graphite-muted">
                В заявке сохраняем выбранный курс, имя, email, твои ответы об опыте и цели обучения, дату, отметку о
                согласии, статус рассмотрения и отправки уведомления.
              </p>
            </div>
            <div>
              <h2 className="font-medium text-graphite">Зачем</h2>
              <p className="mt-1 text-graphite-muted">
                Обрабатываем заявку, чтобы рассмотреть её, зачислить тебя в подходящий поток и прислать ссылку для
                входа. Мы не включаем текст заявки в письмо администратору и не используем заявку для рекламы. Для
                отправки писем используем Resend.
              </p>
            </div>
            <div>
              <h2 className="font-medium text-graphite">Учебные работы и ИИ</h2>
              <p className="mt-1 text-graphite-muted">
                Кабинет хранит номер шага, версии отправленных работ, оценки и комментарии. Черновики уроков сохраняются
                в браузере. Заметки к тренировочным задачам остаются на открытой странице. Можно скачать их и свои
                принятые работы на устройство. Если разрешишь проверку ИИ для конкретной версии, её текст и ответы по
                заданию сможет получить подключённый школой ИИ-сервис. Имя и адрес аккаунта отдельно ему не отправляем.
                Не включай их в текст работы. Без согласия доступ агенту закрыт. ИИ-разбор помечаем в кабинете. Чтобы
                попросить повторную проверку наставником, отправь новую версию без согласия на ИИ.
              </p>
            </div>
            <div>
              <h2 className="font-medium text-graphite">Сертификаты о прохождении курса</h2>
              <p className="mt-1 text-graphite-muted">
                Для выдачи и последующей проверки сертификата храним имя и фамилию с сертификата, название курса, дату
                выдачи и случайный код. PDF доступен участнику в личном кабинете. По ссылке с сертификата можно увидеть
                курс и дату выдачи. При проверке имени сайт сообщает только, совпадает ли введённое имя с указанным при
                выдаче.
              </p>
            </div>
            <div>
              <h2 className="font-medium text-graphite">Счётчики открытых модулей</h2>
              <p className="mt-1 text-graphite-muted">
                На страницах открытых модулей считается, сколько раз модуль открыли и сколько раз дошли до лаборатории и
                артефакта. Это общие числа по дням. По этим числам нельзя понять, кто проходил модуль. Счётчики не
                содержат имён, email, IP-адресов и cookie.
              </p>
            </div>
            <div>
              <h2 className="font-medium text-graphite">Кто видит</h2>
              <p className="mt-1 text-graphite-muted">
                Заявки доступны администратору школы. Учебные работы видят ученик и проверяющие. Участники потока видят
                только те решения, которыми ученик решил поделиться.
              </p>
            </div>
            <div>
              <h2 className="font-medium text-graphite">Хранение заявки</h2>
              <p className="mt-1 text-graphite-muted">
                На время набора и обучения. Если хочешь, чтобы твою заявку удалили раньше — напиши автору напрямую по
                контакту, который он использовал, когда приглашал тебя.
              </p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
