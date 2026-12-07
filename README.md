# RBMusic (`deworld-rbmusic`)

Каталог музыки для Roblox: поиск по жанрам, прослушивание превью, копирование Roblox ID, аккаунты, лайки и избранное.

## Стек

- Next.js 14 (App Router) + TypeScript
- Postgres / Neon (`pg`, параметризованные SQL-запросы)
- Деплой: Vercel
- Сессии: собственная cookie-сессия в БД (HttpOnly + SameSite=Lax + Secure в production)
- Хэширование паролей: `bcryptjs`

## Быстрый старт

1. Установите зависимости:

```bash
npm install
```

2. Создайте `.env.local` на основе `.env.example` и заполните значения.

3. Примените схему и seed:

```bash
npm run db:migrate
```

4. Запустите dev-сервер:

```bash
npm run dev
```

Откройте http://localhost:3000.

## Переменные окружения

См. `.env.example`.

Обязательные:

- `DATABASE_URL` — pooled-строка Neon/Postgres для приложения.
- `SESSION_SECRET` — длинный случайный секрет (минимум 32 символа).

Рекомендуемые:

- `DATABASE_URL_UNPOOLED` — direct-строка для миграций.
- `NEXT_PUBLIC_SITE_URL` — публичный URL (например `https://rbmusic.de-world.net`).
- `ADMIN_EMAIL` / `ADMIN_PASSWORD` — bootstrap первого админа при `npm run db:migrate` (если пользователя ещё нет).

## Neon / Vercel

1. Создайте проект Neon и возьмите connection strings (pooled/direct).
2. В Vercel задайте env-переменные (`DATABASE_URL`, `SESSION_SECRET`, `NEXT_PUBLIC_SITE_URL` и т.д.).
3. Выполните миграцию один раз из безопасного окружения с доступом к `DATABASE_URL_UNPOOLED`:

```bash
npm run db:migrate
```

4. Задеплойте на Vercel. Домен: `rbmusic.de-world.net`.

> Не коммитьте `.env*` и секреты. В репозитории хранится только `.env.example`.

## Что реализовано

- Каталог треков: поиск, жанры, сортировка, пагинация.
- Прослушивание превью (если у трека есть `preview_url`).
- Копирование Roblox ID в 1 клик.
- Аккаунты: регистрация/вход/выход, хэш паролей, сессии в БД.
- Лайки и избранное (только для авторизованных).
- Закрытая админка `/admin` (роль `admin`) для добавления/обновления треков.
- Юридические страницы: privacy/terms/cookies/consent/refund/data-request.
- Cookie-баннер (необходимые cookie + выбор аналитики).
- SEO: metadata, canonical, robots, sitemap, Open Graph.
- Security headers, CSRF-защита форм, rate limit на вход, параметризованные SQL.

## Команды

```bash
npm run dev
npm run build
npm run start
npm run lint
npm run typecheck
npm run db:migrate
```

## Важно перед публичным запуском

- Заполнить реальные реквизиты оператора в legal-страницах и футере.
- Проверить тексты legal с юристом под ваш кейс (152-ФЗ, РКН, возрастные ограничения при необходимости).
- Установить сильный `SESSION_SECRET` и admin-пароль.
- Включить HTTPS на домене (Vercel).
- Подключить мониторинг/логи и резервное копирование БД.
- Проверить актуальность зависимостей (`npm audit`, обновления).
