-- Pawli: початкові дані довідників. Запускати після schema.sql, без них сайт не працює.
-- Тестових притулків і тварин тут немає: притулку потрібен акаунт із паролем, а його створює Supabase Auth.
-- Їх додає команда npm run seed пароль у папці backend.
begin;

insert into roles (code, name) values
  ('user', 'Користувач'),
  ('shelter', 'Притулок'),
  ('admin', 'Адміністратор')
on conflict do nothing;

insert into species (code, name) values
  ('dog', 'Собака'),
  ('cat', 'Кіт'),
  ('rabbit', 'Кролик'),
  ('parrot', 'Папуга'),
  ('rodent', 'Гризун'),
  ('turtle', 'Черепаха')
on conflict do nothing;

-- Номери не міняти: за ними backend розрізняє статуси
insert into application_statuses (id, name) values
  (1, 'Новий'),
  (2, 'На розгляді'),
  (3, 'Знайомство призначено'),
  (4, 'Схвалено'),
  (5, 'Усиновлено'),
  (6, 'Відхилено'),
  (7, 'Скасовано')
on conflict do nothing;

insert into cancel_reasons (id, name) values
  (1, 'Обставини змінилися'),
  (2, 'Знайшлася інша тварина'),
  (3, 'Інша причина')
on conflict do nothing;

commit;
