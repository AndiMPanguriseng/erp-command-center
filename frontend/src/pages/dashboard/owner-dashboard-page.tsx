import {
  Banknote,
  Briefcase,
  Construction,
  RefreshCw,
  Wallet,
} from 'lucide-react'
import { AuditFeed } from '@/components/dashboard/audit-feed'
import { BurnRateAlertsCard } from '@/components/dashboard/burn-rate-alerts-card'
import { DecisionQueueBanner } from '@/components/dashboard/decision-queue-banner'
import { KpiCard } from '@/components/dashboard/kpi-card'
import { MiniCommandMapCard } from '@/components/dashboard/mini-command-map-card'
import { ProfitComparisonChart } from '@/components/dashboard/profit-comparison-chart'
import { ServiceTypeBreakdownCard } from '@/components/dashboard/service-type-breakdown-card'
import { TopProjectsCard } from '@/components/dashboard/top-projects-card'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { useContracts, useProjects } from '@/hooks/use-approval-center'
import { useAuth } from '@/hooks/use-auth'
import {
  useAuditLogs,
  useDashboardSummary,
  usePendingExpenses,
} from '@/hooks/use-owner-dashboard'
import {
  formatCompactCurrency,
  formatCurrency,
  getGreeting,
} from '@/lib/format'

export function OwnerDashboardPage() {
  const { user } = useAuth()

  const summaryQuery = useDashboardSummary()
  const auditQuery = useAuditLogs()
  const pendingExpensesQuery = usePendingExpenses()
  const pendingContractsQuery = useContracts('PENDING_APPROVAL')
  const pendingProjectsQuery = useProjects('PENDING_APPROVAL')

  const summary = summaryQuery.data
  const isSummaryLoading = summaryQuery.isLoading
  const summaryError = summaryQuery.isError

  const pendingCountsLoading =
    pendingContractsQuery.isLoading || pendingProjectsQuery.isLoading

  const firstName = user?.fullName?.split(' ')[0] ?? 'Owner'
  const unbilledRevenueTotal = summary?.unbilledRevenueTotal ?? 0
  const unbilledProjectsCount = summary?.unbilledProjects?.length ?? 0

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          {getGreeting()}, {firstName}
        </h1>
        <p className="text-sm text-slate-500">
          Command Center eksekutif — pantau antrean keputusan, margin proyek
          MEP/HVAC, dan risiko lapangan.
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

      {/* Zona 1: Action Zone */}
      <section className="flex flex-col gap-2.5" aria-label="Action Zone">
        <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
          Action Zone
        </p>
        <DecisionQueueBanner
          summary={summary?.pendingApprovalSummary}
          fallbackContractsCount={pendingContractsQuery.data?.length ?? 0}
          fallbackSpkCount={pendingProjectsQuery.data?.length ?? 0}
          pendingExpensesCount={pendingExpensesQuery.data?.length ?? 0}
          isLoading={isSummaryLoading && pendingCountsLoading}
        />
      </section>

      {/* Zona 2: KPI & Insight Zone */}
      <section className="flex flex-col gap-4" aria-label="KPI dan Insight">
        <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
          KPI &amp; Insight Zone
        </p>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          <KpiCard
            title="Total Pendapatan"
            value={formatCurrency(summary?.totalRevenue ?? 0)}
            hint="Akumulasi nilai kontrak proyek berjalan & selesai"
            icon={Wallet}
            tone="sky"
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
            hint={
              unbilledRevenueTotal > 0
                ? `Belum ditagih: ${formatCompactCurrency(unbilledRevenueTotal)} (${unbilledProjectsCount} proyek)`
                : 'Sisa tagihan pada invoice terbuka'
            }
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
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <ProfitComparisonChart
              data={summary?.profitComparisonChart ?? []}
              isLoading={isSummaryLoading}
            />
          </div>
          <div className="lg:col-span-5">
            <ServiceTypeBreakdownCard
              breakdown={summary?.serviceTypeBreakdown}
              isLoading={isSummaryLoading}
            />
          </div>
        </div>
      </section>

      {/* Zona 3: Risk & Operational Zone */}
      <section
        className="flex flex-col gap-4"
        aria-label="Risiko dan Operasional"
      >
        <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
          Risk &amp; Operational Zone
        </p>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <BurnRateAlertsCard
              alerts={summary?.burnRateAlerts ?? []}
              isLoading={isSummaryLoading}
            />
          </div>
          <div className="lg:col-span-5">
            <MiniCommandMapCard />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <TopProjectsCard
            data={summary?.profitComparisonChart ?? []}
            isLoading={isSummaryLoading}
          />
          <AuditFeed
            logs={auditQuery.data ?? []}
            isLoading={auditQuery.isLoading}
          />
        </div>
      </section>
    </div>
  )
}
