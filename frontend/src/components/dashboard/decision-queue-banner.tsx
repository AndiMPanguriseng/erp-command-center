import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  FileSignature,
  ReceiptText,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { formatCompactCurrency, formatCurrency } from '@/lib/format'
import type { PendingApprovalSummary } from '@/types/dashboard'

export function DecisionQueueBanner({
  summary,
  fallbackContractsCount = 0,
  fallbackSpkCount = 0,
  pendingExpensesCount = 0,
  isLoading = false,
}: {
  summary: PendingApprovalSummary | undefined
  fallbackContractsCount?: number
  fallbackSpkCount?: number
  pendingExpensesCount?: number
  isLoading?: boolean
}) {
  if (isLoading) {
    return (
      <div className="bento-glass h-24 w-full animate-pulse rounded-3xl" />
    )
  }

  const contractsCount = summary?.contractsCount ?? fallbackContractsCount
  const spkCount = summary?.spkCount ?? fallbackSpkCount
  const contractsValue = summary?.contractsValue ?? 0
  const spkValue = summary?.spkValue ?? 0
  const totalHeldValue = summary?.totalHeldValue ?? contractsValue + spkValue
  const totalPendingDocs = contractsCount + spkCount

  if (totalPendingDocs === 0) {
    return (
      <section className="bento-glass flex flex-wrap items-center justify-between gap-4 rounded-3xl border-l-4 border-l-sem-success p-5">
        <div className="flex items-start gap-3.5">
          <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-2xl border border-emerald-200 bg-emerald-100/90 text-sem-success">
            <CheckCircle2 className="size-5" />
          </span>
          <div className="min-w-0">
            <h2 className="text-base font-bold text-ink-primary">
              Decision Queue — Semua Persetujuan Terkendali
            </h2>
            <p className="mt-0.5 text-sm text-ink-secondary">
              Tidak ada Kontrak atau SPK yang tertahan persetujuan Owner saat ini.
            </p>
            {pendingExpensesCount > 0 ? (
              <p className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-100/80 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
                <ReceiptText className="size-3.5" />
                {pendingExpensesCount} klaim biaya lapangan menunggu verifikasi Finance
              </p>
            ) : null}
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="h-10 shrink-0 gap-1.5 rounded-full px-4 text-xs font-bold"
          render={<Link to="/approvals" />}
        >
          Approval Center
          <ArrowRight className="size-3.5" />
        </Button>
      </section>
    )
  }

  return (
    <section className="bento-glass flex flex-wrap items-center justify-between gap-4 rounded-3xl border-l-4 border-l-brand-cyan p-5">
      <div className="flex min-w-0 flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <ClipboardList className="size-5 shrink-0 text-sem-warning" />
          <h2 className="text-base font-bold text-ink-primary">
            Decision Queue — Menunggu Persetujuan Anda
          </h2>
          <span className="rounded-full border border-amber-200 bg-amber-100/90 px-2.5 py-0.5 font-mono text-[11px] font-bold text-amber-900 tabular-nums">
            {totalPendingDocs} Dokumen
          </span>
        </div>

        <p className="text-sm text-ink-secondary">
          <span className="font-mono font-bold text-ink-primary tabular-nums">
            {formatCurrency(totalHeldValue)}
          </span>{' '}
          nilai kontrak &amp; SPK tertahan membutuhkan keputusan Owner.
          {pendingExpensesCount > 0 ? (
            <span className="ml-2 inline-flex items-center gap-1 text-xs font-medium text-ink-muted">
              <ReceiptText className="size-3.5 text-sem-warning" />
              <span className="font-mono font-bold text-ink-secondary tabular-nums">
                {pendingExpensesCount}
              </span>{' '}
              klaim biaya di Finance
            </span>
          ) : null}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <Link
          to="/approvals"
          className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-100/90 px-3.5 py-2 text-xs font-semibold text-amber-900 transition-colors hover:bg-amber-200/80"
        >
          <FileSignature className="size-3.5" />
          <span className="font-mono font-bold tabular-nums">
            {contractsCount}
          </span>
          Kontrak Menunggu
          {contractsValue > 0 ? (
            <span className="hidden font-mono text-[11px] text-amber-800/80 tabular-nums sm:inline">
              ({formatCompactCurrency(contractsValue)})
            </span>
          ) : null}
        </Link>

        <Link
          to="/approvals"
          className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-100/90 px-3.5 py-2 text-xs font-semibold text-sky-900 transition-colors hover:bg-sky-200/80"
        >
          <ClipboardCheck className="size-3.5" />
          <span className="font-mono font-bold tabular-nums">{spkCount}</span>
          SPK Menunggu
          {spkValue > 0 ? (
            <span className="hidden font-mono text-[11px] text-sky-800/80 tabular-nums sm:inline">
              ({formatCompactCurrency(spkValue)})
            </span>
          ) : null}
        </Link>

        <Button
          className="brand-grad h-10 shrink-0 gap-1.5 rounded-full px-5 text-xs font-bold text-white shadow-cta"
          render={<Link to="/approvals" />}
        >
          Tinjau Approval
          <ArrowRight className="size-3.5" />
        </Button>
      </div>
    </section>
  )
}
