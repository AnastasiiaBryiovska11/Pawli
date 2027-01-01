# Pawli - платформа усиновлення тварин

Курсова робота з дисципліни «Веб-технології та веб-дизайн» (Львівська політехніка, кафедра АСУ).
Авторка - студентка, яка захищатиме цей код. Пояснюй рішення українською, пиши простий
читабельний код без зайвих абстракцій. Працюй за етапами: не роби наступний без її згоди.

## Стек (затверджено, не змінювати без згоди)
- Frontend: React + TypeScript, Create React App (react-scripts 5.0.1), Tailwind CSS 3 -> Netlify
- Backend: Node.js + Express + TypeScript, REST API -> Render
- База: PostgreSQL на Supabase; вхід через Supabase Auth, фото в Supabase Storage
- Лише TypeScript. Єдиний виняток - `frontend/tailwind.config.js`: Create React App шукає саме `.js`
- У frontend не оновлювати TypeScript до 5+ і Tailwind до 4+: react-scripts 5.0.1 з ними не працює
- `overrides` у `frontend/package.json` тримає webpack 5.112.2: версії від 5.114 на Windows дають хибні попередження «written outside of output.path»
- Порт сайту 5173 задає команда `start` у `frontend/package.json`, адреса backend - в `api/client.ts`. На 5173 налаштовані CORS і вхід через Google

## Архітектура
React -> Express -> Supabase. Frontend НЕ звертається до бази напряму.
Секретний ключ Supabase є лише у backend/.env. Права доступу перевіряє backend.

- `frontend/src/pages` - сторінки, `components` - спільні компоненти, `api`, `hooks`, `lib`
- Кожен компонент має свою папку: `AnimalCard/AnimalCard.tsx` і поруч `AnimalCard.css`. Сторінки згруповані за темою
  (`pages/Auth`, `pages/Account`), у групи може бути один спільний CSS-файл
- `backend/src/routes` - адреси API, `services` - логіка й запити до бази, `middleware`
- `backend/src/data/demo.ts` - демо-дані, працюють, поки не задано ключі Supabase
- База в Supabase створена за ER-діаграмою v18 (12 таблиць), потім числові коди замінено словами, додано `notifications` і стовпці `animals.transfer_terms` та `accounts.photo_url`. Для нової бази все це
  вже є в `database/schema.sql` (таблиці) і `seed.sql` (довідники), тестові притулки й тварин записує `npm run seed` у backend (`src/seed.ts`)
- Вхід: `services/auth.ts` і `middleware/auth.ts` у backend, `hooks/useAuth.tsx` у frontend
- Кабінет: `routes/account.ts` у backend, адреси `/account...` у frontend за `RequireAccount`. Чиї дані показати,
  backend визначає за токеном. Вигляд `/account` залежить від ролі
- Підбір: `services/match.ts` у backend (ваги й правила), `PUT /api/account/answers`, `GET /api/match`. Каталог додає
  тваринам поле `match`, якщо ввійшла людина з відповідями. Питання - `lib/questions.ts` у frontend
- Запити: `services/applications.ts` і `middleware/applicationForm.ts` у backend, `ApplyPage` (подати) і `RequestPage`
  (рішення власника) у frontend. Статус тварини backend виводить із запитів: знайомство чи схвалено - reserved,
  усиновлено - adopted, інакше available. Ім'я й телефон із форми запиту зберігаються в `accounts`
- Звіти: `services/reports.ts` і `middleware/reportForm.ts` у backend, `ReportPage` у frontend. `mood` - число від 1 (погано) до 5 (чудово),
  підписи у `lib/format.ts`. До одного запиту можна надіслати кілька звітів, у кожному одне фото за бажанням (`photo_url`)
- Сповіщення: таблиця `notifications`, `services/notifications.ts` у backend, `NotificationBell` у frontend. Запис створює `notify`
  після нового запиту, звіту чи зміни статусу. Помилка сповіщення саму дію не зупиняє. Дзвіночок питає backend кожні 30 секунд
- Фото тварин: `services/photos.ts` кладе файл у bucket `animals` (публічний), а в `animal_photos` пише посилання.
  Форму з файлом розбирає multer у `middleware/animalForm.ts`, там само перевірка полів
