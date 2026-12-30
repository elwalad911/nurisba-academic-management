-- ============================================================
-- 1. JADIKAN ADMIN
-- ============================================================
update public.profiles
set role = 'admin', nama = 'Admin Sekolah'
where email = 'admin@nurisba.id';

-- ============================================================
-- 2. MASTER DATA CONTOH (kelas & mapel)
-- ============================================================
insert into public.kelas (nama_kelas, tahun_ajaran) values
  ('X-A', '2026/2027'), ('XI-IPA', '2026/2027')
on conflict (nama_kelas) do nothing;

insert into public.mapel (kode, nama, kkm) values
  ('MTK', 'Matematika', 70),
  ('BIND', 'Bahasa Indonesia', 75),
  ('FIS', 'Fisika', 70),
  ('SEJ', 'Sejarah', 70)
on conflict (kode) do nothing;

-- ============================================================
-- 3. TAUTKAN SISWA KE NIS & KELAS
-- ============================================================
-- Siswa 1
update public.profiles
set nama = 'Wildan', nis = '2026001',
    kelas_id = (select id from public.kelas where nama_kelas = 'X-A')
where email = 'wildan@nurisba.id';

-- Siswa 2
update public.profiles
set nama = 'Fatimah', nis = '2026002',
    kelas_id = (select id from public.kelas where nama_kelas = 'XI-IPA')
where email = 'fatimah@nurisba.id';