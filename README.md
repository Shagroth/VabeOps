# KiteGrip

[Школа практической работы с ИИ](https://kitegrip.com/learn). Шесть программ ведут от конкретной задачи к проверяемой работе. Первые два модуля каждого курса открыты, оставшиеся три доступны ученикам после зачисления и открытия модуля в потоке.

- [First Flight](https://kitegrip.com/first-flight) для начинающих
- [KiteGrip for Designers](https://kitegrip.com/learn/ai-design) для дизайнеров и продуктовых команд
- [KiteGrip for Engineers](https://kitegrip.com/demo-course) для разработчиков, DevOps и SRE
- [AI Engineering](https://kitegrip.com/learn/ai-engineering) про оценку качества и стоимости ИИ
- [RAG Engineering](https://kitegrip.com/learn/rag-engineering) про поиск и проверку источников
- [Production AI Agents](https://kitegrip.com/learn/production-agents) про надёжность и эксплуатацию агентов

[Подбор программы для команды](https://kitegrip.com/teams) включает планировщик учебной нагрузки и буклет с примерами демонстраций.

## Локальная разработка

Проект работает на Node.js 22, Next.js App Router, TypeScript, Tailwind, Prisma и PostgreSQL. Для входа и уведомлений используются Auth.js, Resend и ключи доступа WebAuthn. Для видео предусмотрены подписанные ссылки на S3-совместимое хранилище.

1. Создай локальный `.env` по `.env.example`. Подключи отдельную базу разработки. Для тестов используй учебные аккаунты. Реальные ключи и данные не помещай в репозиторий.
2. Установи зависимости через `npm ci`.
3. Примени миграции к пустой локальной базе через `npx prisma migrate deploy`. Адрес базы берётся из `DATABASE_URL`.
4. Запусти `npm run dev`. Перед правками проверь указания в [AGENTS.md](AGENTS.md).

## Проверки

```sh
npx prisma generate
npx prisma validate
npm run lint
npx tsc --noEmit
npm test
npm run build
```

## Материалы для сопровождения

- [Каталог, кабинеты, зачёт и проверка релиза](docs/academy.md)
- [Проверка работ через MCP](docs/reviewer.md)
- [Выпуск на Railway и действия при сбоях](docs/production-runbook.md)

Управление школой доступно на `/admin` с ролью ADMIN. Для наставников с ролью MENTOR доступна очередь `/admin/review`. Программы в репозитории открыты для чтения. Ответы наставника, ключи и работы учеников здесь не хранятся.
