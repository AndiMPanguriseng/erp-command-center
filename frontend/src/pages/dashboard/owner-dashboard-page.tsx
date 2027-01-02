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
  const totalRevenue = summary?.totalRevenue ?? 0
  const realNetProfit = summary?.realNetProfit ?? 0
  const pendingReceivables = summary?.pendingReceivables ?? 0
  const activeProjectsCount = summary?.activeProjectsCount ?? 0
  const unbilledRevenueTotal = summary?.unbilledRevenueTotal ?? 0
  const unbilledProjectsCount = summary?.unbilledProjects?.length ?? 0

  const realMarginPercent =
    totalRevenue > 0 ? (realNetProfit / totalRevenue) * 100 : 0
  const formattedMargin = realMarginPercent.toLocaleString('id-ID', {
    maximumFractionDigits: 1,
  })

  const instCount = summary?.serviceTypeBreakdown?.installation.count ?? 0
  const pmCount =
    summary?.serviceTypeBreakdown?.preventiveMaintenance.count ?? 0

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-medium text-ink-secondary">
          <span className="font-bold text-ink-primary">
            {getGreeting()}, {firstName}
          </span>{' '}
          — pantau antrean keputusan, margin proyek MEP/HVAC, dan risiko
          lapangan.
        </p>
      </div>

      {summaryError ? (
        <Card className="border-rose-200 bg-rose-50/80">
          <CardHeader>
            <CardTitle className="text-sem-danger">
              Gagal memuat ringkasan dashboard
            </CardTitle>
            <CardDescription className="text-rose-700">
              Terjadi kendala saat menghubungi server. Periksa koneksi lalu coba
              lagi.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              type="button"
              variant="outline"
              onClick={() => summaryQuery.refetch()}
              className="gap-2 border-rose-300 bg-white text-rose-800 hover:bg-rose-100"
            >
              <RefreshCw className="size-4" />
              Coba lagi
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {/* Zona 1: Decision Queue Glass Banner */}
      <DecisionQueueBanner
        summary={summary?.pendingApprovalSummary}
        fallbackContractsCount={pendingContractsQuery.data?.length ?? 0}
        fallbackSpkCount={pendingProjectsQuery.data?.length ?? 0}
        pendingExpensesCount={pendingExpensesQuery.data?.length ?? 0}
        isLoading={isSummaryLoading && pendingCountsLoading}
      />

      {/* Zona 2: KPI Bento Row (4 equal cards) */}
      <section
        aria-label="KPI Utama"
        className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
      >
        <KpiCard
          title="Total Nilai Kontrak Aktif"
          value={formatCurrency(totalRevenue)}
          badge={`${activeProjectsCount} proyek berjalan`}
          badgeTone="emerald"
          hint="Akumulasi nilai kontrak proyek berjalan & selesai"
          icon={Wallet}
          tone="sky"
          to="/projects"
          isLoading={isSummaryLoading}
        />
        <KpiCard
          title="Profit Riil Bersih"
          value={formatCurrency(realNetProfit)}
          badge={`Margin ${formattedMargin}%`}
          badgeTone={realNetProfit < 0 ? 'rose' : 'emerald'}
          valueTone={realNetProfit < 0 ? 'danger' : 'success'}
          hint="Nilai kontrak dikurangi biaya disetujui"
          icon={Briefcase}
          tone="emerald"
          to="/finance-summary"
          isLoading={isSummaryLoading}
          negative={realNetProfit < 0}
        />
        <KpiCard
          title="Piutang Belum Tertagih"
          value={formatCurrency(pendingReceivables)}
          badge={
            unbilledRevenueTotal > 0
              ? `Belum ditagih ${formatCompactCurrency(unbilledRevenueTotal)}`
              : 'Invoice terbuka'
          }
          badgeTone="amber"
          hint={
            unbilledProjectsCount > 0
              ? `${unbilledProjectsCount} proyek memiliki nilai belum ditagih`
              : 'Sisa tagihan pada invoice terbuka'
          }
          icon={Banknote}
          tone="amber"
          to="/finance-summary"
          isLoading={isSummaryLoading}
        />
        <KpiCard
          title="Proyek Aktif"
          value={`${activeProjectsCount} SPK`}
          badge={`${instCount} Instalasi • ${pmCount} PM`}
          badgeTone="sky"
          hint="SPK berstatus disetujui, survey, atau berjalan"
          icon={Construction}
          tone="sky"
          to="/projects"
          isLoading={isSummaryLoading}
        />
      </section>

      {/* Zona 3: Asymmetric Bento Insights (7 cols / 5 cols) */}
      <section
        aria-label="Analitik Profit dan Risiko Biaya"
        className="grid grid-cols-1 gap-5 lg:grid-cols-12"
      >
        <div className="lg:col-span-7">
          <ProfitComparisonChart
            data={summary?.profitComparisonChart ?? []}
            isLoading={isSummaryLoading}
          />
        </div>
        <div className="flex flex-col gap-5 lg:col-span-5">
          <BurnRateAlertsCard
            alerts={summary?.burnRateAlerts ?? []}
            isLoading={isSummaryLoading}
          />
          <ServiceTypeBreakdownCard
            breakdown={summary?.serviceTypeBreakdown}
            isLoading={isSummaryLoading}
          />
        </div>
      </section>

      {/* Zona 4: Bottom Bento Row (6 cols / 6 cols) */}
      <section
        aria-label="Peta Operasional dan Audit"
        className="grid grid-cols-1 gap-5 lg:grid-cols-12"
      >
        <div className="lg:col-span-6">
          <MiniCommandMapCard />
        </div>
        <div className="lg:col-span-6">
          <AuditFeed
            logs={auditQuery.data ?? []}
            isLoading={auditQuery.isLoading}
          />
        </div>
      </section>

      {/* Top Profit Projects Bento Strip */}
      <TopProjectsCard
        data={summary?.profitComparisonChart ?? []}
        isLoading={isSummaryLoading}
      />
    </div>
  )
}
