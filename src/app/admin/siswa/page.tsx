import { createClient } from '@/lib/supabase/server'
import { setSiswa } from '@/actions/akademik'

export const instant = false

export default async function AdminSiswaPage() {
  const supabase = await createClient()

  const { data: siswaList } = await supabase
    .from('profiles')
    .select('*, kelas(nama_kelas)')
    .eq('role', 'siswa')
    .order('nama', { ascending: true })

  const { data: kelasList } = await supabase
    .from('kelas')
    .select('*')
    .order('nama_kelas', { ascending: true })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-bold">Kelola Siswa</h1>
        <p className="text-sm text-slate-500">
          Atur nama, NIS, dan kelas untuk akun siswa
        </p>
      </div>

      <div className="space-y-3">
        {(siswaList ?? []).map((s) => (
          <form
            key={s.id}
            action={setSiswa}
            className="bg-white border rounded-xl p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
          >
            <input type="hidden" name="siswa_id" value={s.id} />

            <div className="sm:col-span-4 text-xs text-slate-500">
              Email: <span className="font-medium text-slate-700">{s.email}</span>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Nama</label>
              <input
                name="nama"
                defaultValue={s.nama ?? ''}
                required
                className="w-full border rounded-lg px-3 py-2 text-sm text-slate-900 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">NIS</label>
              <input
                name="nis"
                defaultValue={s.nis ?? ''}
                placeholder="2026001"
                className="w-full border rounded-lg px-3 py-2 text-sm text-slate-900 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Kelas</label>
              <select
                name="kelas_id"
                defaultValue={s.kelas_id ?? ''}
                className="w-full border rounded-lg px-3 py-2 text-sm bg-white text-slate-900"
              >
                <option value="">— Tanpa Kelas —</option>
                {(kelasList ?? []).map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.nama_kelas}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="bg-slate-900 text-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-slate-800"
            >
              Simpan
            </button>
          </form>
        ))}

        {(siswaList ?? []).length === 0 && (
          <p className="text-sm text-slate-500">Belum ada akun siswa.</p>
        )}
      </div>
    </div>
  )
}