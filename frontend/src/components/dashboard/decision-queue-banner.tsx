import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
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
      <div className="h-24 w-full animate-pulse rounded-xl border border-slate-200 bg-slate-100" />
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
      <div className="flex flex-col gap-3 rounded-xl border border-emerald-200/90 bg-emerald-50/70 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-wider text-emerald-800 uppercase">
              Antrean Keputusan Terkendali
            </p>
            <p className="mt-0.5 text-sm font-semibold text-slate-900">
              Tidak ada Kontrak atau SPK yang tertahan persetujuan Owner.
            </p>
            {pendingExpensesCount > 0 ? (
              <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-600">
                <ReceiptText className="size-3.5 text-amber-600" />
                Terdapat {pendingExpensesCount} klaim biaya lapangan menunggu verifikasi Finance.
              </p>
            ) : null}
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="w-fit shrink-0 gap-1.5 border-emerald-300 bg-white text-emerald-800 hover:bg-emerald-100"
          render={<Link to="/approvals" />}
        >
          Approval Center
          <ArrowRight className="size-3.5" />
        </Button>
      </div>
    )
  }

  return (
    <div className="relative overflow-hidden rounded-xl border border-slate-800 border-l-4 border-l-amber-500 bg-slate-950 p-4 text-slate-100 shadow-sm sm:p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-3.5">
          <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400 ring-1 ring-amber-400/30">
            <AlertTriangle className="size-5" />
          </span>
          <div className="flex min-w-0 flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-bold tracking-wider text-amber-400 uppercase">
                Antrean Keputusan Owner
              </span>
              <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                {totalPendingDocs} Dokumen Menunggu
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <FileSignature className="size-3.5 text-sky-400" />
                <strong className="font-semibold text-white tabular-nums">
                  {contractsCount}
                </strong>{' '}
                Kontrak
                {contractsValue > 0 ? (
                  <span className="text-slate-400 tabular-nums">
                    ({formatCompactCurrency(contractsValue)})
                  </span>
                ) : null}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ClipboardCheck className="size-3.5 text-teal-400" />
                <strong className="font-semibold text-white tabular-nums">
                  {spkCount}
                </strong>{' '}
                SPK
                {spkValue > 0 ? (
                  <span className="text-slate-400 tabular-nums">
                    ({formatCompactCurrency(spkValue)})
                  </span>
                ) : null}
              </span>
              {pendingExpensesCount > 0 ? (
                <span className="inline-flex items-center gap-1.5 text-slate-400">
                  <ReceiptText className="size-3.5 text-amber-400" />
                  <strong className="font-semibold text-slate-200 tabular-nums">
                    {pendingExpensesCount}
                  </strong>{' '}
                  Biaya di Finance
                </span>
              ) : null}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-slate-800 pt-3 sm:flex-row sm:items-center sm:justify-between lg:border-t-0 lg:border-l lg:pt-0 lg:pl-5">
          <div className="flex flex-col">
            <span className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
              Total Nilai Rupiah Tertahan
            </span>
            <span className="text-xl font-bold tabular-nums tracking-tight text-amber-300 sm:text-2xl">
              {formatCurrency(totalHeldValue)}
            </span>
          </div>

          <Button
            className="h-9 shrink-0 gap-2 bg-sky-600 px-4 text-xs font-semibold text-white hover:bg-sky-500"
            render={<Link to="/approvals" />}
          >
            Tinjau Persetujuan
            <ArrowRight className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
