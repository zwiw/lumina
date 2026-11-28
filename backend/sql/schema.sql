-- Rulează în Supabase: SQL Editor -> New query -> lipește tot -> Run
-- Este sigur de rulat de mai multe ori.

create table if not exists filme (
  id     serial primary key,
  titlu  text    not null,
  ora    text    not null,
  durata integer not null check (durata > 0)
);

create table if not exists rezervari (
  id       serial primary key,
  nume     text        not null,
  film_id  integer     not null references filme(id) on delete cascade,
  bilete   integer     not null check (bilete between 1 and 10),
  creat_la timestamptz not null default now()
);

create table if not exists preturi (
  id   serial primary key,
  tip  text    not null unique,
  pret integer not null check (pret >= 0)
);

create table if not exists mesaje_contact (
  id       serial primary key,
  nume     text        not null,
  email    text        not null,
  mesaj    text        not null,
  creat_la timestamptz not null default now()
);

-- Date inițiale (cele hardcodate până acum în frontend)
insert into filme (titlu, ora, durata)
select * from (values
  ('Ultima gară', '18:00', 110),
  ('Noaptea în oraș', '19:30', 95),
  ('Marea albastră', '21:00', 125)
) as v(titlu, ora, durata)
where not exists (select 1 from filme);

insert into preturi (tip, pret) values ('Adult', 80), ('Student', 40), ('Copil', 30)
on conflict (tip) do nothing;

-- Securitate: Supabase expune tabelele din schema public prin API-ul REST (cheia anon).
-- Fără policy-uri, RLS blochează acel acces. Backend-ul nostru se conectează direct ca
-- rolul "postgres", care ocolește RLS, deci aplicația funcționează în continuare.
alter table filme          enable row level security;
alter table rezervari      enable row level security;
alter table preturi        enable row level security;
alter table mesaje_contact enable row level security;
