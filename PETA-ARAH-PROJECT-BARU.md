# PETA ARAH PROJECT BARU — Portal Akademik Sederhana (Semalam Jadi)

> **Dokumen ini adalah peta navigasi lu.** Simpan di root repo baru (boleh di-rename `ROADMAP.md`).
> Tujuan: bikin ulang portal akademik versi **jauh lebih sederhana**, dikerjakan **manual**, **1 malam**, dan **live di Vercel**.
> Project ini diadaptasi dari `portal-monitoring-progress-akademik` (versi besar: 4 role, RLS kompleks, shadcn, PDF, chart). Versi baru: **2 role, 4 tabel, UI polos, fokus jalan.**

---

## 0. Kontrak Kerja: Target Semalam

**Jam 0 = lu mulai ngoding.** Target selesai ± 7 jam (termasuk deploy). Kalau kelewatan, pakai daftar "Cut List" di bawah.

### Yang WAJIB jadi (Definition of Done)

- [ ] Bisa login/logout dengan email + password (Supabase Auth)
- [ ] Ada 2 role: `admin` dan `siswa`, otomatis diarahkan ke dashboard masing-masing
- [ ] Admin bisa **tambah & hapus** Kelas, Mapel, dan menautkan Siswa (NIS + Kelas)
- [ ] Admin bisa **input nilai** (Harian 30%, UTS 30%, UAS 40%) → nilai akhir & predikat otomatis
- [ ] Siswa bisa **lihat nilainya sendiri** + rata-rata + status Tuntas/Remedial
- [ ] **Live di Vercel** dan bisa didemokan dari HP
- [ ] Repo GitHub baru, commit rapi per fase

### Yang TIDAK dikerjakan malam ini (Cut List — jangan disentuh!)

- ❌ Role `wali_santri` dan `ustadz` (cukup admin & siswa; admin = guru/sekaligus pengelola)
- ❌ Plotting pengampu, relasi wali-anak
- ❌ Export PDF, grafik/chart, search, pagination, dark mode
- ❌ shadcn/ui, framer-motion, react-hook-form, zod, TanStack Query
- ❌ Register/forgot password (akun dibuat manual di Supabase Dashboard)
- ❌ Fitur edit (kecuali ada waktu). Cukup tambah + hapus.
- ❌ Tampilan cantik berlebihan — Tailwind polos, rapi, responsif dasar.

> **Aturan Emas:** Fitur jalan > tampilan bagus. Commit tiap selesai satu fase. Deploy lebih awal (jangan nunggu selesai).

---

## 1. Tech Stack Final (Minimal)

| Lapisan | Pilihan | Alasan |
|---|---|---|
| Framework | **Next.js 16 (App Router) + TypeScript** | Satu framework untuk frontend + backend (Server Actions) |
| Styling | **Tailwind CSS** (bawaan create-next-app) | Cepat, tanpa setup tambahan |
| Database + Auth | **Supabase** (Postgres + Supabase Auth) | Gratis, tidak perlu bikin auth sendiri |
| Library tambahan | `@supabase/supabase-js`, `@supabase/ssr` | Hanya 2 ini |
| Mutasi data | **Server Actions** (`"use server"`) | Tanpa bikin API route |
| Hosting | **Vercel** (import dari GitHub) | Otomatis deploy tiap push |
| Git | GitHub repo baru | Riwayat commit per fase untuk nilai/portofolio |

> **Catatan Next.js 16:** file middleware sekarang bernama **`src/proxy.ts`** dan export function `proxy` (bukan `middleware.ts`). `cookies()` di server bersifat async → pakai `await cookies()`. Jangan ikut tutorial lama yang pakai `middleware.ts`.

