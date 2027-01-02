import { AlertTriangle, CheckCircle2, FileText, Wallet } from 'lucide-react'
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { getDaysOverdue } from '@/lib/finance'
import { formatCurrency } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { InvoiceRecord } from '@/types/finance'

export function TopOverdueCard({
  invoices,
  isLoading = false,
  onBillInvoice,
  onPayInvoice,
}: {
  invoices: InvoiceRecord[]
  isLoading?: boolean
  onBillInvoice: (invoice: InvoiceRecord) => void
  onPayInvoice?: (invoice: InvoiceRecord) => void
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
    <Card>
      <CardHeader className="pb-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <CardTitle className="flex items-center gap-2 text-base font-bold text-ink-primary">
              <AlertTriangle className="size-4 shrink-0 text-sem-danger" />
              <span>Top Piutang Jatuh Tempo</span>
            </CardTitle>
            <CardDescription className="mt-0.5 text-xs text-ink-muted">
              Maks. 5 invoice terlambat prioritas penagihan dan pencatatan bayar.
            </CardDescription>
          </div>
          {!isLoading && topOverdue.length > 0 ? (
            <Link
              to="/finance/receivables?filter=overdue"
              className="shrink-0 text-xs font-semibold text-brand-cyan hover:underline"
            >
              Semua Invoice Overdue →
            </Link>
          ) : null}
        </div>
      </CardHeader>

      <CardContent className="p-0">
        {isLoading ? (
          <div className="flex flex-col gap-2.5 px-5 pb-5">
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className="h-14 w-full animate-pulse rounded-2xl bg-white/75"
              />
            ))}
          </div>
        ) : topOverdue.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-5 py-10 text-center">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-emerald-100/80 text-sem-success">
              <CheckCircle2 className="size-5" />
            </span>
            <p className="text-sm font-bold text-ink-primary">
              Tidak ada tunggakan
            </p>
            <p className="max-w-xs text-xs text-ink-muted">
              Seluruh invoice terbuka masih dalam batas jatuh tempo.
            </p>
          </div>
        ) : (
          <div className="px-2 pb-3 sm:px-3">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>No. Invoice</TableHead>
                  <TableHead>Klien &amp; Proyek</TableHead>
                  <TableHead>Termin</TableHead>
                  <TableHead>Keterlambatan</TableHead>
                  <TableHead className="text-right">Sisa Piutang</TableHead>
                  <TableHead className="text-right">Tindakan</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="text-xs">
                {topOverdue.map(({ invoice, daysOverdue }) => (
                  <TableRow key={invoice.id}>
                    <TableCell className="font-mono font-bold text-brand-cyan">
                      {invoice.invoiceNumber}
                    </TableCell>
                    <TableCell className="whitespace-normal">
                      <p className="font-bold text-ink-primary">
                        {invoice.project.client.companyName}
                      </p>
                      <p className="text-[11px] text-ink-muted">
                        <span className="font-mono font-semibold">
                          {invoice.project.projectCode}
                        </span>{' '}
                        • {invoice.project.title}
                      </p>
                    </TableCell>
                    <TableCell className="text-ink-secondary">
                      {invoice.termLabel ? (
                        <span className="inline-flex rounded-full border border-sky-200/80 bg-sky-50/90 px-2.5 py-0.5 text-[11px] font-semibold text-sky-900">
                          {invoice.termLabel}
                        </span>
                      ) : (
                        <span className="text-ink-muted">—</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <span
                        className={cn(
                          'inline-flex rounded-full px-2.5 py-1 font-mono text-[11px] font-bold tabular-nums',
                          daysOverdue > 14
                            ? 'bg-rose-100 text-rose-900'
                            : 'bg-amber-100 text-amber-900',
                        )}
                      >
                        Terlambat {daysOverdue} hr
                      </span>
                    </TableCell>
                    <TableCell className="text-right font-mono font-bold text-ink-primary tabular-nums">
                      {formatCurrency(invoice.remaining)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <Button
                          type="button"
                          size="xs"
                          variant="secondary"
                          onClick={() => onBillInvoice(invoice)}
                          className="h-7 px-3 text-xs font-bold"
                        >
                          <FileText className="size-3.5" />
                          Tagih
                        </Button>
                        {onPayInvoice ? (
                          <Button
                            type="button"
                            size="xs"
                            variant="outline"
                            onClick={() => onPayInvoice(invoice)}
                            className="h-7 px-3 text-xs font-bold"
                          >
                            <Wallet className="size-3.5" />
                            Catat Bayar
                          </Button>
                        ) : null}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
