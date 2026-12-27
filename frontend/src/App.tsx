import { QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { FullScreenLoader } from '@/components/common/full-screen-loader'
import { RequireAuth } from '@/components/auth/require-auth'
import { RoleGuard } from '@/components/auth/role-guard'
import { AppLayout } from '@/components/layout/app-layout'
import { Toaster } from '@/components/ui/sonner'
import { APP_ROUTES, getRoleHomePath, type AppRoute } from '@/config/navigation'
import { AuthProvider } from '@/contexts/auth-provider'
import { useAuth } from '@/hooks/use-auth'
import { queryClient } from '@/lib/query-client'
import { ApprovalCenterPage } from '@/pages/approvals/approval-center-page'
import { AuditTrailPage } from '@/pages/audit/audit-trail-page'
import { OwnerDashboardPage } from '@/pages/dashboard/owner-dashboard-page'
import { FinanceDashboardPage } from '@/pages/finance/finance-dashboard-page'
import { FinanceExpensesPage } from '@/pages/finance/finance-expenses-page'
import { InvoicesPage } from '@/pages/finance/invoices-page'
import { OwnerFinanceSummaryPage } from '@/pages/finance/owner-finance-summary-page'
import { ProfitPage } from '@/pages/finance/profit-page'
import { ReceivablesPage } from '@/pages/finance/receivables-page'
import { LoginPage } from '@/pages/login-page'
import { CommandCenterPage } from '@/pages/map/command-center-page'
import { ModulePlaceholder } from '@/pages/module-placeholder'
import { NotFoundPage } from '@/pages/not-found-page'
import { ProfilePage } from '@/pages/profile/profile-page'
import { ProjectDetailPage } from '@/pages/projects/project-detail-page'
import { ProjectsPage } from '@/pages/projects/projects-page'
import { ClientsPage } from '@/pages/sales/clients-page'
import { ContractsPage } from '@/pages/sales/contracts-page'
import { QuotationDetailPage } from '@/pages/sales/quotation-detail-page'
import { QuotationFormPage } from '@/pages/sales/quotation-form-page'
import { QuotationsPage } from '@/pages/sales/quotations-page'
import { RepeatOrderPage } from '@/pages/sales/repeat-order-page'
import { SalesPipelinePage } from '@/pages/sales/sales-pipeline-page'
import { SpkPage } from '@/pages/sales/spk-page'
import { TasksPage } from '@/pages/field/tasks-page'
import { ExpensesPage } from '@/pages/field/expenses-page'
import { HistoryPage } from '@/pages/field/history-page'

function renderRoutePage(route: AppRoute) {
  switch (route.path) {
    case '/dashboard':
      return <OwnerDashboardPage />
    case '/approvals':
      return <ApprovalCenterPage />
    case '/map':
      return <CommandCenterPage />
    case '/projects':
      return <ProjectsPage />
    case '/finance-summary':
      return <OwnerFinanceSummaryPage />
    case '/audit':
      return <AuditTrailPage />
    case '/finance':
      return <FinanceDashboardPage />
    case '/finance/expenses':
      return <FinanceExpensesPage />
    case '/finance/invoices':
      return <InvoicesPage />
    case '/finance/receivables':
      return <ReceivablesPage />
    case '/finance/profit':
      return <ProfitPage />
    case '/sales':
      return <SalesPipelinePage />
    case '/sales/clients':
      return <ClientsPage />
    case '/sales/quotations':
      return <QuotationsPage />
    case '/sales/contracts':
      return <ContractsPage />
    case '/sales/projects':
      return <SpkPage />
    case '/sales/repeat-order':
      return <RepeatOrderPage />
    case '/field/tasks':
      return <TasksPage />
    case '/field/expenses':
      return <ExpensesPage />
    case '/field/history':
      return <HistoryPage />
    default:
      return <ModulePlaceholder route={route} />
  }
}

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
                        {renderRoutePage(route)}
                      </RoleGuard>
                    }
                  />
                ))}

                <Route
                  path="/sales/quotations/new"
                  element={
                    <RoleGuard roles={['SALES']}>
                      <QuotationFormPage />
                    </RoleGuard>
                  }
                />

                <Route
                  path="/sales/quotations/:id"
                  element={
                    <RoleGuard roles={['SALES']}>
                      <QuotationDetailPage />
                    </RoleGuard>
                  }
                />

                <Route
                  path="/projects/:id"
                  element={
                    <RoleGuard roles={['OWNER']}>
                      <ProjectDetailPage />
                    </RoleGuard>
                  }
                />

                <Route
                  path="/profile"
                  element={
                    <RoleGuard
                      roles={['OWNER', 'SALES', 'FIELD_STAFF', 'FINANCE']}
                    >
                      <ProfilePage />
                    </RoleGuard>
                  }
                />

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