- Кілька фото: в `animal_photos` одне головне (`is_main`) і до 5 інших, `photos[0]` в API завжди головне. Форма шле головне в полі `photo`,
  нові інші в `photos`, id прибраних у `removed_photos`. Поле - `OtherPhotosField`, показ - під шапкою `AnimalPage`
- Умови передачі: необов'язковий текст `animals.transfer_terms`, поле в `AnimalForm`, картка на `AnimalPage` лише коли він є.
  Поки стовпця в базі немає, `checkTerms` у `services/animals.ts` зберігає тварину без нього
- Каталог: фільтри лежать в адресі сторінки, `CatalogPage` передає їх у `GET /api/animals` (кілька значень через кому: `species=dog,cat`),
  відбирає backend. Список типів - `GET /api/species`, міст - `GET /api/animals/cities`, місто - це `accounts.city` власника.
  На телефоні фільтри сховано під кнопкою (`catalog-filters-closed`), на ширшому екрані вони відкриті завжди.
  У `index.tsx` у `BrowserRouter` стоїть `useTransitions={false}`, щоб галочки й пошук оновлювалися одразу
- Головна: тварин (до 12, `AnimalSlider`) і притулки гортає спільний `Slider` через `scrollBy()`, картки він отримує як `children`. Сітка `AnimalGrid` лишається на сторінках притулку й людини
- Притулки: у списку `GET /api/shelters` є ще фото (`avatar_url`) і типи доступних тварин (`species`).
  На головній їх показує `ShelterCard`
- Фото людини й притулку: `accounts.photo_url`, додають у формі «Змінити дані» (`PUT /api/account`), файл лежить у тому самому bucket.
  `avatar_url` в API - це своє фото, а якщо його немає, то фото з Google (auth.users). Так скрізь, також на публічній сторінці людини
- Сторінка людини, яка віддає тварин: `GET /api/users/:id` (лише `name`, `city` і `avatar_url`, без телефону й пошти) і `UserPage` у frontend.
  Вона і `ShelterPage` мають шапку кабінету `AccountHeader`, контакти в ній - клас `account-info`
- Кабінет адміна: `routes/admin.ts` (роль перевіряє `requireAdmin`) і `services/admin.ts` у backend, `pages/Admin` у frontend за
  `<RequireAccount role="admin">`, адреси `/admin...`. Списки притулків і тварин мають спільні `AdminTools` (пошук, фільтр) і `useAdminList`.
  Мотивацію із запитів і відповіді підбору адміну не віддаємо
- Незатверджені й заблоковані притулки: `listClosedShelterIds` у `services/shelters.ts`, за ним `services/animals.ts` прибирає їхніх тварин
  з каталогу, підбору і сторінки тварини. Приховування тварини - `animals.status` = hidden, після повернення статус рахує `getAnimalStatus`
- Тести: окрема папка `tests` зі своїм `package.json` (Jest 30, Supertest, React Testing Library), запуск `npm test` у ній. Базу замінює
  `tests/backend/helpers/fakeSupabase.ts`: після нових таблиць, стовпців чи видів запитів до Supabase його треба доповнити.
  Babel лишати 7: версія 8 потребує новішого Node.js. Опис - `tests/README.md`
- Поля в API називаються як колонки в базі (snake_case)
- Варіанти в `animals` і `match_answers` лежать у базі англійськими словами (`small`, `flat`), а не числами.
  Набір слів тримає CHECK у базі, підписи українською - у `frontend/src/lib/format.ts`.
  Тип тварини - `animals.species_code`, це `species.code` (dog, cat, rabbit, parrot)
- Типи є в `backend/src/types.ts` і `frontend/src/types.ts`, змінювати разом

## Модулі
1. Каталог тварин: профілі, фільтри, пошук
2. Підбір за житлом, способом життя, досвідом, побажаннями
3. Заявка на знайомство та усиновлення (користувач)
4. Керування заявками і тваринами (адмін притулку)
5. Звіти про адаптацію після усиновлення (користувач)
6. Притулки та контакти

## Ролі
- Гість: каталог, притулки
- `user`: ще підбір, заявки та звіти
- `shelter`: заявки, тварини і звіти ЛИШЕ свого притулку. Реєструється сам притулок. Новий отримує `shelters.status` = pending,
  на сайті його і його тварин видно лише після затвердження адміном (approved). rejected - відхилено або заблоковано
