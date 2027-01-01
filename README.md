# Pawli

Платформа усиновлення тварин із притулків.
React, TypeScript, Create React App, Tailwind CSS, Node.js, Express, PostgreSQL (Supabase).

## Запуск

Потрібен Node.js 22.12 або новіший (`node -v`). Відкрий два термінали в папці проєкту.

Термінал 1, backend:

```
cd backend
npm install
npm run dev
```

Термінал 2, frontend:

```
cd frontend
npm install
npm start
```

Сайт: http://localhost:5173, перевірка API: http://localhost:3000/api/health

`npm install` потрібен лише першого разу або коли змінився `package.json`.
Без налаштувань сайт показує демо-дані.

## Підключення Supabase

1. Створи проєкт на supabase.com.
2. У SQL Editor встав вміст файлу `database/schema.sql` і натисни Run: він створить 13 таблиць.
   Потім так само запусти `database/seed.sql`: він заповнить довідники (ролі, типи тварин, статуси запитів).
   Ці файли лише для нової порожньої бази. У базі, де таблиці вже є, їх запускати не треба.
3. У папці `backend` скопіюй `.env.example` у `.env`, встав адресу проєкту і секретний ключ.
4. Перезапусти backend. У терміналі має з'явитися «Дані: Supabase».
5. Додай тестові притулки й тварин: `npm run seed пароль` у папці `backend`.
   Пароль придумай сама, щонайменше 8 символів. Команду запускають один раз.

Фото тварин лежать у Supabase Storage, у папці (bucket) `animals`. Backend створить її сам, коли збереже перше фото.

Файл `.env` не можна публікувати: у ньому ключ із повним доступом до бази.

## Адміністратор

Зареєструватися адміністратором на сайті не можна. Людина реєструється як звичайний користувач, а роль їй дають у Supabase, SQL Editor:

```sql
update accounts set role = 'admin'
where id = (select id from auth.users where email = 'пошта@адміна')
returning name, role;
```

Новий притулок і його тварин видно на сайті лише після того, як адміністратор його затвердить.

## Збірка

`npm run build` у кожній папці. Готовий сайт з'являється в `frontend/build`, готовий сервер - у `backend/dist`.
`npm start` у `backend` запускає зібраний сервер, а у `frontend` - сайт для розробки.

Порт сайту 5173 записаний у команді `start` у `frontend/package.json`, бо порт 3000 займає backend.
На Netlify адресу backend задає змінна `REACT_APP_API_URL`.

## Тести

```
cd tests
npm install
npm test
```

Перед цим має бути виконано `npm install` у `backend` і `frontend`. До бази Supabase тести не звертаються.
Що саме вони перевіряють, описано в `tests/README.md`.

## API

| Запит | Що повертає |
|---|---|
| `GET /api/health` | стан сервера |
| `POST /api/auth/register` | реєстрація людини або притулку |
| `POST /api/auth/login` | вхід: токени й акаунт |
| `POST /api/auth/google` | адреса сторінки Google для входу |
| `POST /api/auth/google/finish` | вхід після повернення від Google |
| `POST /api/auth/complete` | завершення реєстрації після Google |
| `POST /api/auth/refresh` | нова пара токенів замість застарілої |
| `GET /api/auth/me` | акаунт того, хто ввійшов |
| `PUT /api/account` | зміна своїх даних: ім'я, телефон, місто, для притулку ще адреса й опис |
| `GET /api/account/applications` | запити, які людина надіслала |
| `GET /api/account/applications/:id` | один свій запит із твариною і звітами |
| `POST /api/account/applications/:id/reports` | звіт про адаптацію: `mood` від 1 до 5, `description` і, за бажанням, файл `photo` |
| `GET /api/account/requests` | запити на тварин цього акаунта |
| `GET /api/account/requests/:id` | один запит: контакти людини, її відповіді, історія статусів |
| `PUT /api/account/requests/:id` | рішення власника: статус, час знайомства, коментар |
| `POST /api/applications` | подання запиту на усиновлення |
| `GET /api/account/animals` | тварини цього акаунта з усіма статусами |
| `POST /api/account/animals` | додавання тварини: поля форми і, за бажанням, файл `photo` |
| `GET /api/account/animals/:id` | одна своя тварина, також прихована |
| `PUT /api/account/animals/:id` | зміна даних своєї тварини; файл `photo` замінює старе фото |
| `GET /api/account/notifications` | останні 30 сповіщень цього акаунта |
| `PUT /api/account/notifications/read` | позначити всі сповіщення прочитаними |
| `PUT /api/account/notifications/:id/read` | позначити прочитаним одне |
| `GET /api/account/answers` | відповіді для підбору або `null` |
| `PUT /api/account/answers` | збереження відповідей на питання підбору |
| `GET /api/match` | тварини від найбільшого збігу до найменшого, для людини, яка пройшла підбір |
| `GET /api/admin/stats` | лише для адміна: скільки людей, притулків, тварин і запитів |
| `GET /api/admin/shelters` | лише для адміна: усі притулки з контактами і статусом |
| `PUT /api/admin/shelters/:id` | лише для адміна: `status` `approved` (затвердити) або `rejected` (відхилити, заблокувати) |
| `GET /api/admin/animals` | лише для адміна: усі тварини, також приховані |
| `PUT /api/admin/animals/:id` | лише для адміна: `hidden` `true` (приховати) або `false` (показати) |
| `GET /api/animals` | доступні тварини; фільтри `species`, `shelter`, `sex`, `children`, `search`. Людині, яка пройшла підбір, ще й `match` із відсотком |
| `GET /api/animals/:id` | профіль тварини |
| `GET /api/shelters` | притулки |
| `GET /api/shelters/:id` | один притулок |
| `GET /api/species` | типи тварин |
