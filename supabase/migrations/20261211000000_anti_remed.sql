-- Anti Remed: tabel peringkat Ujian Harian.
-- Tempel SELURUH isi file ini di Supabase → SQL Editor → New query → Run. Aman dijalankan ulang.
--
-- Keamanan: RLS dinyalakan TANPA policy → kunci publik (anon/publishable) tidak bisa baca/tulis apa pun.
-- Semua akses lewat Edge Function `anti-remed` yang pakai kunci service role (cuma ada di server).

create extension if not exists pgcrypto;

create table if not exists public.pemain (
  id          uuid primary key default gen_random_uuid(),
  nama        text not null check (char_length(nama) between 3 and 16),
  kelas       text not null default '' check (char_length(kelas) <= 10),
  kode_temen  text not null unique check (char_length(kode_temen) = 5),
  hash_token  text not null,
  hash_pulih  text not null unique,
  dibuat      timestamptz not null default now()
);

create table if not exists public.skor (
  id             bigint generated always as identity primary key,
  pemain_id      uuid not null references public.pemain(id) on delete cascade,
  tanggal        date not null,
  nilai          smallint not null check (nilai between 0 and 100),
  curiga_maks    smallint not null check (curiga_maks between 0 and 100),
  hasil          text not null check (hasil in ('lulus', 'remed', 'ketahuan')),
  skill          text[] not null default '{}',
  skill_dipakai  smallint not null default 0,
  detik_nyontek  smallint not null default 0,
  rekaman        jsonb not null,
  ditahan        boolean not null default false,
  alasan         text,
  dibuat         timestamptz not null default now(),
  -- 1 percobaan resmi per pemain per hari
  unique (pemain_id, tanggal)
);

create index if not exists skor_papan on public.skor (tanggal, ditahan, nilai desc, curiga_maks asc, dibuat asc);
create index if not exists pemain_kelas on public.pemain (kelas);

alter table public.pemain enable row level security;
alter table public.skor   enable row level security;

-- Buat Bas: lihat skor yang ditahan (janggal) lalu loloskan kalau ternyata wajar:
--   select s.tanggal, p.nama, s.nilai, s.curiga_maks, s.alasan from skor s join pemain p on p.id = s.pemain_id where s.ditahan;
--   update skor set ditahan = false where id = <id>;
