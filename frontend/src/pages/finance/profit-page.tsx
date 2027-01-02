import { Loader2, RefreshCw, Search, TrendingUp } from 'lucide-react'
import { useMemo, useState } from 'react'
import { ProfitComparisonChart } from '@/components/dashboard/profit-comparison-chart'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useProfitAnalysis } from '@/hooks/use-finance'
import { formatCompactCurrency, formatCurrency } from '@/lib/format'
import {
  PROJECT_STATUS_BADGES,
  PROJECT_STATUS_LABELS,
} from '@/lib/status'
import { cn } from '@/lib/utils'

type ProfitFilterKey = 'ALL' | 'IN_PROGRESS' | 'COMPLETED' | 'OVER_BUDGET'

const PROFIT_FILTERS: { key: ProfitFilterKey; label: string }[] = [
  { key: 'ALL', label: 'Semua' },
  { key: 'IN_PROGRESS', label: 'Berjalan' },
  { key: 'COMPLETED', label: 'Selesai' },
  { key: 'OVER_BUDGET', label: 'Over-Budget' },
]

export function ProfitPage() {
  const { data: rows = [], isPending, isFetching, isError, refetch } =
    useProfitAnalysis()
  const [search, setSearch] = useState('')
  const [filterKey, setFilterKey] = useState<ProfitFilterKey>('ALL')

  const keyword = search.trim().toLowerCase()

  const overBudgetCount = useMemo(
    () =>
      rows.filter(
        (row) => row.estimatedCost > 0 && row.approvedExpenses > row.estimatedCost,
      ).length,
    [rows],
  )

  const filteredRows = useMemo(
    () =>
      [...rows]
        .filter((row) => {
          if (filterKey === 'IN_PROGRESS' && row.status !== 'IN_PROGRESS') {
            return false
          }
          if (filterKey === 'COMPLETED' && row.status !== 'COMPLETED') {
            return false
          }
          if (
            filterKey === 'OVER_BUDGET' &&
            !(row.estimatedCost > 0 && row.approvedExpenses > row.estimatedCost)
          ) {
            return false
          }
          if (!keyword) {
            return true
          }
          return (
            row.projectCode.toLowerCase().includes(keyword) ||
            row.title.toLowerCase().includes(keyword) ||
            row.clientName.toLowerCase().includes(keyword)
          )
        })
        .sort((a, b) => b.realProfit - a.realProfit),
    [rows, filterKey, keyword],
  )

  const totals = useMemo(
    () =>
      rows.reduce(
        (acc, row) => {
          acc.contractValue += row.contractValue
          acc.estimatedCost += row.estimatedCost
          acc.estimatedProfit += row.estimatedProfit
          acc.approvedExpenses += row.approvedExpenses
          acc.realProfit += row.realProfit
          return acc
        },
        {
          contractValue: 0,
          estimatedCost: 0,
          estimatedProfit: 0,
          approvedExpenses: 0,
          realProfit: 0,
        },
      ),
    [rows],
  )

  const averageMargin =
    totals.contractValue > 0
      ? (totals.realProfit / totals.contractValue) * 100
      : 0

  const chartData = filteredRows.map((row) => ({
    projectId: row.projectId,
    projectCode: row.projectCode,
    title: row.title,
    estimatedProfit: row.estimatedProfit,
    realProfit: row.realProfit,
  }))

  if (isPending) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="size-8 animate-spin text-brand-cyan" />
        <p className="mt-2 text-sm font-medium text-ink-muted">
          Memuat analisis profit proyek...
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-extrabold tracking-tight text-ink-primary">
            Analisis Profit per Proyek
          </h1>
          <p className="text-xs font-medium text-ink-muted sm:text-sm">
            Perbandingan estimasi biaya &amp; profit vs realisasi biaya yang
            telah disetujui.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {PROFIT_FILTERS.map((item) => {
              const isActive = filterKey === item.key
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setFilterKey(item.key)}
                  className={cn(
                    'rounded-full px-3.5 py-1.5 text-xs font-bold transition-all',
                    isActive
                      ? 'brand-grad text-white shadow-cta'
                      : 'border border-slate-200/90 bg-white/85 text-ink-secondary hover:border-brand-cyan/40 hover:text-brand-cyan',
                  )}
                >
                  {item.label}
                  {item.key === 'OVER_BUDGET' && overBudgetCount > 0 ? (
                    <span
                      className={cn(
                        'ml-1.5 rounded-full px-1.5 py-0.5 font-mono text-[10px]',
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-rose-100 text-rose-900',
                      )}
                    >
                      {overBudgetCount}
                    </span>
                  ) : null}
                </button>
              )
            })}
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={() => refetch()}
            disabled={isFetching}
            className="gap-2"
          >
            <RefreshCw className={cn('size-4', isFetching && 'animate-spin')} />
            Segarkan
          </Button>
        </div>
      </header>

      {isError ? (
        <Card className="border-rose-200 bg-rose-50/80">
          <CardHeader>
            <CardTitle className="text-base font-bold text-rose-800">
              Gagal memuat laporan profit
            </CardTitle>
            <CardDescription className="text-xs text-rose-700">
              Terjadi kendala saat menghubungi server. Periksa koneksi lalu coba
              lagi.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              type="button"
              variant="outline"
              onClick={() => refetch()}
              className="gap-2 border-rose-300 bg-white text-rose-800 hover:bg-rose-100"
            >
              <RefreshCw className="size-4" />
              Coba lagi
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {/* 4 Bento Glass KPIs */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="bento-glass flex flex-col gap-1.5 rounded-3xl p-5">
          <p className="text-xs font-semibold text-ink-secondary">
            Rata-rata Margin Riil
          </p>
          <p
            className={cn(
              'font-mono text-2xl font-extrabold tabular-nums',
              averageMargin < 0 ? 'text-sem-danger' : 'text-sem-success',
            )}
          >
            {averageMargin.toFixed(1)}%
          </p>
          <p className="text-[11px] font-medium text-ink-muted">
            Kontrak total{' '}
            <span className="font-mono font-semibold text-ink-secondary">
              {formatCompactCurrency(totals.contractValue)}
            </span>{' '}
            ({rows.length} SPK)
          </p>
        </div>

        <div className="bento-glass flex flex-col gap-1.5 rounded-3xl p-5">
          <p className="text-xs font-semibold text-ink-secondary">
            Total Estimasi vs Realisasi
          </p>
          <p
            className="font-mono text-lg font-extrabold text-ink-primary tabular-nums"
            title={`Estimasi ${formatCurrency(totals.estimatedCost)} / Realisasi ${formatCurrency(totals.approvedExpenses)}`}
          >
            {formatCompactCurrency(totals.estimatedCost)} /{' '}
            {formatCompactCurrency(totals.approvedExpenses)}
          </p>
          <p className="text-[11px] font-medium text-ink-muted">
            Estimasi biaya vs klaim disetujui
          </p>
        </div>

        <div className="bento-glass flex flex-col gap-1.5 rounded-3xl p-5">
          <p className="text-xs font-semibold text-ink-secondary">
            Total Profit Riil
          </p>
          <p
            className={cn(
              'font-mono text-xl font-extrabold tabular-nums',
              totals.realProfit < 0 ? 'text-sem-danger' : 'text-sem-success',
            )}
          >
            {formatCurrency(totals.realProfit)}
          </p>
          <p className="text-[11px] font-medium text-ink-muted">
            Estimasi:{' '}
            <span className="font-mono font-semibold text-ink-secondary">
              {formatCompactCurrency(totals.estimatedProfit)}
            </span>
          </p>
        </div>

        <div
          className={cn(
            'bento-glass flex flex-col gap-1.5 rounded-3xl p-5',
            overBudgetCount > 0 && 'border-l-4 border-l-sem-danger',
          )}
        >
          <p
            className={cn(
              'text-xs font-semibold',
              overBudgetCount > 0 ? 'text-rose-900' : 'text-ink-secondary',
            )}
          >
            Proyek Over-Budget
          </p>
          <p
            className={cn(
              'font-mono text-2xl font-extrabold tabular-nums',
              overBudgetCount > 0 ? 'text-sem-danger' : 'text-sem-success',
            )}
          >
            {overBudgetCount} SPK
          </p>
          <p className="text-[11px] font-medium text-ink-muted">
            {overBudgetCount > 0
              ? 'Biaya riil melampaui estimasi SPK'
              : 'Seluruh proyek dalam batas estimasi'}
          </p>
        </div>
      </section>

      <ProfitComparisonChart data={chartData} isLoading={isPending} />

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-0.5">
            <CardTitle className="text-base font-bold text-ink-primary">
              Rincian Laba Rugi per Proyek
            </CardTitle>
            <CardDescription className="text-xs text-ink-muted">
              Diurutkan berdasarkan profit riil tertinggi.
            </CardDescription>
          </div>
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-3.5 -translate-y-1/2 text-ink-muted" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari kode SPK, proyek, atau klien..."
              className="h-9 rounded-full bg-white/85 pl-9 text-xs"
            />
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {filteredRows.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-12 text-center">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-sky-100/80 text-brand-cyan">
                <TrendingUp className="size-5" />
              </span>
              <p className="text-sm font-bold text-ink-primary">
                Belum ada proyek untuk ditampilkan
              </p>
              <p className="max-w-xs text-xs text-ink-muted">
                {keyword || filterKey !== 'ALL'
                  ? 'Tidak ada proyek yang cocok dengan filter atau pencarian.'
                  : 'Profit akan muncul setelah SPK disetujui dan proyek berjalan.'}
              </p>
            </div>
          ) : (
            <div className="px-2 pb-3 sm:px-3">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>Proyek &amp; Klien</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Nilai Kontrak</TableHead>
                    <TableHead className="text-right">Estimasi Biaya</TableHead>
                    <TableHead className="text-right">Biaya Riil</TableHead>
                    <TableHead>Serapan Budget</TableHead>
                    <TableHead className="text-right">Profit Riil</TableHead>
                    <TableHead className="text-right">Margin</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="text-xs">
                  {filteredRows.map((row) => {
                    const isNegative = row.realProfit < 0
                    const absorption =
                      row.estimatedCost > 0
                        ? Math.round(
                            (row.approvedExpenses / row.estimatedCost) * 100,
                          )
                        : row.approvedExpenses > 0
                          ? 100
                          : 0
                    const isOverBudget =
                      row.estimatedCost > 0 && absorption > 100
                    const isWarningBudget =
                      row.estimatedCost > 0 && !isOverBudget && absorption >= 80

                    return (
                      <TableRow
                        key={row.projectId}
                        className={
                          isNegative || isOverBudget
                            ? 'bg-rose-50/45 hover:bg-rose-50/75'
                            : undefined
                        }
                      >
                        <TableCell className="whitespace-normal">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={cn(
                                'font-mono text-xs font-bold',
                                isNegative || isOverBudget
                                  ? 'text-sem-danger'
                                  : 'text-brand-cyan',
                              )}
                            >
                              {row.projectCode}
                            </span>
                            <span className="font-bold text-ink-primary">
                              • {row.clientName}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[11px] text-ink-muted">
                            {row.title}
                          </p>
                        </TableCell>
                        <TableCell>
                          {row.status ? (
                            <span
                              className={cn(
                                'inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold whitespace-nowrap',
                                PROJECT_STATUS_BADGES[row.status],
                              )}
                            >
                              {PROJECT_STATUS_LABELS[row.status]}
                            </span>
                          ) : (
                            <span className="text-xs text-ink-muted">—</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right font-mono font-medium text-ink-primary tabular-nums">
                          {formatCurrency(row.contractValue)}
                        </TableCell>
                        <TableCell className="text-right font-mono text-ink-secondary tabular-nums">
                          {formatCurrency(row.estimatedCost)}
                        </TableCell>
                        <TableCell
                          className={cn(
                            'text-right font-mono font-bold tabular-nums',
                            isOverBudget
                              ? 'text-sem-danger'
                              : isWarningBudget
                                ? 'text-amber-800'
                                : 'text-ink-primary',
                          )}
                        >
                          {formatCurrency(row.approvedExpenses)}
                        </TableCell>
                        <TableCell>
                          <div className="flex min-w-[96px] flex-col gap-1">
                            <span
                              className={cn(
                                'font-mono text-xs font-bold tabular-nums',
                                isOverBudget
                                  ? 'text-sem-danger'
                                  : isWarningBudget
                                    ? 'text-amber-800'
                                    : 'text-sem-success',
                              )}
                            >
                              {absorption}%
                            </span>
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80">
                              <div
                                className={cn(
                                  'h-full rounded-full',
                                  isOverBudget
                                    ? 'bg-sem-danger'
                                    : isWarningBudget
                                      ? 'bg-sem-warning'
                                      : 'bg-sem-success',
                                )}
                                style={{
                                  width: `${Math.min(100, Math.max(0, absorption))}%`,
                                }}
                              />
                            </div>
                          </div>
                        </TableCell>
                        <TableCell
                          className={cn(
                            'text-right font-mono font-bold tabular-nums',
                            isNegative ? 'text-sem-danger' : 'text-sem-success',
                          )}
                        >
                          {formatCurrency(row.realProfit)}
                        </TableCell>
                        <TableCell className="text-right">
                          <span
                            className={cn(
                              'inline-flex rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold tabular-nums',
                              row.marginPercent < 0
                                ? 'bg-rose-100 text-rose-900'
                                : 'bg-emerald-100 text-emerald-900',
                            )}
                          >
                            {row.marginPercent.toFixed(1)}%
                          </span>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
