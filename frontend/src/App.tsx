import { QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { FullScreenLoader } from '@/components/common/full-screen-loader'
import { RequireAuth } from '@/components/auth/require-auth'
import { RoleGuard } from '@/components/auth/role-guard'
import { AppLayout } from '@/components/layout/app-layout'
import { Toaster } from '@/components/ui/sonner'
import { APP_ROUTES, getRoleHomePath } from '@/config/navigation'
import { AuthProvider } from '@/contexts/auth-provider'
import { useAuth } from '@/hooks/use-auth'
import { queryClient } from '@/lib/query-client'
import { LoginPage } from '@/pages/login-page'
import { ModulePlaceholder } from '@/pages/module-placeholder'
import { NotFoundPage } from '@/pages/not-found-page'

function HomeRedirect() {
  const { user, isLoading } = useAuth()

  if (isLoading) {
    return <FullScreenLoader />
  }

  return (
    <Navigate
      to={user ? getRoleHomePath(user.role) : '/login'}
      replace
    />
  )
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<LoginPage />} />

            <Route element={<RequireAuth />}>
              <Route element={<AppLayout />}>
                <Route index element={<HomeRedirect />} />

                {APP_ROUTES.map((route) => (
                  <Route
                    key={route.path}
                    path={route.path}
                    element={
                      <RoleGuard roles={route.roles}>
                        <ModulePlaceholder route={route} />
                      </RoleGuard>
                    }
                  />
                ))}

                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Route>
          </Routes>

          <Toaster position="top-right" richColors closeButton />
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  )
}

export default App
