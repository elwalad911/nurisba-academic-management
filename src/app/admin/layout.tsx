import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { logout } from '@/actions/auth'

export const instant = false

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, nama')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'admin') redirect('/siswa')

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-4 flex-wrap">
          <div>
            <p className="font-bold text-sm">Admin Portal Akademik</p>
            <p className="text-xs text-slate-500">{profile?.nama}</p>
          </div>

          <nav className="flex items-center gap-4 text-sm">
            <Link href="/admin" className="hover:underline">
              Dashboard
            </Link>
            <Link href="/admin/kelas" className="hover:underline">
              Kelas
            </Link>
            <Link href="/admin/mapel" className="hover:underline">
              Mapel
            </Link>
            <Link href="/admin/siswa" className="hover:underline">
              Siswa
            </Link>
            <Link href="/admin/nilai" className="hover:underline">
              Nilai
            </Link>
          </nav>

          <form action={logout}>
            <button className="text-sm border rounded-lg px-3 py-1.5 hover:bg-slate-100">
              Logout
            </button>
          </form>
        </div>
      </header>
      <main className="p-4 max-w-5xl mx-auto">{children}</main>
    </div>
  )
}