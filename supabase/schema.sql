-- Skema database CekCor (ruang kerja pilot).
-- Jalankan sekali di Supabase: SQL Editor → New query → tempel → Run.
-- Semua akses lewat server CekCor memakai service role key, jadi RLS dinyalakan
-- TANPA policy: browser atau kunci anon tidak bisa membaca data apa pun.

create extension if not exists pgcrypto;

create table if not exists public.rumah (
  id uuid primary key default gen_random_uuid(),
  kode text not null unique,
  nama_pemilik text not null check (char_length(nama_pemilik) between 2 and 60),
  lokasi text not null default '' check (char_length(lokasi) <= 80),
  program text not null default '' check (char_length(program) <= 40),
  ukuran_kolom smallint not null check (ukuran_kolom in (12, 15, 20)),
  wa_pemilik text check (wa_pemilik ~ '^62[0-9]{8,13}$'),
  token_tukang text not null unique,
  token_pemilik text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.kolom (
  id uuid primary key default gen_random_uuid(),
  rumah_id uuid not null references public.rumah(id) on delete cascade,
  label text not null check (char_length(label) between 1 and 24),
  urutan smallint not null,
  unique (rumah_id, label)
);
create index if not exists kolom_rumah_idx on public.kolom(rumah_id);

create table if not exists public.pemeriksaan (
  id uuid primary key default gen_random_uuid(),
  kolom_id uuid not null references public.kolom(id) on delete cascade,
  rumah_id uuid not null references public.rumah(id) on delete cascade,
  foto_path text not null,
  foto_w integer not null,
  foto_h integer not null,
  extraction jsonb not null,
  measurement jsonb not null,
  marks jsonb not null,
  report jsonb not null,
  status_sistem text not null check (status_sistem in ('MEMENUHI', 'CEK_AHLI', 'PERBAIKAN', 'FOTO_ULANG')),
  keputusan text check (keputusan in ('BOLEH_COR', 'PERBAIKAN')),
  catatan_ahli text check (char_length(catatan_ahli) <= 500),
  ahli_nama text,
  diputuskan_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists pemeriksaan_rumah_idx on public.pemeriksaan(rumah_id, created_at desc);
create index if not exists pemeriksaan_antrean_idx on public.pemeriksaan(created_at) where keputusan is null;

alter table public.rumah enable row level security;
alter table public.kolom enable row level security;
alter table public.pemeriksaan enable row level security;

-- Bucket foto privat (tidak bisa dibuka langsung; foto disajikan lewat server CekCor).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('foto-kolom', 'foto-kolom', false, 3145728, array['image/jpeg'])
on conflict (id) do nothing;
