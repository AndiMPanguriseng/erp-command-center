import { AlertTriangle, CheckCircle2, FileText } from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { getDaysOverdue } from '@/lib/finance'
import { formatCurrency } from '@/lib/format'
import type { InvoiceRecord } from '@/types/finance'

export function TopOverdueCard({
  invoices,
  isLoading = false,
  onBillInvoice,
}: {
  invoices: InvoiceRecord[]
  isLoading?: boolean
  onBillInvoice: (invoice: InvoiceRecord) => void
}) {
  const topOverdue = useMemo(
    () =>
      invoices
        .filter((invoice) => invoice.status !== 'PAID' && invoice.remaining > 0)
        .map((invoice) => ({
          invoice,
          daysOverdue: getDaysOverdue(invoice.dueDate),
        }))
        .filter((item) => item.daysOverdue > 0)
        .sort(
          (a, b) =>
            b.daysOverdue - a.daysOverdue ||
            b.invoice.remaining - a.invoice.remaining,
        )
        .slice(0, 5),
    [invoices],
  )

  return (
    <Card className="border border-slate-200 shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <CardTitle className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <AlertTriangle className="size-4 text-rose-600" />
              Tagihan Menunggak Terlama
            </CardTitle>
            <CardDescription className="text-xs">
              Maks. 5 invoice terlambat prioritas penagihan.
            </CardDescription>
          </div>
          {!isLoading && topOverdue.length > 0 ? (
            <Link
              to="/finance/receivables?filter=overdue"
              className="shrink-0 text-xs font-semibold text-sky-700 hover:underline"
            >
              Lihat semua
            </Link>
          ) : null}
        </div>
      </CardHeader>

      <CardContent>
        {isLoading ? (
          <div className="flex flex-col gap-2">
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className="h-20 w-full animate-pulse rounded-lg bg-slate-100"
              />
            ))}
          </div>
        ) : topOverdue.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-8 text-center">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="size-5" />
            </span>
            <p className="text-sm font-semibold text-slate-900">
              Tidak ada tunggakan
            </p>
            <p className="max-w-xs text-xs text-slate-500">
              Seluruh invoice terbuka masih dalam batas jatuh tempo.
            </p>
          </div>
        ) : (
          <ul className="flex flex-col gap-2">
            {topOverdue.map(({ invoice, daysOverdue }) => (
              <li
                key={invoice.id}
                className="flex flex-col gap-2 rounded-lg border border-slate-200 bg-slate-50/60 p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-slate-900">
                      {invoice.project.client.companyName}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-[11px] font-semibold text-sky-700">
                        {invoice.invoiceNumber}
                      </span>
                      {invoice.termLabel ? (
                        <span className="inline-flex rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-sky-800">
                          {invoice.termLabel}
                        </span>
                      ) : null}
                    </div>
                  </div>
                  <span className="inline-flex shrink-0 rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-[10px] font-bold tabular-nums text-rose-700">
                    +{daysOverdue} hr
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-slate-200/80 pt-2">
                  <div>
                    <p className="text-[10px] font-medium text-slate-500">
                      Sisa tagihan
                    </p>
                    <p className="text-xs font-bold tabular-nums text-rose-600">
                      {formatCurrency(invoice.remaining)}
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => onBillInvoice(invoice)}
                    className="h-7 gap-1 border-sky-200 bg-sky-50/70 px-2.5 text-xs font-semibold text-sky-800 hover:bg-sky-100"
                  >
                    <FileText className="size-3.5" />
                    Tagih
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
