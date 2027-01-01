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
    <div className="ambient-canvas flex min-h-screen items-center justify-center p-6">
      <main className="glass-card flex w-full max-w-md flex-col items-center gap-5 rounded-3xl p-8 text-center">
        <div className="flex size-16 items-center justify-center rounded-2xl border border-rose-200 bg-rose-50 text-sem-danger">
          <SearchX className="size-8" />
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="mx-auto rounded-full bg-sky-100 px-3 py-0.5 font-mono text-xs font-bold tracking-wide text-brand-cyan">
            ERROR 404
          </span>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink-primary">
            Halaman tidak ditemukan
          </h1>
          <p className="text-sm leading-relaxed text-ink-secondary">
            Tautan yang Anda buka mungkin telah dipindahkan atau tidak tersedia
            untuk peran akun Anda.
          </p>
        </div>

        <div className="flex w-full flex-col gap-2.5 pt-1">
          <Button
            render={<Link to={homePath} />}
            size="lg"
            className="w-full gap-2"
          >
            <Home className="size-4" />
            Kembali ke Dashboard
          </Button>
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={handleBackToLogin}
            className="w-full gap-2"
          >
            <LogIn className="size-4" />
            Ke Halaman Login
          </Button>
        </div>
      </main>
    </div>
  )
}
