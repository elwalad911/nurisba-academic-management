import { createClient } from '@/lib/supabase/server'
import { tambahKelas, hapusKelas } from '@/actions/akademik'

export const instant = false

export default async function KelasPage() {
  const supabase = await createClient()
  const { data: kelasList } = await supabase
    .from('kelas')
    .select('*')
    .order('nama_kelas', { ascending: true })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-bold">Kelola Kelas</h1>
        <p className="text-sm text-slate-500">Tambah dan hapus data kelas</p>
      </div>

      <form
        action={tambahKelas}
        className="bg-white border rounded-xl p-4 flex flex-wrap gap-3 items-end"
      >
        <div className="flex-1 min-w-[160px]">
          <label className="block text-xs font-medium mb-1">Nama Kelas</label>
          <input
            name="nama_kelas"
            required
            placeholder="X-A"
            className="w-full border rounded-lg px-3 py-2 text-sm"
          />
        </div>
        <div className="flex-1 min-w-[160px]">
          <label className="block text-xs font-medium mb-1">Tahun Ajaran</label>
          <input
            name="tahun_ajaran"
            defaultValue="2026/2027"
            className="w-full border rounded-lg px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          className="bg-slate-900 text-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-slate-800"
        >
          Tambah
        </button>
      </form>

      <div className="bg-white border rounded-xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-100 text-left">
            <tr>
              <th className="px-4 py-2">Nama Kelas</th>
              <th className="px-4 py-2">Tahun Ajaran</th>
              <th className="px-4 py-2 w-24">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {(kelasList ?? []).map((k) => (
              <tr key={k.id} className="border-t">
                <td className="px-4 py-2 font-medium">{k.nama_kelas}</td>
                <td className="px-4 py-2">{k.tahun_ajaran}</td>
                <td className="px-4 py-2">
                  <form action={hapusKelas}>
                    <input type="hidden" name="id" value={k.id} />
                    <button
                      type="submit"
                      className="text-red-600 hover:underline text-xs"
                    >
                      Hapus
                    </button>
                  </form>
                </td>
              </tr>
            ))}
            {(kelasList ?? []).length === 0 && (
              <tr>
                <td colSpan={3} className="px-4 py-4 text-center text-slate-500">
                  Belum ada kelas.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}