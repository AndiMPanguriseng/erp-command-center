import { Home, LogIn, SearchX } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { getRoleHomePath } from '@/config/navigation'
import { useAuth } from '@/hooks/use-auth'

export function NotFoundPage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const homePath = user ? getRoleHomePath(user.role) : '/login'

  const handleBackToLogin = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="flex min-h-[70vh] items-center justify-center py-10">
      <main className="flex w-full max-w-md flex-col items-center gap-4 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="flex size-16 items-center justify-center rounded-full bg-rose-50 text-rose-600">
          <SearchX className="size-8" />
        </div>

        <div className="flex flex-col gap-1">
          <p className="font-mono text-xs font-bold tracking-wide text-indigo-600">
            ERROR 404
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Halaman tidak ditemukan
          </h1>
          <p className="mt-1 text-sm leading-relaxed text-slate-500">
            Tautan yang Anda buka mungkin telah dipindahkan atau tidak tersedia
            untuk peran akun Anda.
          </p>
        </div>

        <div className="flex w-full flex-col gap-2.5 pt-2">
          <Button
            render={<Link to={homePath} />}
            className="h-11 w-full gap-2 bg-indigo-600 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <Home className="size-4" />
            Kembali ke Dashboard
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={handleBackToLogin}
            className="h-11 w-full gap-2 border-slate-300 text-sm font-semibold text-slate-700"
          >
            <LogIn className="size-4" />
            Ke Halaman Login
          </Button>
        </div>
      </main>
    </div>
  )
}
