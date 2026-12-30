'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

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