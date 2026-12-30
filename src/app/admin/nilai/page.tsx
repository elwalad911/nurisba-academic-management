import { createClient } from '@/lib/supabase/server'
import { simpanNilai, hapusNilai } from '@/actions/akademik'
import { hitungNilaiAkhir, predikat, statusKkm } from '@/lib/nilai'

export const instant = false

export default async function NilaiPage() {
  const supabase = await createClient()

  const { data: siswaList } = await supabase
    .from('profiles')
    .select('id, nama, nis')
    .eq('role', 'siswa')
    .order('nama', { ascending: true })

  const { data: mapelList } = await supabase
    .from('mapel')
    .select('*')
    .order('kode', { ascending: true })

  const { data: nilaiList } = await supabase
    .from('nilai')
    .select('*, profiles(nama, nis), mapel(nama, kkm)')
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-bold">Input Nilai</h1>
      </div>

      {/* Form Input */}
      <form
        action={simpanNilai}
        className="bg-white border rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 items-end"
      >
        <div>
          <label className="block text-xs font-medium mb-1">Siswa</label>
          <select
            name="siswa_id"
            required
            className="w-full border rounded-lg px-3 py-2 text-sm bg-white text-slate-900"
          >
            <option value="">— Pilih Siswa —</option>
            {(siswaList ?? []).map((s) => (
              <option key={s.id} value={s.id}>
                {s.nama} {s.nis ? `(${s.nis})` : ''}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium mb-1">Mapel</label>
          <select
            name="mapel_id"
            required
            className="w-full border rounded-lg px-3 py-2 text-sm bg-white text-slate-900"
          >
            <option value="">— Pilih Mapel —</option>
            {(mapelList ?? []).map((m) => (
              <option key={m.id} value={m.id}>
                {m.kode} — {m.nama}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium mb-1">Semester</label>
          <input
            name="semester"
            defaultValue="Ganjil 2026/2027"
            className="w-full border rounded-lg px-3 py-2 text-sm text-slate-900 bg-white"
          />
        </div>

        <div>
          <label className="block text-xs font-medium mb-1">Harian</label>
          <input
            name="harian"
            type="number"
            min={0}
            max={100}
            step="any"
            required
            className="w-full border rounded-lg px-3 py-2 text-sm text-slate-900 bg-white"
          />
        </div>

        <div>
          <label className="block text-xs font-medium mb-1">UTS</label>
          <input
            name="uts"
            type="number"
            min={0}
            max={100}
            step="any"
            required
            className="w-full border rounded-lg px-3 py-2 text-sm text-slate-900 bg-white"
          />
        </div>

        <div>
          <label className="block text-xs font-medium mb-1">UAS</label>
          <input
            name="uas"
            type="number"
            min={0}
            max={100}
            step="any"
            required
            className="w-full border rounded-lg px-3 py-2 text-sm text-slate-900 bg-white"
          />
        </div>

        <div className="sm:col-span-3">
          <button
            type="submit"
            className="bg-slate-900 text-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-slate-800"
          >
            Simpan Nilai
          </button>
        </div>
      </form>

      {/* Tabel Nilai */}
      <div className="bg-white border rounded-xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-100 text-left text-slate-700">
            <tr>
              <th className="px-4 py-2">Siswa</th>
              <th className="px-4 py-2">Mapel</th>
              <th className="px-4 py-2">Semester</th>
              <th className="px-4 py-2">Harian</th>
              <th className="px-4 py-2">UTS</th>
              <th className="px-4 py-2">UAS</th>
              <th className="px-4 py-2">Akhir</th>
              <th className="px-4 py-2">Predikat</th>
              <th className="px-4 py-2">Status</th>
              <th className="px-4 py-2 w-20">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {(nilaiList ?? []).map((row: any) => {
              const harian = Number(row.harian)
              const uts = Number(row.uts)
              const uas = Number(row.uas)
              const kkm = Number(row.mapel?.kkm ?? 70)
              const akhir = hitungNilaiAkhir(harian, uts, uas)
              const pred = predikat(akhir)
              const status = statusKkm(akhir, kkm)

              return (
                <tr key={row.id} className="border-t">
                  <td className="px-4 py-2">
                    <span className="font-medium">
                      {row.profiles?.nama ?? '-'}
                    </span>
                    {row.profiles?.nis && (
                      <span className="block text-xs text-slate-500">
                        {row.profiles.nis}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-2">{row.mapel?.nama ?? '-'}</td>
                  <td className="px-4 py-2">{row.semester}</td>
                  <td className="px-4 py-2">{harian}</td>
                  <td className="px-4 py-2">{uts}</td>
                  <td className="px-4 py-2">{uas}</td>
                  <td className="px-4 py-2 font-bold">{akhir}</td>
                  <td className="px-4 py-2">{pred}</td>
                  <td className="px-4 py-2">
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        status === 'Tuntas'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {status}
                    </span>
                  </td>
                  <td className="px-4 py-2">
                    <form action={hapusNilai}>
                      <input type="hidden" name="id" value={row.id} />
                      <button
                        type="submit"
                        className="text-red-600 hover:underline text-xs"
                      >
                        Hapus
                      </button>
                    </form>
                  </td>
                </tr>
              )
            })}
            {(nilaiList ?? []).length === 0 && (
              <tr>
                <td
                  colSpan={10}
                  className="px-4 py-4 text-center text-slate-500"
                >
                  Belum ada nilai.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}