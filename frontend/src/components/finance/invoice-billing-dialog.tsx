import { Check, Copy, Mail, Phone, User } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { InvoiceA4 } from '@/components/print/invoice-a4'
import { PrintDocumentDialog } from '@/components/print/print-document-dialog'
import { Button } from '@/components/ui/button'
import { buildInvoiceBillingMessage } from '@/lib/finance'
import { formatCurrency } from '@/lib/format'
import type { InvoiceRecord } from '@/types/finance'

export function InvoiceBillingDialog({
  invoice,
  onOpenChange,
}: {
  invoice: InvoiceRecord | null
  onOpenChange: (open: boolean) => void
}) {
  const [copiedKey, setCopiedKey] = useState<'message' | 'phone' | 'email' | null>(
    null,
  )

  useEffect(() => {
    if (!copiedKey) {
      return
    }
    const timer = window.setTimeout(() => setCopiedKey(null), 2000)
    return () => window.clearTimeout(timer)
  }, [copiedKey])

  const copyText = async (
    text: string,
    key: 'message' | 'phone' | 'email',
    successMessage: string,
  ) => {
    if (!navigator.clipboard?.writeText) {
      toast.error('Clipboard tidak tersedia pada browser ini')
      return
    }
    try {
      await navigator.clipboard.writeText(text)
      setCopiedKey(key)
      toast.success(successMessage)
    } catch {
      toast.error('Gagal menyalin ke clipboard')
    }
  }

  const client = invoice?.project.client
  const clientPhone = client?.phone ?? null
  const clientEmail = client?.email ?? null

  const topContent = invoice ? (
    <div className="flex flex-col gap-2.5 rounded-2xl border border-slate-200/80 bg-white/85 px-4 py-3 text-xs sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-ink-secondary">
        <span className="inline-flex items-center gap-1.5 font-bold text-ink-primary">
          <User className="size-3.5 text-brand-cyan" />
          PIC: {client?.contactPerson}
        </span>

        {clientPhone ? (
          <button
            type="button"
            onClick={() =>
              copyText(
                clientPhone,
                'phone',
                'Nomor telepon klien disalin',
              )
            }
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white px-2.5 py-1 font-mono text-[11px] font-semibold text-ink-primary transition-colors hover:border-brand-cyan/40 hover:bg-sky-50/70 hover:text-brand-cyan"
            title="Salin nomor telepon"
          >
            <Phone className="size-3 text-ink-muted" />
            <span>{clientPhone}</span>
            {copiedKey === 'phone' ? (
              <Check className="size-3 text-sem-success" />
            ) : (
              <Copy className="size-3 text-ink-muted" />
            )}
          </button>
        ) : null}

        {clientEmail ? (
          <button
            type="button"
            onClick={() =>
              copyText(
                clientEmail,
                'email',
                'Email klien disalin',
              )
            }
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white px-2.5 py-1 text-[11px] font-semibold text-ink-primary transition-colors hover:border-brand-cyan/40 hover:bg-sky-50/70 hover:text-brand-cyan"
            title="Salin email klien"
          >
            <Mail className="size-3 text-ink-muted" />
            <span>{clientEmail}</span>
            {copiedKey === 'email' ? (
              <Check className="size-3 text-sem-success" />
            ) : (
              <Copy className="size-3 text-ink-muted" />
            )}
          </button>
        ) : null}
      </div>

      <div className="flex items-center gap-2 border-t border-slate-200/70 pt-2 sm:border-t-0 sm:pt-0">
        <span className="font-medium text-ink-muted">Sisa tagihan:</span>
        <span
          className={
            invoice.remaining > 0
              ? 'font-mono text-sm font-extrabold text-sem-danger tabular-nums'
              : 'font-mono text-sm font-extrabold text-sem-success tabular-nums'
          }
        >
          {formatCurrency(invoice.remaining)}
        </span>
      </div>
    </div>
  ) : null

  const extraFooterActions =
    invoice && invoice.remaining > 0 ? (
      <Button
        type="button"
        variant="secondary"
        onClick={() =>
          copyText(
            buildInvoiceBillingMessage(invoice),
            'message',
            'Pesan penagihan berhasil disalin ke clipboard',
          )
        }
        className="gap-2 font-bold"
      >
        {copiedKey === 'message' ? (
          <Check className="size-4 text-sem-success" />
        ) : (
          <Copy className="size-4" />
        )}
        {copiedKey === 'message' ? 'Pesan Disalin' : 'Salin Pesan Penagihan'}
      </Button>
    ) : null

  return (
    <PrintDocumentDialog
      open={Boolean(invoice)}
      onOpenChange={onOpenChange}
      title={
        invoice && invoice.remaining > 0
          ? 'Pratinjau & Penagihan Invoice (A4)'
          : 'Pratinjau Cetak Invoice (A4)'
      }
      documentCode={
        invoice
          ? `${invoice.invoiceNumber} • ${invoice.project.client.companyName}`
          : ''
      }
      topContent={topContent}
      extraFooterActions={extraFooterActions}
    >
      {invoice ? <InvoiceA4 invoice={invoice} /> : null}
    </PrintDocumentDialog>
  )
}
