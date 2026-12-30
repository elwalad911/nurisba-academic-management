-- ============================================================
-- 1. TABEL
-- ============================================================
create table if not exists public.kelas (
  id uuid primary key default gen_random_uuid(),
  nama_kelas text not null unique,             -- contoh: "X-A", "XI-IPA"
  tahun_ajaran text not null default '2026/2027',
  created_at timestamptz not null default now()
);

create table if not exists public.mapel (
  id uuid primary key default gen_random_uuid(),
  kode text not null unique,                   -- contoh: "MTK", "BIND"
  nama text not null,
  kkm numeric(5,2) not null default 70 check (kkm between 0 and 100),
  created_at timestamptz not null default now()
);

-- profiles = gabungan identitas auth + data akademik siswa.
-- Sengaja TIDAK bikin tabel `siswa` terpisah supaya join & RLS jauh lebih sederhana.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  nama text not null,
  role text not null default 'siswa' check (role in ('admin','siswa')),
  nis text unique,
  kelas_id uuid references public.kelas(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.nilai (
  id uuid primary key default gen_random_uuid(),
  siswa_id uuid not null references public.profiles(id) on delete cascade,
  mapel_id uuid not null references public.mapel(id) on delete cascade,
  semester text not null default 'Ganjil 2026/2027',
  harian numeric(5,2) not null default 0 check (harian between 0 and 100),
  uts numeric(5,2) not null default 0 check (uts between 0 and 100),
  uas numeric(5,2) not null default 0 check (uas between 0 and 100),
  catatan text,
  created_at timestamptz not null default now(),
  unique (siswa_id, mapel_id, semester)
);

-- ============================================================
-- 2. TRIGGER: setiap user baru di auth.users otomatis punya profile
--    Role default SELALU 'siswa' (tidak bisa diakalin dari metadata).
-- ============================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, nama)
  values (
    new.id,
    new.email,
    coalesce(nullif(new.raw_user_meta_data->>'full_name', ''), split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ============================================================
-- 3. RLS SEDERHANA
-- ============================================================
alter table public.profiles enable row level security;
alter table public.kelas    enable row level security;
alter table public.mapel    enable row level security;
alter table public.nilai    enable row level security;

-- Helper: baca role user yang sedang login (SECURITY DEFINER → tidak kena RLS, tidak rekursif)
create or replace function public.get_my_role()
returns text
language sql
security definer
stable
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

-- profiles: user boleh baca profil sendiri; admin boleh semua
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select to authenticated using (id = auth.uid());

drop policy if exists "profiles_admin_all" on public.profiles;
create policy "profiles_admin_all" on public.profiles
  for all to authenticated
  using (public.get_my_role() = 'admin')
  with check (public.get_my_role() = 'admin');

-- kelas: semua user login boleh baca; admin boleh semua
drop policy if exists "kelas_read_auth" on public.kelas;
create policy "kelas_read_auth" on public.kelas
  for select to authenticated using (true);

drop policy if exists "kelas_admin_all" on public.kelas;
create policy "kelas_admin_all" on public.kelas
  for all to authenticated
  using (public.get_my_role() = 'admin')
  with check (public.get_my_role() = 'admin');

-- mapel: sama seperti kelas
drop policy if exists "mapel_read_auth" on public.mapel;
create policy "mapel_read_auth" on public.mapel
  for select to authenticated using (true);

drop policy if exists "mapel_admin_all" on public.mapel;
create policy "mapel_admin_all" on public.mapel
  for all to authenticated
  using (public.get_my_role() = 'admin')
  with check (public.get_my_role() = 'admin');

-- nilai: admin boleh semua; siswa hanya baca nilai MILIKNYA (siswa_id = auth.uid())
drop policy if exists "nilai_admin_all" on public.nilai;
create policy "nilai_admin_all" on public.nilai
  for all to authenticated
  using (public.get_my_role() = 'admin')
  with check (public.get_my_role() = 'admin');

drop policy if exists "nilai_siswa_read_own" on public.nilai;
create policy "nilai_siswa_read_own" on public.nilai
  for select to authenticated using (siswa_id = auth.uid());

-- ============================================================
-- 4. GRANT (supaya role authenticated bisa kena policy di atas)
-- ============================================================
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
