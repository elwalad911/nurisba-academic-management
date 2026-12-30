import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { logout } from '@/actions/auth'

export const instant = false

async function AdminShell({ children }: { children: React.ReactNode }) {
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
      <header className="bg-white border-b px-4 py-3 flex items-center justify-between">
        <div>
          <p className="font-bold text-sm">Admin Portal Akademik</p>
          <p className="text-xs text-slate-500">{profile?.nama}</p>
        </div>
        <form action={logout}>
          <button className="text-sm border rounded-lg px-3 py-1.5 hover:bg-slate-100">
            Logout
          </button>
        </form>
      </header>
      <main className="p-4 max-w-5xl mx-auto">{children}</main>
    </div>
  )
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-slate-500">Memuat...</div>}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  )
}