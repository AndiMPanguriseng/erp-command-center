import {
  Loader2,
  Percent,
  ReceiptText,
  RefreshCw,
  Search,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { KpiCard } from '@/components/dashboard/kpi-card'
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
import { formatCurrency } from '@/lib/format'
import {
  PROJECT_STATUS_BADGES,
  PROJECT_STATUS_LABELS,
} from '@/lib/status'
import { cn } from '@/lib/utils'

export function ProfitPage() {
  const { data: rows = [], isPending, isFetching, isError, refetch } =
    useProfitAnalysis()
  const [search, setSearch] = useState('')

  const keyword = search.trim().toLowerCase()

  const filteredRows = useMemo(
    () =>
      [...rows]
        .filter(
          (row) =>
            !keyword ||
            row.projectCode.toLowerCase().includes(keyword) ||
            row.title.toLowerCase().includes(keyword) ||
            row.clientName.toLowerCase().includes(keyword),
        )
        .sort((a, b) => b.realProfit - a.realProfit),
    [rows, keyword],
  )

  const totals = useMemo(
    () =>
      rows.reduce(
        (acc, row) => {
          acc.contractValue += row.contractValue
          acc.approvedExpenses += row.approvedExpenses
          acc.realProfit += row.realProfit
          return acc
        },
        { contractValue: 0, approvedExpenses: 0, realProfit: 0 },
      ),
    [rows],
  )

  const averageMargin =
    totals.contractValue > 0
      ? (totals.realProfit / totals.contractValue) * 100
      : 0

  const chartData = rows.map((row) => ({
    projectId: row.projectId,
    projectCode: row.projectCode,
    title: row.title,
    estimatedProfit: row.estimatedProfit,
    realProfit: row.realProfit,
  }))

  if (isPending) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="size-8 animate-spin text-slate-400" />
        <p className="mt-2 text-sm text-slate-500">Memuat laporan profit...</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Laporan Laba Rugi per Proyek
          </h1>
          <p className="text-sm text-slate-500">
            Analisis estimasi vs realisasi profit berdasarkan biaya yang telah
            disetujui.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => refetch()}
          disabled={isFetching}
          className="gap-2 border-slate-200 bg-white"
        >
          <RefreshCw className={cn('size-4', isFetching && 'animate-spin')} />
          Segarkan
        </Button>
      </header>

      {isError ? (
        <Card className="border border-rose-200 bg-rose-50/60 shadow-none">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-rose-700">
              Gagal memuat laporan profit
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
              onClick={() => refetch()}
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
          title="Total Nilai Kontrak"
          value={formatCurrency(totals.contractValue)}
          hint={`${rows.length} proyek berjalan & selesai`}
          icon={Wallet}
          tone="indigo"
        />
        <KpiCard
          title="Total Biaya Disetujui"
          value={formatCurrency(totals.approvedExpenses)}
          hint="Akumulasi klaim biaya yang disetujui"
          icon={ReceiptText}
          tone="amber"
        />
        <KpiCard
          title="Total Profit Riil"
          value={formatCurrency(totals.realProfit)}
          hint="Nilai kontrak dikurangi biaya disetujui"
          icon={TrendingUp}
          tone={totals.realProfit < 0 ? 'rose' : 'emerald'}
          negative={totals.realProfit < 0}
        />
        <KpiCard
          title="Margin Rata-rata"
          value={`${averageMargin.toFixed(1)}%`}
          hint="Profit riil terhadap total nilai kontrak"
          icon={Percent}
          tone={averageMargin < 0 ? 'rose' : 'slate'}
          negative={averageMargin < 0}
        />
      </section>

      <ProfitComparisonChart data={chartData} isLoading={isPending} />

      <Card className="border border-slate-200 shadow-sm">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-0.5">
            <CardTitle className="text-base font-semibold text-slate-900">
              Rincian Laba Rugi per Proyek
            </CardTitle>
            <CardDescription className="text-xs">
              Diurutkan berdasarkan profit riil tertinggi.
            </CardDescription>
          </div>
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari kode SPK, proyek, atau klien..."
              className="h-9 bg-white pl-8 text-xs"
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {filteredRows.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-12 text-center">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-500">
                <TrendingUp className="size-5" />
              </span>
              <p className="text-sm font-semibold text-slate-900">
                Belum ada proyek untuk dihitung
              </p>
              <p className="max-w-xs text-xs text-slate-500">
                {keyword
                  ? 'Tidak ada proyek yang cocok dengan pencarian.'
                  : 'Profit akan muncul setelah SPK disetujui dan proyek berjalan.'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Kode SPK &amp; Klien</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Nilai Kontrak</TableHead>
                    <TableHead className="text-right">Biaya Disetujui</TableHead>
                    <TableHead className="text-right">Profit Estimasi</TableHead>
                    <TableHead className="text-right">Profit Riil</TableHead>
                    <TableHead className="text-right">Margin</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRows.map((row) => {
                    const isNegative = row.realProfit < 0
                    return (
                      <TableRow
                        key={row.projectId}
                        className={isNegative ? 'bg-rose-50/40' : undefined}
                      >
                        <TableCell>
                          <span
                            className={cn(
                              'font-mono text-xs font-semibold',
                              isNegative ? 'text-rose-600' : 'text-indigo-600',
                            )}
                          >
                            {row.projectCode}
                          </span>
                          <p
                            className={cn(
                              'text-sm font-medium',
                              isNegative
                                ? 'text-rose-700'
                                : 'text-slate-900',
                            )}
                          >
                            {row.clientName}
                          </p>
                          <p className="text-xs text-slate-500">{row.title}</p>
                        </TableCell>
                        <TableCell>
                          {row.status ? (
                            <span
                              className={cn(
                                'inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap',
                                PROJECT_STATUS_BADGES[row.status],
                              )}
                            >
                              {PROJECT_STATUS_LABELS[row.status]}
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400">—</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right text-sm tabular-nums text-slate-900">
                          {formatCurrency(row.contractValue)}
                        </TableCell>
                        <TableCell className="text-right text-sm tabular-nums text-amber-700">
                          {formatCurrency(row.approvedExpenses)}
                        </TableCell>
                        <TableCell className="text-right text-sm tabular-nums text-slate-600">
                          {formatCurrency(row.estimatedProfit)}
                        </TableCell>
                        <TableCell
                          className={cn(
                            'text-right text-sm font-semibold tabular-nums',
                            isNegative
                              ? 'text-rose-600'
                              : 'text-emerald-600',
                          )}
                        >
                          {formatCurrency(row.realProfit)}
                        </TableCell>
                        <TableCell
                          className={cn(
                            'text-right text-sm font-semibold tabular-nums',
                            row.marginPercent < 0
                              ? 'text-rose-600'
                              : 'text-slate-700',
                          )}
                        >
                          {row.marginPercent.toFixed(1)}%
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
