import { createClient } from '@/lib/supabase/server'
import { tambahMapel, hapusMapel } from '@/actions/akademik'

export const instant = false 

export default async function MapelPage() {
  const supabase = await createClient()
  const { data: mapelList } = await supabase
    .from('mapel')
    .select('*')
    .order('kode', { ascending: true })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-bold">Kelola Mapel</h1>
        <p className="text-sm text-slate-500">Tambah dan hapus mata pelajaran</p>
      </div>

      <form
        action={tambahMapel}
        className="bg-white border rounded-xl p-4 flex flex-wrap gap-3 items-end"
      >
        <div className="w-32">
          <label className="block text-xs font-medium mb-1">Kode</label>
          <input
            name="kode"
            required
            placeholder="MTK"
            className="w-full border rounded-lg px-3 py-2 text-sm uppercase"
          />
        </div>
        <div className="flex-1 min-w-[160px]">
          <label className="block text-xs font-medium mb-1">Nama Mapel</label>
          <input
            name="nama"
            required
            placeholder="Matematika"
            className="w-full border rounded-lg px-3 py-2 text-sm"
          />
        </div>
        <div className="w-28">
          <label className="block text-xs font-medium mb-1">KKM</label>
          <input
            name="kkm"
            type="number"
            min={0}
            max={100}
            step="0.01"
            defaultValue={70}
            required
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
              <th className="px-4 py-2">Kode</th>
              <th className="px-4 py-2">Nama</th>
              <th className="px-4 py-2">KKM</th>
              <th className="px-4 py-2 w-24">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {(mapelList ?? []).map((m) => (
              <tr key={m.id} className="border-t">
                <td className="px-4 py-2 font-medium">{m.kode}</td>
                <td className="px-4 py-2">{m.nama}</td>
                <td className="px-4 py-2">{m.kkm}</td>
                <td className="px-4 py-2">
                  <form action={hapusMapel}>
                    <input type="hidden" name="id" value={m.id} />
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
            {(mapelList ?? []).length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-4 text-center text-slate-500">
                  Belum ada mapel.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}