### Environment Variables (`.env.local`)

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...   # anon/publishable key dari Project Settings → API
```

- **Jangan pernah** commit `.env.local` (pastikan ada di `.gitignore`).
- **Jangan pernah** pakai `service_role` / secret key di kode client.
- Buat juga `.env.example` berisi dua nama variabel di atas tanpa nilai, untuk di-commit.

---

## 2. Arsitektur Sederhana

### 2.1 Role & Hak Akses

| Fitur | `admin` | `siswa` |
|---|---|---|
| Kelola Kelas (lihat, tambah, hapus) | ✅ | ❌ |
| Kelola Mapel (lihat, tambah, hapus) | ✅ | ❌ |
| Kelola Siswa (pilih profil, set NIS & kelas) | ✅ | ❌ (hanya data sendiri) |
| Input / hapus Nilai | ✅ | ❌ |
| Lihat Nilai | ✅ semua | ✅ milik sendiri saja |

### 2.2 Struktur Folder Target

```text
src/
├── proxy.ts                       # Route guard (pengganti middleware di Next 16)
├── app/
│   ├── layout.tsx
│   ├── page.tsx                   # redirect ke /login atau dashboard sesuai role
│   ├── globals.css
│   ├── login/page.tsx             # form login + server action auth
│   ├── admin/
│   │   ├── layout.tsx             # navbar admin + tombol logout + cek role
│   │   ├── page.tsx               # ringkasan (jumlah siswa, kelas, mapel)
│   │   ├── kelas/page.tsx         # list + form tambah + tombol hapus
│   │   ├── mapel/page.tsx         # list + form tambah + tombol hapus
│   │   ├── siswa/page.tsx         # list profil siswa + set NIS & kelas
│   │   └── nilai/page.tsx         # form input nilai + tabel semua nilai
│   └── siswa/
│       ├── layout.tsx             # navbar siswa + logout
│       └── page.tsx               # tabel nilai milik sendiri + rata-rata
├── components/
│   └── logout-button.tsx          # (opsional) tombol logout
├── lib/
│   ├── supabase/
│   │   ├── client.ts              # createBrowserClient (jarang dipakai)
│   │   └── server.ts              # createServerClient + await cookies()
│   └── nilai.ts                   # hitungNilaiAkhir(), predikat(), statusKkm()
└── actions/
    ├── auth.ts                    # login(), logout()
    └── akademik.ts                # CRUD kelas/mapel, set siswa, simpan/hapus nilai
```

> Boleh lebih sederhana: gabungkan semua server action di satu file `src/actions/app.ts` kalau bingung memecah. Yang penting jalan.

---

## 3. Database (4 Tabel) — Jalankan di Supabase SQL Editor

Buka Supabase → **SQL Editor** → New Query → tempel **satu blok** di bawah → Run.
File SQL ini juga disimpan di repo: `supabase/sql/001_setup.sql`.

```sql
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
```

### 3.1 Seed Akun & Data (dilakukan SETELAH bikin akun di Dashboard)

**Langkah bikin akun (manual, sekali saja):**
1. Supabase Dashboard → **Authentication → Users → Add user → Create new user**.
2. Buat 3 akun (centang **Auto Confirm User**):
   - `admin@sekolah.id` / `admin123` (nanti dijadikan admin)
   - `budi@sekolah.id` / `siswa123` (siswa)
   - `siti@sekolah.id` / `siswa123` (siswa)
3. Trigger otomatis membuat baris di `profiles` dengan role `siswa` dan nama = bagian depan email.

Lalu jalankan di SQL Editor (ganti nama sesuai akun lu):

```sql
-- Jadikan admin
update public.profiles set role = 'admin', nama = 'Admin Sekolah' where email = 'admin@sekolah.id';

-- Master data contoh
insert into public.kelas (nama_kelas, tahun_ajaran) values
  ('X-A', '2026/2027'), ('XI-IPA', '2026/2027')
on conflict (nama_kelas) do nothing;

insert into public.mapel (kode, nama, kkm) values
  ('MTK', 'Matematika', 70),
  ('BIND', 'Bahasa Indonesia', 75),
  ('FIS', 'Fisika', 70),
  ('SEJ', 'Sejarah', 70)
