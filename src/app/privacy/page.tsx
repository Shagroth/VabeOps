import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";

export const metadata = {
  title: "Обработка данных заявки",
  robots: { index: false, follow: false },
};

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-paper text-graphite">
      <Header />
      <main id="main-content" className="flex-1">
        <section className="mx-auto max-w-[720px] px-6 py-16 lg:px-10">
          <h1 className="text-2xl font-semibold tracking-tight">Как обрабатываются данные заявки</h1>
          <p className="mt-4 text-sm text-graphite-muted">
            Здесь описано, как школа работает с заявками, учебными работами и сертификатами.
          </p>

          <div className="mt-8 flex flex-col gap-6 text-sm">
            <div>
              <h2 className="font-medium text-graphite">Что собираем</h2>
              <p className="mt-1 text-graphite-muted">
                Имя, email, свободный текст об опыте с AI-агентами и о рабочей задаче — именно то,
                что ты вводишь в форму заявки, и выбранный курс. Ничего больше о тебе не собирается.
              </p>
            </div>
            <div>
              <h2 className="font-medium text-graphite">Зачем</h2>
              <p className="mt-1 text-graphite-muted">
                Только чтобы рассмотреть заявку и решить, пригласить ли тебя на курс.
                Мы не включаем текст заявки в письмо администратору и не используем заявку для рекламы. Для отправки писем используем Resend.
              </p>
            </div>
            <div>
              <h2 className="font-medium text-graphite">Учебные работы и ИИ</h2>
              <p className="mt-1 text-graphite-muted">
                Кабинет хранит номер шага, версии отправленных работ, оценки и комментарии. Черновики уроков сохраняются в браузере.
                Если разрешишь проверку ИИ для конкретной версии, её текст и ответы по заданию сможет получить подключённый школой ИИ-сервис.
                Имя и адрес аккаунта отдельно ему не отправляем. Не включай их в текст работы. Без согласия доступ агенту закрыт.
                ИИ-разбор помечаем в кабинете. Чтобы попросить повторную проверку наставником, отправь новую версию без согласия на ИИ.
              </p>
            </div>
            <div>
              <h2 className="font-medium text-graphite">Сертификаты о прохождении курса</h2>
              <p className="mt-1 text-graphite-muted">
                Для выдачи и последующей проверки сертификата храним имя и фамилию с сертификата,
                название курса, дату выдачи и случайный код. PDF доступен участнику в личном кабинете.
                По ссылке с сертификата можно увидеть курс и дату выдачи. При проверке имени сайт
                сообщает только, совпадает ли введённое имя с указанным при выдаче.
              </p>
            </div>
            <div>
              <h2 className="font-medium text-graphite">Счётчики открытых модулей</h2>
              <p className="mt-1 text-graphite-muted">
                На страницах открытых модулей считается, сколько раз модуль открыли и сколько раз дошли
                до лаборатории и артефакта. Это общие числа по дням. В них нет ни имён, ни email, ни
                IP-адресов, ни cookie: понять по ним, кто именно проходил модуль, нельзя.
              </p>
            </div>
            <div>
              <h2 className="font-medium text-graphite">Кто видит</h2>
              <p className="mt-1 text-graphite-muted">
                Заявки доступны администратору школы. Учебные работы видят ученик и проверяющие. Участники потока видят только те решения, которыми ученик решил поделиться.
              </p>
            </div>
            <div>
              <h2 className="font-medium text-graphite">Сколько хранится</h2>
              <p className="mt-1 text-graphite-muted">
                На время набора и обучения. Если хочешь, чтобы твою заявку удалили раньше — напиши
                автору напрямую по контакту, который он использовал, когда приглашал тебя.
              </p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
