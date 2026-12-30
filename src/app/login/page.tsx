'use client'

import { useActionState } from 'react'
import { login, type LoginState } from '@/actions/auth'

const initialState: LoginState = {}

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(login, initialState)

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-sm bg-white rounded-xl shadow p-6 space-y-5">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Portal Akademik
          </h1>
          <p className="text-sm text-slate-500">
            PPM Nurisba Soreang
          </p>
        </div>

        <form action={formAction} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">
              Email
            </label>
            <input
              name="email"
              type="email"
              required
              placeholder="admin@sekolah.id"
              className="w-full border rounded-lg px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Password
            </label>
            <input
              name="password"
              type="password"
              required
              placeholder="••••••••"
              className="w-full border rounded-lg px-3 py-2 text-sm"
            />
          </div>

          {state?.error && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {state.error}
            </p>
          )}

          <button
            type="submit"
            disabled={pending}
            className="w-full bg-slate-900 text-white rounded-lg py-2 text-sm font-medium hover:bg-slate-800 disabled:opacity-50"
          >
            {pending ? 'Memproses...' : 'Masuk'}
          </button>
        </form>
      </div>
    </main>
  )
}