import { createClient } from '@/lib/supabase/server'

export const instant = false

export default async function AdminPage() {
  const supabase = await createClient()

  const [{ count: jumlahKelas }, { count: jumlahMapel }, { count: jumlahSiswa }] =
    await Promise.all([
      supabase.from('kelas').select('*', { count: 'exact', head: true }),
      supabase.from('mapel').select('*', { count: 'exact', head: true }),
      supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .eq('role', 'siswa'),
    ])

  const cards = [
    { label: 'Kelas', value: jumlahKelas ?? 0 },
    { label: 'Mapel', value: jumlahMapel ?? 0 },
    { label: 'Siswa', value: jumlahSiswa ?? 0 },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-bold">Dashboard Admin</h1>
        <p className="text-sm text-slate-500">
          Ringkasan data Portal Akademik
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {cards.map((c) => (
          <div
            key={c.label}
            className="bg-white border rounded-xl p-4 shadow-sm"
          >
            <p className="text-xs text-slate-500">{c.label}</p>
            <p className="text-2xl font-bold mt-1">{c.value}</p>
          </div>
        ))}
      </div>
    </div>
  )
}