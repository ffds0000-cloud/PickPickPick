# ТАЙГА — внедорожное оснащение пикапов

Каталог оборудования для пикапов и внедорожников: роллеты, кунги, крышки
кузова, дуги, диски, вкладыши, экспедиционное оборудование. С подбором по
автомобилю, фильтрами, корзиной, личным кабинетом и 3D-конфигуратором.

Стек: **Next.js 15 (App Router) + TypeScript + Tailwind CSS v4 + three.js**.

## Запуск в Replit

Сайт расположен в `artifacts/ppickupp`, пакет `@workspace/ppickupp`.
Управляемый процесс `artifacts/ppickupp: web` запускает Next.js на `0.0.0.0`
и порту из переменной `PORT`. Предпросмотр расположен в корне `/`.
Маршруты `/api/auth`, `/api/account`, `/api/leads`, `/api/orders` и
`/api/wishlist` обслуживаются этим же Next.js-приложением, а не шаблонным API.

- Установка из корня: `pnpm install`.
- Сборка: `pnpm --filter @workspace/ppickupp run build`.
- Проверка типов: `pnpm --filter @workspace/ppickupp run typecheck`.
- `SESSION_SECRET`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` задаются через Secrets.
- Исходное файловое хранилище `.data/db.json` сохранено. Оно не попадает
  в Git или публикацию. Перед публичным запуском согласуйте постоянное
  хранилище; локальная файловая система не обеспечивает сохранность данных
  при пересоздании экземпляра приложения.
- Вспомогательные скрипты проверки Chrome из исходного репозитория
  содержат Windows-пути и без адаптации в Linux не запускаются.
- Исходные демонстрационные данные каталога сохранены без изменений.

## Запуск

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # продакшен-сборка
npm run start
```

## Настройка Telegram

Заявки уходят в Telegram-бот. Скопируйте `.env.example` в `.env.local` и
заполните:

```
TELEGRAM_BOT_TOKEN=123456:ABC...
TELEGRAM_CHAT_ID=987654321
SESSION_SECRET=<случайная строка>
```

Как получить значения:
1. `@BotFather` → `/newbot` → скопируйте токен.
2. Напишите боту любое сообщение.
3. Откройте `https://api.telegram.org/bot<ТОКЕН>/getUpdates` — в поле
   `message.chat.id` найдите `chat_id`.

Проверка: `node scripts/test-telegram.mjs`

Если переменные не заданы, заявки **всё равно сохраняются** — просто помечаются
как недоставленные. Пользователь не теряет обращение.

## Структура

```
app/
  page.tsx  catalog/  product/[slug]/  configurator/  account/  login/
  contact/ portfolio/ service/ faq/ reviews/ blog/ about/
  delivery/ wholesale/ privacy/
  api/
    leads/route.ts        приём заявок → Telegram + .data/db.json
    auth/{login,register,logout}/route.ts
    account/route.ts      текущий пользователь
    orders/route.ts       заказы из корзины
    wishlist/route.ts     избранное
components/
  header.tsx footer.tsx cart-provider.tsx cart-drawer.tsx
  account-provider.tsx account-dashboard.tsx
  catalog-browser.tsx vehicle-finder.tsx product-card.tsx contact-form.tsx
  configurator/           3D-конфигуратор (three.js)
  pickup-art.tsx icons.tsx theme-provider.tsx
lib/
  products.ts catalog-meta.ts content.ts configurator.ts
  filters.ts slug.ts utils.ts types.ts
  vehicle-images.ts   манифест фотографий пикапов (автор + лицензия)
  db.ts          файловое хранилище (пользователи, заявки, заказы, избранное)
  session.ts     сессии в подписанной cookie
  telegram.ts    отправка заявок
scripts/test-telegram.mjs
```

## Проверка вёрстки

Скрипты в `scripts/qa/` гоняют headless Chrome через CDP:

```
node scripts/qa/cdp-shots.mjs <url> <outDir>   скриншоты всех страниц
node scripts/qa/shot-one.mjs <url> <out.png> [w] [h] [mobile]
node scripts/qa/overflow.mjs <url> [w] [h]     поиск горизонтального переполнения
node scripts/qa/measure-configurator.mjs <url> [w] [h]   метрики 3D-сцены
node scripts/qa/console.mjs <url> [w] [h]      ошибки и предупреждения консоли
node scripts/qa/inspect-scene.mjs <url> [w] [h]  состав сцены конфигуратора
node scripts/qa/dom-state.mjs <url> [w] [h]     состояние DOM и ошибки гидратации
node scripts/qa/check-links.mjs <url>          битые внутренние ссылки
```

Скриншоты кладутся в `C:\Users\User\projects\pickup-tuning-shots\pages`.

Важно: ширина окна задаётся через `Emulation.setDeviceMetricsOverride`.
Обычный `--window-size` в headless Chrome не переключает layout viewport —
страница раскладывается в десктопной ширине, и снимок получается обрезанным.

Ещё важно: `npm run build` перезаписывает `.next`, а работающий dev-сервер
отдаёт после этого битые чанки (404 по `/_next/static/chunks/*`) — React не
гидратируется, и страница остаётся в статическом виде. После сборки dev-сервер
нужно перезапускать, либо проверять прод-сборку через `next start`.

## Данные

Каталог — мок-данные в `lib/products.ts`, `lib/catalog-meta.ts`,
`lib/content.ts`: 9 категорий, 28 марок, 36 моделей пикапов, 21 товар.

**Фотографии пикапов** лежат в `public/images/vehicles/`, манифест с автором
и лицензией — `lib/vehicle-images.ts`. Пул-кандидатов с Wikimedia Commons
собирается скриптом `scripts/fetch-vehicle-photos.mjs --collect`, отбор —
по контактному листу `scripts/make-candidate-sheet.mjs`. Проекты в портфолио
привязаны к кадрам манифеста по id (`v1`…`v15`).

**Пользователи, заявки, заказы и избранное** пишутся в `.data/db.json`.
Папка в `.gitignore`. Для продакшена замените `lib/db.ts` на адаптер к своей
БД — сигнатуры функций при этом не меняются.

## Стиль

- палитра: графит + янтарный акцент, тёмная тема;
- фаска-скос углов вместо скруглений (`chamfer`, `chamfer-sm`);
- «синька-чертёж» на фоне (`blueprint`), протектор шины (`tread`);
- полосы разметки (`hazard`), контур тайги (`TaigaRidge`);
- шрифты: Unbounded (заголовки) + Inter (текст).

Переменные темы и компонентные классы — в `app/globals.css`.

## 3D-конфигуратор

`/configurator` — процедурный пикап на three.js (без внешних моделей).
Опции меняют геометрию в реальном времени: покраска, диски, роллета, кунг,
крышка кузова 3/4/5 секций, дуга, лебёдка, фарбар, подножки, защита днища,
фаркоп. Взаимоисключающие группы (цвет, диски, тип кузового оснащения, дуги)
снимают выбор с соседей. Сумма пересчитывается на лету и каждая позиция
соответствует реальному товару из каталога.

Выбор сохраняется в адресе (`?opts=...`), конфигурацию можно добавить в
корзину одним нажатием.

## Сборка

Страницы статически пререндерятся (`generateStaticParams`) — 55 маршрутов.
УРЛ товаров транслитерируются в латиницу (`lib/slug.ts`).
