'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

// ============================================================
// BLOK 5 — MASTER DATA (KELAS, MAPEL, SISWA)
// ============================================================

export async function tambahKelas(formData: FormData): Promise<void> {
  const nama_kelas = String(formData.get('nama_kelas') ?? '').trim()
  const tahun_ajaran =
    String(formData.get('tahun_ajaran') ?? '').trim() || '2026/2027'

  if (!nama_kelas) return

  const supabase = await createClient()
  const { error } = await supabase.from('kelas').insert({
    nama_kelas,
    tahun_ajaran,
  })

  if (error) {
    throw new Error(`Gagal tambah kelas: ${error.message}`)
  }

  revalidatePath('/admin/kelas')
  revalidatePath('/admin')
}

export async function hapusKelas(formData: FormData): Promise<void> {
  const id = String(formData.get('id') ?? '').trim()
  if (!id) return

  const supabase = await createClient()
  const { error } = await supabase.from('kelas').delete().eq('id', id)

  if (error) {
    throw new Error(`Gagal hapus kelas: ${error.message}`)
  }

  revalidatePath('/admin/kelas')
  revalidatePath('/admin/siswa')
  revalidatePath('/admin')
}

export async function tambahMapel(formData: FormData): Promise<void> {
  const kode = String(formData.get('kode') ?? '').trim().toUpperCase()
  const nama = String(formData.get('nama') ?? '').trim()
  const kkm = Number(formData.get('kkm') ?? 70)

  if (!kode || !nama || Number.isNaN(kkm)) return

  const supabase = await createClient()
  const { error } = await supabase.from('mapel').insert({
    kode,
    nama,
    kkm,
  })

  if (error) {
    throw new Error(`Gagal tambah mapel: ${error.message}`)
  }

  revalidatePath('/admin/mapel')
  revalidatePath('/admin')
}

export async function hapusMapel(formData: FormData): Promise<void> {
  const id = String(formData.get('id') ?? '').trim()
  if (!id) return

  const supabase = await createClient()
  const { error } = await supabase.from('mapel').delete().eq('id', id)

  if (error) {
    throw new Error(`Gagal hapus mapel: ${error.message}`)
  }

  revalidatePath('/admin/mapel')
  revalidatePath('/admin')
}

export async function setSiswa(formData: FormData): Promise<void> {
  const id = String(formData.get('siswa_id') ?? '').trim()
  const nama = String(formData.get('nama') ?? '').trim()
  const nisRaw = String(formData.get('nis') ?? '').trim()
  const kelasRaw = String(formData.get('kelas_id') ?? '').trim()

  if (!id || !nama) return

  const supabase = await createClient()
  const { error } = await supabase
    .from('profiles')
    .update({
      nama,
      nis: nisRaw || null,
      kelas_id: kelasRaw || null,
    })
    .eq('id', id)

  if (error) {
    throw new Error(`Gagal update siswa: ${error.message}`)
  }

  revalidatePath('/admin/siswa')
  revalidatePath('/admin')
}

// ============================================================
// BLOK 6 — INPUT NILAI
// ============================================================

export async function simpanNilai(formData: FormData): Promise<void> {
  const siswa_id = String(formData.get('siswa_id') ?? '').trim()
  const mapel_id = String(formData.get('mapel_id') ?? '').trim()
  const semester =
    String(formData.get('semester') ?? '').trim() || 'Ganjil 2026/2027'

  const harian = Number(formData.get('harian'))
  const uts = Number(formData.get('uts'))
  const uas = Number(formData.get('uas'))

  if (!siswa_id || !mapel_id) return
  if (
    [harian, uts, uas].some(
      (n) => Number.isNaN(n) || n < 0 || n > 100
    )
  ) {
    throw new Error('Nilai harus di antara 0 sampai 100')
  }

  const supabase = await createClient()
  const { error } = await supabase.from('nilai').upsert(
    {
      siswa_id,
      mapel_id,
      semester,
      harian,
      uts,
      uas,
    },
    { onConflict: 'siswa_id,mapel_id,semester' }
  )

  if (error) {
    throw new Error(`Gagal simpan nilai: ${error.message}`)
  }

  revalidatePath('/admin/nilai')
  revalidatePath('/admin')
  revalidatePath('/siswa')
}

export async function hapusNilai(formData: FormData): Promise<void> {
  const id = String(formData.get('id') ?? '').trim()
  if (!id) return

  const supabase = await createClient()
  const { error } = await supabase.from('nilai').delete().eq('id', id)

  if (error) {
    throw new Error(`Gagal hapus nilai: ${error.message}`)
  }

  revalidatePath('/admin/nilai')
  revalidatePath('/admin')
  revalidatePath('/siswa')
}