- `admin`: адміністратор системи. Через сайт цю роль отримати не можна, її ставить Анастасія в базі (`accounts.role`)
- Тварин можуть виставляти і притулки, і звичайні користувачі (`animals.owner_id`)

## Правила
- Статуси заявки: new -> in_review -> meeting -> approved -> adopted;
  до завершення можливі rejected (притулок) і cancelled (користувач)
- Після adopted: тварина отримує статус adopted, решта активних заявок на неї -> rejected
- Звіт може додати лише автор заявки зі статусом adopted
- Схвалити можна лише один запит на тварину. Після adopted, rejected і cancelled запит не змінюється
- Кожна зміна статусу записується в application_history
- Підбір: спершу фільтр за типом тварини, потім сумісність = Σ(вага × оцінка) / Σ(ваг) × 100 %.
  Критерій зі значенням null у тварини пропускається. Показуємо лише відсоток, без пояснення критеріїв. Відсоток у базі не зберігається,
  лише в `applications.match_percent` під час подання запиту. Для дітей є окреме попередження
- Питання підбору людина проходить один раз, потім може змінити відповіді з кабінету
- Чату немає, замість нього коментар притулку до заявки

## Стилі
- У `className` лише короткі назви класів за змістом (`animal-card-name`), без списків утиліт Tailwind
- Утиліти Tailwind пишемо в CSS-файлах через `@apply`.
- Спільне для кількох сторінок (`button`, `card-title`, `animal-grid`, `form-label`, `sand-background`) - у `frontend/src/index.css`.
  Перед новим класом перевір, чи там уже немає такого
- Назва починається з назви компонента чи сторінки, бо класи діють на весь сайт. CSS-файл імпортуємо останнім
- Вигляд для телефона: префікс `max-sm:` (вужче за 640px) або базовий клас плюс `sm:` для ширших. На телефоні `.animal-grid` має дві колонки

## Дизайн
- Макет - файл Figma «Pawli: головна сторінка». Кольори і шрифт (Nunito) - у `frontend/tailwind.config.js`
- Готові частини: `Wave` (хвиля), `EarCard` (картка з вушками), `HeadShape` (силует голови), `Logo`
- Перенесено: головна, каталог, шапка, підвал, `AnimalCard`, вхід, реєстрація, кабінети, «Додати тварину» (редагування має таку саму форму), підбір, сторінка тварини, запити. Решта сторінок ще має стару розмітку

## Етапи
1. [x] Кістяк: сторінки, API читання, схема бази, демо-дані
   [x] Створити проєкт Supabase і підключити
2. [x] Реєстрація і вхід через пошту й пароль
   [x] Вхід через Google: `services/google.ts` у backend, `GoogleCallbackPage` у frontend
3. [ ] Каталог, профіль, притулки: доробити, додати фото
4. [x] Підбір: 9 питань (`MatchQuestionsPage`), результат (`MatchPage`), відсоток на картках і сторінці тварини
   [x] Запис `match_percent` разом із поданням запиту, етап 5
5. [ ] Заявки та кабінет користувача
   [x] Кабінет людини: `AccountPage`, `EditAccountPage`
   [x] Подання запиту: `ApplyPage`, `RequestSentPage`
   [ ] Скасування запиту
6. [ ] Адмін-панель притулку
   [x] Списки запитів і тварин: `AccountPage`, `AccountAnimalsPage`
   [x] Додати тварину з фото: `AddAnimalPage`
   [x] Сторінка одного запиту: `RequestPage`
   [x] Редагування тварини: `EditAnimalPage`, поля спільні з додаванням у `components/AnimalForm`
   [x] Кабінет адміна: `AdminPage`, `AdminSheltersPage`, `AdminAnimalsPage`
7. [x] Звіти про адаптацію: `ReportPage`, власник бачить їх на `RequestPage`
8. [ ] Тестування, Netlify і Render
   [x] Автоматичні тести: папка `tests`
9. [ ] Записка, діаграми, презентація

## Вимоги викладача, які не можна зламати
- Компонент у 3+ місцях: `AnimalCard` (головна, каталог, сторінка притулку)
- Flexbox/Grid, CSS-фреймворк, NodeJS + фреймворк, команди встановлення, збірки, запуску