on conflict (kode) do nothing;

-- Tautkan siswa ke NIS & kelas (bisa juga lewat UI admin nanti)
update public.profiles
set nama = 'Budi Santoso', nis = '2026001',
    kelas_id = (select id from public.kelas where nama_kelas = 'X-A')
where email = 'budi@sekolah.id';

update public.profiles
set nama = 'Siti Aminah', nis = '2026002',
    kelas_id = (select id from public.kelas where nama_kelas = 'XI-IPA')
where email = 'siti@sekolah.id';
```

**Login demo setelah semua jalan:**
- Admin: `admin@sekolah.id` / `admin123`
- Siswa: `budi@sekolah.id` / `siswa123`

> Kalau email confirmation bikin login gagal: pastikan akun dibuat dengan **Auto Confirm User**, atau di Dashboard → Authentication → Providers → Email matikan "Confirm email" untuk demo.

---

## 4. Alur Logika Kunci (Biar Tidak Bingung)

### 4.1 Rumus Nilai (taruh di `src/lib/nilai.ts`)

```
nilai_akhir = round(0.3 * harian + 0.3 * uts + 0.4 * uas, 2)

predikat:
  >= 85 -> A
  >= 75 -> B
  >= 65 -> C
  <  65 -> D

status: TUNTAS jika nilai_akhir >= kkm mapel, selain itu REMEDIAL
```

Hitung **di kode aplikasi** (bukan generated column) supaya SQL tetap sederhana. Simpan `harian`, `uts`, `uas` di DB; `nilai_akhir`, predikat, status dihitung saat render.

### 4.2 Alur Auth

1. **Login** (`/login`): form → Server Action `login()` → `supabase.auth.signInWithPassword({ email, password })` → ambil role dari `profiles` → `redirect('/admin')` atau `redirect('/siswa')`. Kalau gagal → kembalikan pesan error ke form.
2. **Logout**: Server Action `logout()` → `supabase.auth.signOut()` → `redirect('/login')`.
3. **`src/proxy.ts`**: refresh sesi + proteksi:
   - Belum login & akses `/admin/*` atau `/siswa/*` → redirect `/login`
   - Sudah login & buka `/login` → redirect sesuai role
   - `admin` buka `/siswa/*` → redirect `/admin`; `siswa` buka `/admin/*` → redirect `/siswa`
4. **`src/app/page.tsx`**: cek user → redirect ke `/login` / `/admin` / `/siswa`.
5. **`admin/layout.tsx` & `siswa/layout.tsx`**: cek role di server, kalau tidak cocok `redirect('/login')` (lapisan pengaman kedua, karena proxy saja tidak cukup untuk keamanan data — keamanan data tetap dipegang RLS).

### 4.3 Alur Input Nilai (Admin)

Halaman `/admin/nilai`:
- Dropdown **siswa** (dari `profiles` where role = 'siswa'), dropdown **mapel**, input **semester** (default `Ganjil 2026/2027`), tiga input angka (harian, uts, uas), tombol **Simpan**.
- Server Action `simpanNilai()` pakai `upsert` dengan `onConflict: 'siswa_id,mapel_id,semester'` → satu siswa + satu mapel + satu semester cuma punya satu baris nilai (bisa diperbarui).
- Di bawah form: tabel semua nilai (join `profiles` + `mapel`), tampilkan nama siswa, mapel, harian, uts, uas, nilai akhir, predikat, status, tombol hapus.
- Supabase join: `supabase.from('nilai').select('*, profiles(nama, nis), mapel(nama, kkm)')`.

### 4.4 Alur Siswa

Halaman `/siswa`:
- Ambil nilai milik sendiri: `supabase.from('nilai').select('*, mapel(nama, kkm)').eq('siswa_id', user.id)` (RLS juga membatasi, jadi tidak mungkin bocor ke siswa lain).
- Tampilkan tabel + nilai akhir/predikat/status + **rata-rata keseluruhan**.
- Tidak ada tombol apapun (read-only).

---

## 5. Timeline Semalam (7 Blok × ±45–60 Menit)

> Jam mulai fleksibel. Patokan: **selesai tiap blok = commit + lanjut**. Jangan sempurna di satu blok.

### BLOK 1 (30–45 mnt) — Inisialisasi & Repo
- [ ] Buat repo kosong di GitHub (misal `portal-akademik`) + README
- [ ] Jalankan:
  ```bash
  npx create-next-app@latest portal-akademik --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"
  cd portal-akademik
  npm install @supabase/supabase-js @supabase/ssr
  ```
- [ ] Commit pertama: `chore: init next.js + supabase deps`
- [ ] Push ke GitHub:
  ```bash
  git init
  git add .
  git commit -m "chore: init next.js + supabase deps"
  git branch -M main
  git remote add origin https://github.com/<username>/portal-akademik.git
  git push -u origin main
  ```

**✅ Checkpoint:** `npm run dev` jalan di `http://localhost:3000`, repo sudah di GitHub.

### BLOK 2 (45–60 mnt) — Supabase & Database
- [ ] Buat project Supabase baru (region Singapore), catat URL + anon/publishable key
- [ ] Isi `.env.local` + buat `.env.example`
- [ ] Jalankan SQL `001_setup.sql` **bagian 1–4** (tabel + trigger + RLS + grant)
- [ ] Buat 3 akun di Authentication → Users (Auto Confirm): 1 admin, 2 siswa
- [ ] Jalankan seed SQL (promote admin, kelas, mapel, tautkan siswa)
- [ ] Verifikasi di Table Editor: `profiles` ada 3 baris, admin role-nya `admin`, siswa punya NIS & kelas

**✅ Checkpoint:** data di Supabase lengkap. **Kalau blok ini gagal, jangan lanjut UI.**

### BLOK 3 (45–60 mnt) — Supabase Client + Login/Logout
- [ ] `src/lib/supabase/server.ts` (pakai `await cookies()`, pola `getAll/setAll`)
- [ ] `src/lib/supabase/client.ts` (browser client, opsional)
- [ ] `src/actions/auth.ts`: `login()` + `logout()`
- [ ] `src/app/login/page.tsx`: form email + password (pakai `useActionState` atau `useState`) + tampil error
- [ ] `src/proxy.ts`: refresh sesi + guard `/admin`, `/siswa`, `/login`
- [ ] `src/app/page.tsx`: redirect sesuai status login & role
- [ ] Test: login admin → masuk `/admin`; buka `/siswa` → dilempar balik; logout → `/login`

**✅ Checkpoint:** login/logout 2 role jalan. Commit: `feat: auth login/logout + route guard`

### BLOK 4 (45 mnt) — Deploy Pertama ke Vercel (JANGAN DITUNDA)
- [ ] Push ke GitHub
- [ ] Vercel → Add New Project → import repo → isi env `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_ANON_KEY` (Production, Preview, Development)
- [ ] Deploy → buka URL Vercel → coba login
- [ ] Supabase → Authentication → URL Configuration → Site URL = URL Vercel
- [ ] Kalau login gagal di Vercel tapi lokal jalan: 99% env var salah/tidak terpasang di Vercel

**✅ Checkpoint:** login jalan di domain Vercel. Masalah env ketahuan lebih awal.

### BLOK 5 (60–75 mnt) — CRUD Master Data Admin
- [ ] `src/app/admin/layout.tsx`: navbar (Dashboard, Kelas, Mapel, Siswa, Nilai, Logout) + cek role admin
- [ ] `src/app/admin/page.tsx`: kartu ringkasan jumlah kelas/mapel/siswa (count query)
- [ ] `src/actions/akademik.ts`: `tambahKelas`, `hapusKelas`, `tambahMapel`, `hapusMapel`, `setSiswa` (update profiles: nis, kelas_id, nama)
- [ ] `kelas/page.tsx`: tabel + form tambah + tombol hapus (Server Action + `revalidatePath`)
- [ ] `mapel/page.tsx`: sama (kode, nama, kkm)
- [ ] `siswa/page.tsx`: daftar profile role siswa + form pilih siswa → isi NIS, nama, kelas → simpan
- [ ] Semua form pakai Server Action langsung (`<form action={...}>`) — tanpa state management berat
- [ ] Test semua dari UI

**✅ Checkpoint:** admin bisa kelola data lewat UI. Commit: `feat: admin master data CRUD`

> ⚡ **Jalur Cepat kalau mepet:** CRUD Kelas & Mapel bisa dilewati dulu (data sudah ada dari seed SQL). Fokus langsung ke Siswa + Nilai.

### BLOK 6 (60–75 mnt) — Input Nilai (Inti Demo)
- [ ] `src/lib/nilai.ts`: `hitungNilaiAkhir`, `predikat`, `statusKkm`
- [ ] `src/actions/akademik.ts`: `simpanNilai` (upsert onConflict `siswa_id,mapel_id,semester`) + `hapusNilai`
- [ ] `src/app/admin/nilai/page.tsx`: form (dropdown siswa, dropdown mapel, semester, 3 angka) + tabel semua nilai dengan join + kolom nilai akhir/predikat/status + tombol hapus
- [ ] Test: input nilai untuk Budi (Matematika), cek muncul di tabel; input lagi untuk mapel+semester sama → nilai ter-update (bukan duplikat)
- [ ] Test validasi sederhana: angka 0–100, wajib isi (cukup `required`, `min`, `max` di HTML + cek di server action)

**✅ Checkpoint:** nilai tersimpan & terhitung benar. Commit: `feat: input nilai + kalkulasi nilai akhir`

### BLOK 7 (45–60 mnt) — Halaman Siswa + Polish + Final Deploy
- [ ] `src/app/siswa/layout.tsx`: navbar simpel + logout + cek role
- [ ] `src/app/siswa/page.tsx`: info siswa (nama, NIS, kelas) + tabel nilai sendiri + rata-rata + badge Tuntas/Remedial
- [ ] Login sebagai `budi@sekolah.id` → hanya lihat nilai Budi; login Siti → hanya nilai Siti
- [ ] Polish cepat: `<title>` per halaman, tabel overflow-x-auto, padding rapi, badge warna sederhana (hijau/merah)
- [ ] Update `README.md` repo baru: deskripsi, stack, env vars, akun demo, cara run
- [ ] Commit + push → Vercel auto-deploy
- [ ] Smoke test di URL Vercel: login admin → input nilai → logout → login siswa → lihat nilai

**✅ Checkpoint:** semua item Definition of Done tercentang. **SELESAI.** Tidur.

---

## 6. Skema Git Commit (Rapi untuk Portofolio/Nilai)

```text
chore: init next.js + supabase deps
feat(db): schema, rls, seed data
feat(auth): login, logout, route guard
feat(admin): master data kelas, mapel, siswa
feat(nilai): input nilai + kalkulasi nilai akhir
feat(siswa): halaman lihat nilai
docs: readme + panduan demo
```

Commit setelah **setiap blok berhasil**, jangan numpuk semua di akhir.

---

## 7. Jebakan yang Sering Bikin Macet (Baca Sebelum Mulai)

| Masalah | Penyebab & Solusi |
|---|---|
| Login sukses tapi selalu balik ke `/login` | Cookie tidak ter-set. Pastikan `setAll` di `server.ts` dan `proxy.ts` benar; `cookies()` harus di-`await` |
| Middleware tidak jalan | Next 16 pakai `src/proxy.ts` export `proxy`, **bukan** `middleware.ts` |
| Data kosong padahal ada di DB | RLS aktif tapi policy belum/grant belum dijalankan. Cek `get_my_role()` dan pastikan query pakai user yang login (server client, bukan anon tanpa sesi) |
| Admin tidak bisa update profil siswa | Policy `profiles_admin_all` belum ada, atau `get_my_role()` belum return `'admin'` (cek role di tabel profiles) |
| Insert nilai selalu error | `siswa_id` harus UUID dari `profiles` yang role-nya siswa; pastikan dropdown value = `profile.id` |
| Build Vercel gagal | Type error / `any` tak sengaja / env var kosong. Jalankan `npm run build` di lokal dulu sebelum push terakhir |
| Error "infinite recursion detected in policy" | Jangan query `profiles` langsung di policy; selalu lewat `get_my_role()` yang `security definer` |
| Login gagal padahal password benar | Akun belum ter-confirm (buat ulang dengan Auto Confirm) |
| `upsert` bikin baris duplikat | Constraint `unique (siswa_id, mapel_id, semester)` belum terpasang & `onConflict` harus persis `'siswa_id,mapel_id,semester'` |

---

## 8. Cara Pakai Gw (AI Partner) Selama Ngoding

Gw bukan pengganti lu — gw **reviewer & pemandu**. Aturan main biar lu tetap "manual":

1. **Kerjakan per blok.** Sebelum mulai blok, bilang: *"Mulai Blok 3. Kasih gw checklist detail + contoh potongan kode yang perlu gw tulis sendiri."*
2. **Tanya konsep, bukan minta jadi.** Contoh: *"Ini kenapa error? gw tulis begini…"* lampirkan pesan error + potongan kode lu.
3. **Minta review setelah selesai blok.** Contoh: *"Ini `server.ts` gw, cek apakah pola cookie-nya benar untuk Next 16."*
4. **Jangan lanjut blok kalau checkpoint belum hijau.** Gw akan tanya hasil test dulu.
5. **Kalau mepet waktu**, bilang: *"Jam sisa 2. Cut list mana yang harus gw buang?"* — gw bantu prioritaskan.
6. **Saat deploy**, minta: *"Checklist pre-deploy Vercel"*.

### Baris Pembuka yang Bisa Lu Copy ke Chat Baru

> "Gw lagi ngerjain project portal akademik sederhana sesuai dokumen `PETA-ARAH-PROJECT-BARU.md` (Next.js 16 + Supabase + Vercel, 2 role: admin & siswa, 4 tabel). Gw sekarang di **Blok X**. Kerjakan manual, jadi tolong arahkan langkah-langkahnya dulu, jangan langsung tulis semua kode. Ini progress gw: …"

---

## 9. Setelah Semalam (Kalau Mau Dikembangkan)

Urutan upgrade yang aman (tidak perlu malam ini):
1. Role `ustadz` + tabel `pengampu` (guru hanya input nilai mapel/kelas yang diampu)
2. Role `wali_santri` + relasi wali-anak di `profiles`
3. Edit data (bukan hanya tambah/hapus)
4. Grafik nilai per mapel (Recharts) + export rapor PDF
5. Validasi Zod + react-hook-form
6. UI lebih rapi (shadcn/ui) & dark mode

---

## 10. Lembar Pantau Semalam

| Blok | Estimasi | Status | Jam Selesai |
|---|---|---|---|
| 1. Init + repo | 30–45 mnt | [ ] | |
| 2. Supabase + DB | 45–60 mnt | [ ] | |
| 3. Auth + guard | 45–60 mnt | [ ] | |
| 4. Deploy Vercel #1 | 45 mnt | [ ] | |
| 5. CRUD master admin | 60–75 mnt | [ ] | |
| 6. Input nilai | 60–75 mnt | [ ] | |
| 7. Halaman siswa + deploy akhir | 45–60 mnt | [ ] | |

**Total: ± 6–7 jam. Mulai sekarang, jangan buka YouTube tutorial dulu — semua bahan ada di dokumen ini.**
