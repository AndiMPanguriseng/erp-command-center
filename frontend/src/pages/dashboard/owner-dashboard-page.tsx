import {
  Banknote,
  Briefcase,
  Construction,
  RefreshCw,
  Wallet,
} from 'lucide-react'
import { AuditFeed } from '@/components/dashboard/audit-feed'
import { KpiCard } from '@/components/dashboard/kpi-card'
import { NeedsAttentionCard } from '@/components/dashboard/needs-attention-card'
import { ProfitComparisonChart } from '@/components/dashboard/profit-comparison-chart'
import { ProjectStatusCard } from '@/components/dashboard/project-status-card'
import { TopProjectsCard } from '@/components/dashboard/top-projects-card'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { useAuth } from '@/hooks/use-auth'
import {
  useAllProjects,
  useAuditLogs,
  useDashboardSummary,
  usePendingExpenses,
} from '@/hooks/use-owner-dashboard'
import { useContracts, useProjects } from '@/hooks/use-approval-center'
import { getGreeting, formatCurrency } from '@/lib/format'

export function OwnerDashboardPage() {
  const { user } = useAuth()

  const summaryQuery = useDashboardSummary()
  const auditQuery = useAuditLogs()
  const allProjectsQuery = useAllProjects()
  const pendingExpensesQuery = usePendingExpenses()
  const pendingContractsQuery = useContracts('PENDING_APPROVAL')
  const pendingProjectsQuery = useProjects('PENDING_APPROVAL')

  const summary = summaryQuery.data
  const isSummaryLoading = summaryQuery.isLoading
  const summaryError = summaryQuery.isError

  const pendingCountsLoading =
    pendingContractsQuery.isLoading ||
    pendingProjectsQuery.isLoading ||
    pendingExpensesQuery.isLoading

  const firstName = user?.fullName?.split(' ')[0] ?? 'Owner'

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          {getGreeting()}, {firstName}
        </h1>
        <p className="text-sm text-slate-500">
          Ringkasan performa perusahaan dan antrean keputusan Anda hari ini.
        </p>
      </header>

      {summaryError ? (
        <Card className="border border-rose-200 bg-rose-50/60 shadow-none">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-rose-700">
              Gagal memuat ringkasan dashboard
            </CardTitle>
            <CardDescription className="text-xs text-rose-600">
              Terjadi kendala saat menghubungi server. Periksa koneksi lalu coba
              lagi.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              type="button"
              variant="outline"
              onClick={() => summaryQuery.refetch()}
              className="gap-2 border-rose-300 bg-white text-rose-700 hover:bg-rose-100"
            >
              <RefreshCw className="size-4" />
              Coba lagi
            </Button>
          </CardContent>
        </Card>
      ) : null}

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Total Pendapatan"
          value={formatCurrency(summary?.totalRevenue ?? 0)}
          hint="Akumulasi nilai kontrak proyek berjalan & selesai"
          icon={Wallet}
          tone="indigo"
          isLoading={isSummaryLoading}
        />
        <KpiCard
          title="Profit Riil Bersih"
          value={formatCurrency(summary?.realNetProfit ?? 0)}
          hint="Nilai kontrak dikurangi biaya disetujui"
          icon={Briefcase}
          tone="emerald"
          isLoading={isSummaryLoading}
          negative={(summary?.realNetProfit ?? 0) < 0}
        />
        <KpiCard
          title="Piutang Belum Lunas"
          value={formatCurrency(summary?.pendingReceivables ?? 0)}
          hint="Sisa tagihan pada invoice terbuka"
          icon={Banknote}
          tone="amber"
          isLoading={isSummaryLoading}
        />
        <KpiCard
          title="Proyek Aktif"
          value={String(summary?.activeProjectsCount ?? 0)}
          hint="SPK berstatus disetujui, survey, atau berjalan"
          icon={Construction}
          tone="slate"
          isLoading={isSummaryLoading}
        />
      </section>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ProfitComparisonChart
            data={summary?.profitComparisonChart ?? []}
            isLoading={isSummaryLoading}
          />
        </div>
        <ProjectStatusCard
          projects={allProjectsQuery.data ?? []}
          isLoading={allProjectsQuery.isLoading}
        />
      </section>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <NeedsAttentionCard
          pendingContracts={pendingContractsQuery.data?.length ?? 0}
          pendingProjects={pendingProjectsQuery.data?.length ?? 0}
          pendingExpenses={pendingExpensesQuery.data?.length ?? 0}
          isLoading={pendingCountsLoading}
        />
        <TopProjectsCard
          data={summary?.profitComparisonChart ?? []}
          isLoading={isSummaryLoading}
        />
        <AuditFeed
          logs={auditQuery.data ?? []}
          isLoading={auditQuery.isLoading}
        />
      </section>
    </div>
  )
}
