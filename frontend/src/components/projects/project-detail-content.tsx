import {
  Building2,
  CalendarDays,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  ExternalLink,
  FileSignature,
  FileText,
  MapPin,
  Phone,
  Printer,
  Wrench,
  ZoomIn,
} from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { BudgetAbsorptionBar } from '@/components/forms/budget-absorption-bar'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useSignedAttachmentUrls } from '@/hooks/use-attachments'
import { openAttachment } from '@/lib/attachments'
import { formatCurrency, formatDate, formatDateTime } from '@/lib/format'
import { getInitials, ROLE_BADGE_CLASSES } from '@/lib/role'
import { isStoragePath } from '@/lib/storage-path'
import {
  EXPENSE_STATUS_BADGES,
  EXPENSE_STATUS_LABELS,
  getExpenseCategoryLabel,
  INVOICE_STATUS_BADGES,
  INVOICE_STATUS_LABELS,
  MEP_EXPENSE_CATEGORY_BADGES,
  PROJECT_STATUS_LABELS,
  SERVICE_TYPE_BADGES,
  SERVICE_TYPE_LABELS,
} from '@/lib/status'
import { cn } from '@/lib/utils'
import { ROLE_LABELS, type Role } from '@/types/auth'
import type { Contract } from '@/types/contracts'
import type {
  ExpenseStatus,
  InvoiceStatus,
  ProjectDetail,
  ProjectLog,
  ProjectUser,
} from '@/types/projects'

function InfoItem({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[10px] font-bold tracking-wider text-ink-muted uppercase">
        {label}
      </span>
      <span className="text-xs font-semibold text-ink-primary">{children}</span>
    </div>
  )
}

function PersonCard({
  person,
  roleLabel,
  tag,
  tagClass,
}: {
  person: ProjectUser | null
  roleLabel: string
  tag?: string
  tagClass?: string
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white/85 p-3">
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="brand-grad flex size-9 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white shadow-xs">
          {person ? getInitials(person.fullName) : '?'}
        </span>
        <div className="min-w-0">
          <p className="truncate text-xs font-bold text-ink-primary">
            {person?.fullName ?? 'Belum ditugaskan'}
          </p>
          <p className="text-[11px] text-ink-muted">{roleLabel}</p>
        </div>
      </div>
      {tag ? (
        <span
          className={cn(
            'shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-bold',
            tagClass,
          )}
        >
          {tag}
        </span>
      ) : null}
    </div>
  )
}

function paymentStatusOf(project: ProjectDetail): InvoiceStatus {
  if (project.totalInvoiced > 0 && project.totalPaid >= project.totalInvoiced) {
    return 'PAID'
  }
  if (project.invoices.some((invoice) => invoice.status === 'OVERDUE')) {
    return 'OVERDUE'
  }
  if (project.totalPaid > 0) {
    return 'PARTIAL'
  }
  return 'UNPAID'
}

function ExpenseChips({ expenses }: { expenses: ProjectDetail['expenses'] }) {
  const totals = expenses.reduce(
    (acc, expense) => {
      acc[expense.status] += expense.amount
      return acc
    },
    { APPROVED: 0, PENDING: 0, REJECTED: 0 } as Record<ExpenseStatus, number>,
  )

  const chips: { status: ExpenseStatus; label: string; className: string }[] = [
    {
      status: 'APPROVED',
      label: 'Disetujui',
      className: 'border-emerald-200 bg-emerald-50/90 text-emerald-800',
    },
    {
      status: 'PENDING',
      label: 'Menunggu',
      className: 'border-amber-200 bg-amber-50/90 text-amber-900',
    },
    {
      status: 'REJECTED',
      label: 'Ditolak',
      className: 'border-rose-200 bg-rose-50/90 text-rose-800',
    },
  ]

  return (
    <div className="flex flex-wrap items-center gap-2">
      {chips.map((chip) => (
        <span
          key={chip.status}
          className={cn(
            'rounded-full border px-3.5 py-1.5 font-mono text-[11px] font-bold tabular-nums',
            chip.className,
          )}
        >
          {chip.label}: {formatCurrency(totals[chip.status])}
        </span>
      ))}
    </div>
  )
}

function ChecklistBentoCard({ project }: { project: ProjectDetail }) {
  const items = useMemo(
    () =>
      [...(project.checklistItems ?? [])].sort(
        (a, b) => a.sortOrder - b.sortOrder,
      ),
    [project.checklistItems],
  )
  const completedCount =
    project.checklistSummary?.completed ??
    items.filter((item) => item.isChecked).length
  const totalCount = project.checklistSummary?.total ?? items.length
  const completionPct =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0

  return (
    <div className="bento-glass flex flex-col gap-4 rounded-3xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ClipboardCheck className="size-4 text-brand-cyan" />
          <h2 className="text-base font-bold text-ink-primary">
            Checklist Teknis MEP/HVAC
          </h2>
        </div>
        <span className="rounded-full bg-emerald-100/90 px-2.5 py-1 font-mono text-[11px] font-bold text-emerald-900 tabular-nums">
          {completedCount} / {totalCount} Selesai
        </span>
      </div>

      {project.unitSummary ? (
        <div className="flex items-center gap-2 rounded-2xl border border-sky-200/80 bg-sky-50/70 px-3.5 py-2.5 text-xs font-semibold text-sky-900">
          <Wrench className="size-3.5 shrink-0 text-brand-cyan" />
          <span>{project.unitSummary}</span>
        </div>
      ) : null}

      {totalCount > 0 ? (
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-semibold text-ink-secondary">
              Kelengkapan Inspeksi
            </span>
            <span className="font-mono font-bold tabular-nums text-brand-cyan">
              {completionPct}%
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200/80">
            <div
              className="brand-grad h-full rounded-full transition-all"
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </div>
      ) : null}

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white/60 p-8 text-center">
          <p className="text-sm font-bold text-ink-primary">
            Belum ada item checklist teknis
          </p>
          <p className="mt-1 text-xs text-ink-secondary">
            Item inspeksi unit MEP/HVAC belum ditambahkan pada SPK ini.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          {items.map((item) => (
            <div
              key={item.id}
              className={cn(
                'flex items-start gap-3 rounded-2xl border p-3.5 transition-colors',
                item.isChecked
                  ? 'border-emerald-200/90 bg-white/85'
                  : 'border-slate-200/90 bg-white/75',
              )}
            >
              {item.isChecked ? (
                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-sem-success" />
              ) : (
                <Circle className="mt-0.5 size-5 shrink-0 text-ink-muted/60" />
              )}
              <div className="min-w-0 flex-1">
                {item.unitTag ? (
                  <p className="font-mono text-[11px] font-bold text-ink-secondary">
                    {item.unitTag}
                  </p>
                ) : null}
                <p className="mt-0.5 text-xs font-bold text-ink-primary">
                  {item.label}
                </p>
                {item.isChecked ? (
                  <p className="mt-1 text-[11px] text-ink-muted">
                    Dicek
                    {item.checkedBy ? ` oleh ${item.checkedBy.fullName}` : ''}
                    {item.checkedAt ? ` • ${formatDateTime(item.checkedAt)}` : ''}
                  </p>
                ) : (
                  <p className="mt-1 text-[11px] font-semibold text-amber-800">
                    Menunggu pengecekan lapangan
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function ProgressLogsBentoCard({
  logs,
  progressPercent,
  onOpenPhoto,
}: {
  logs: ProjectLog[]
  progressPercent: number
  onOpenPhoto: (log: ProjectLog) => void
}) {
  const [beforePreview, setBeforePreview] = useState<{
    url: string
    title: string
    caption: string
  } | null>(null)

  const signedUrls = useSignedAttachmentUrls(
    logs.flatMap((log) => [log.beforePhotoUrl, log.photoUrl]),
  )
  const photoSrc = (path: string | null) =>
    isStoragePath(path) ? signedUrls[path] : undefined

  return (
    <>
      <div className="bento-glass flex flex-col gap-4 rounded-3xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-ink-primary">
            Log Progres &amp; Foto Before / After
          </h2>
          <span className="rounded-full bg-sky-100/90 px-3 py-1 font-mono text-xs font-bold text-sky-900 tabular-nums">
            Progres {progressPercent}%
          </span>
        </div>

        {logs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white/60 p-8 text-center">
            <p className="text-sm font-bold text-ink-primary">
              Belum ada log progres
            </p>
            <p className="mt-1 text-xs text-ink-secondary">
              Staf lapangan belum mengirim pembaruan progres atau dokumentasi
              Before/After untuk proyek ini.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3.5">
            {logs.map((log) => {
              const beforeUrl = photoSrc(log.beforePhotoUrl)
              const afterUrl = photoSrc(log.photoUrl)
              const hasBoth = Boolean(beforeUrl && afterUrl)
              const hasAnyPhoto = Boolean(beforeUrl || afterUrl)

              return (
                <article
                  key={log.id}
                  className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white/85 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="brand-grad flex size-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white">
                        {getInitials(log.fieldStaff.fullName)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-ink-primary">
                          {log.fieldStaff.fullName}
                        </p>
                        <p className="font-mono text-[11px] text-ink-muted">
                          {formatDateTime(log.createdAt)}
                        </p>
                      </div>
                    </div>
                    <span
                      className={cn(
                        'shrink-0 rounded-full px-2.5 py-1 font-mono text-xs font-bold tabular-nums',
                        log.progressPercent >= 100
                          ? 'bg-emerald-100 text-emerald-900'
                          : 'bg-sky-100 text-sky-900',
                      )}
                    >
                      {log.progressPercent}%
                    </span>
                  </div>

                  <p className="whitespace-pre-line text-xs leading-relaxed text-ink-secondary">
                    {log.notes}
                  </p>

                  {hasAnyPhoto ? (
                    <div
                      className={cn(
                        'grid gap-3',
                        hasBoth ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1',
                      )}
                    >
                      {beforeUrl ? (
                        <div className="group relative overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-950/5">
                          <img
                            src={beforeUrl}
                            alt={`Foto before progres ${log.progressPercent}%`}
                            className="h-44 w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                          />
                          <span className="absolute top-2.5 left-2.5 rounded-full bg-slate-900/80 px-2.5 py-1 text-[10px] font-bold tracking-wide text-white uppercase">
                            BEFORE
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setBeforePreview({
                                url: beforeUrl,
                                title: `Foto Before — Progres ${log.progressPercent}%`,
                                caption: `${log.fieldStaff.fullName} • ${formatDateTime(log.createdAt)} • ${log.notes}`,
                              })
                            }
                            aria-label={`Perbesar foto before progres ${log.progressPercent}%`}
                            className="absolute right-2.5 bottom-2.5 flex size-8 items-center justify-center rounded-full bg-white/92 text-ink-primary shadow transition-transform hover:scale-105 hover:bg-white"
                          >
                            <ZoomIn className="size-4" />
                          </button>
                        </div>
                      ) : null}

                      {afterUrl ? (
                        <div className="group relative overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-950/5">
                          <img
                            src={afterUrl}
                            alt={`Foto after progres ${log.progressPercent}%`}
                            className="h-44 w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                          />
                          <span className="absolute top-2.5 left-2.5 rounded-full bg-emerald-800/90 px-2.5 py-1 text-[10px] font-bold tracking-wide text-white uppercase">
                            AFTER
                          </span>
                          <button
                            type="button"
                            onClick={() => onOpenPhoto(log)}
                            aria-label={`Perbesar foto after progres ${log.progressPercent}%`}
                            className="absolute right-2.5 bottom-2.5 flex size-8 items-center justify-center rounded-full bg-white/92 text-ink-primary shadow transition-transform hover:scale-105 hover:bg-white"
                          >
                            <ZoomIn className="size-4" />
                          </button>
                        </div>
                      ) : null}
                    </div>
                  ) : null}
                </article>
              )
            })}
          </div>
        )}
      </div>

      <Dialog
        open={Boolean(beforePreview)}
        onOpenChange={(open) => {
          if (!open) {
            setBeforePreview(null)
          }
        }}
      >
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-ink-primary">
              {beforePreview?.title}
            </DialogTitle>
            <DialogDescription className="text-xs">
              {beforePreview?.caption}
            </DialogDescription>
          </DialogHeader>
          {beforePreview ? (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-950">
              <img
                src={beforePreview.url}
                alt={beforePreview.title}
                className="max-h-[70vh] w-full object-contain"
              />
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  )
}

function ExpensesPanel({
  project,
  onOpenReceipt,
}: {
  project: ProjectDetail
  onOpenReceipt: (expenseId: string) => void
}) {
  const signedUrls = useSignedAttachmentUrls(
    project.expenses.map((expense) => expense.receiptUrl),
  )
  const receiptSrc = (path: string | null) =>
    isStoragePath(path) ? signedUrls[path] : undefined

  return (
    <section className="bento-glass flex flex-col gap-4 rounded-3xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ExpenseChips expenses={project.expenses} />
        <span className="font-mono text-xs font-semibold tabular-nums text-ink-secondary">
          Total disetujui:{' '}
          <strong className="font-bold text-ink-primary">
            {formatCurrency(project.totalApprovedExpenses)}
          </strong>
        </span>
      </div>

      {project.expenses.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white/60 p-8 text-center">
          <p className="text-sm font-bold text-ink-primary">
            Belum ada klaim biaya
          </p>
          <p className="mt-1 text-xs text-ink-secondary">
            Klaim biaya lapangan akan tampil di sini setelah diajukan.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white/80">
          <table className="w-full min-w-[720px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200/80 bg-white/70">
                {[
                  'Tanggal',
                  'Keterangan Biaya',
                  'Kategori',
                  'Nominal',
                  'Bukti',
                  'Status',
                ].map((header) => (
                  <th
                    key={header}
                    className={cn(
                      'px-3.5 py-3 text-[11px] font-bold tracking-wider text-ink-muted uppercase',
                      header === 'Nominal' && 'text-right',
                    )}
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70">
              {project.expenses.map((expense) => (
                <tr key={expense.id} className="hover:bg-white/75">
                  <td className="px-3.5 py-3 font-mono tabular-nums text-ink-muted">
                    {formatDate(expense.createdAt)}
                  </td>
                  <td className="px-3.5 py-3">
                    <p className="font-bold text-ink-primary">
                      {expense.description}
                    </p>
                    <p className="mt-0.5 text-[11px] text-ink-muted">
                      Oleh {expense.submittedBy.fullName}
                      {expense.approvedBy
                        ? ` • Diverifikasi ${expense.approvedBy.fullName}`
                        : ''}
                    </p>
                  </td>
                  <td className="px-3.5 py-3">
                    <span
                      className={cn(
                        'inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold whitespace-nowrap',
                        MEP_EXPENSE_CATEGORY_BADGES[expense.category] ??
                          'border-slate-200 bg-slate-50 text-ink-secondary',
                      )}
                    >
                      {getExpenseCategoryLabel(expense.category)}
                    </span>
                  </td>
                  <td className="px-3.5 py-3 text-right font-mono font-bold tabular-nums text-ink-primary">
                    {formatCurrency(expense.amount)}
                  </td>
                  <td className="px-3.5 py-3">
                    {receiptSrc(expense.receiptUrl) ? (
                      <button
                        type="button"
                        onClick={() => onOpenReceipt(expense.id)}
                        aria-label="Lihat foto struk"
                        className="overflow-hidden rounded-xl border border-slate-200/90 shadow-2xs transition-transform hover:scale-105"
                      >
                        <img
                          src={receiptSrc(expense.receiptUrl)}
                          alt={`Struk ${expense.description}`}
                          className="size-10 object-cover"
                        />
                      </button>
                    ) : (
                      <span className="text-ink-muted">—</span>
                    )}
                  </td>
                  <td className="px-3.5 py-3">
                    <span
                      className={cn(
                        'inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold whitespace-nowrap',
                        EXPENSE_STATUS_BADGES[expense.status],
                      )}
                    >
                      {EXPENSE_STATUS_LABELS[expense.status]}
                    </span>
                    {expense.rejectionReason ? (
                      <p className="mt-1 max-w-[180px] text-[10px] font-medium text-sem-danger">
                        {expense.rejectionReason}
                      </p>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

function InvoicesPanel({ project }: { project: ProjectDetail }) {
  return (
    <section className="bento-glass flex flex-col gap-4 rounded-3xl p-5">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white/85 p-3.5">
          <p className="text-[11px] font-semibold text-ink-muted">
            Total Ditagihkan
          </p>
          <p className="mt-0.5 font-mono text-base font-extrabold tabular-nums text-ink-primary">
            {formatCurrency(project.totalInvoiced)}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/70 p-3.5">
          <p className="text-[11px] font-semibold text-emerald-900">
            Total Dibayar
          </p>
          <p className="mt-0.5 font-mono text-base font-extrabold tabular-nums text-sem-success">
            {formatCurrency(project.totalPaid)}
          </p>
        </div>
        <div className="rounded-2xl border border-amber-200/80 bg-amber-50/70 p-3.5">
          <p className="text-[11px] font-semibold text-amber-900">
            Sisa Piutang
          </p>
          <p className="mt-0.5 font-mono text-base font-extrabold tabular-nums text-amber-900">
            {formatCurrency(project.remainingReceivables)}
          </p>
        </div>
      </div>

      {project.invoices.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white/60 p-8 text-center">
          <p className="text-sm font-bold text-ink-primary">
            Belum ada invoice
          </p>
          <p className="mt-1 text-xs text-ink-secondary">
            Tagihan proyek akan tampil di sini setelah dibuat oleh Finance.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white/80">
          <table className="w-full min-w-[720px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200/80 bg-white/70">
                {[
                  'No. Invoice',
                  'Jatuh Tempo',
                  'Nominal',
                  'Dibayar',
                  'Sisa',
                  'Status',
                ].map((header) => (
                  <th
                    key={header}
                    className={cn(
                      'px-3.5 py-3 text-[11px] font-bold tracking-wider text-ink-muted uppercase',
                      ['Nominal', 'Dibayar', 'Sisa'].includes(header) &&
                        'text-right',
                    )}
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70">
              {project.invoices.map((invoice) => {
                const paid = invoice.payments.reduce(
                  (sum, payment) => sum + payment.amountPaid,
                  0,
                )
                const remaining = Math.max(invoice.amount - paid, 0)
                return (
                  <tr key={invoice.id} className="hover:bg-white/75">
                    <td className="px-3.5 py-3 font-mono font-bold text-brand-cyan">
                      {invoice.invoiceNumber}
                      {invoice.termLabel ? (
                        <span className="mt-0.5 block font-sans text-[11px] font-medium text-ink-muted">
                          {invoice.termLabel}
                        </span>
                      ) : null}
                    </td>
                    <td className="px-3.5 py-3 font-mono tabular-nums text-ink-muted">
                      {formatDate(invoice.dueDate)}
                    </td>
                    <td className="px-3.5 py-3 text-right font-mono font-bold tabular-nums text-ink-primary">
                      {formatCurrency(invoice.amount)}
                    </td>
                    <td className="px-3.5 py-3 text-right font-mono font-bold tabular-nums text-sem-success">
                      {formatCurrency(paid)}
                    </td>
                    <td className="px-3.5 py-3 text-right font-mono font-bold tabular-nums text-amber-800">
                      {formatCurrency(remaining)}
                    </td>
                    <td className="px-3.5 py-3">
                      <span
                        className={cn(
                          'inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold whitespace-nowrap',
                          INVOICE_STATUS_BADGES[invoice.status],
                        )}
                      >
                        {INVOICE_STATUS_LABELS[invoice.status]}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

function DocumentsPanel({
  project,
  contract,
  onPrintContract,
  onPrintSpk,
}: {
  project: ProjectDetail
  contract: Contract | null
  onPrintContract: () => void
  onPrintSpk: () => void
}) {
  const signedDocPath = contract?.signedDocUrl
  const signedDocUrl = isStoragePath(signedDocPath) ? signedDocPath : null

  return (
    <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <div className="bento-glass flex items-center justify-between gap-4 rounded-3xl p-5">
        <div className="flex min-w-0 items-center gap-3.5">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-sky-100/90 text-brand-cyan">
            <FileSignature className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="font-mono text-xs font-bold text-brand-cyan">
              {contract?.contractNumber ??
                project.contract?.contractNumber ??
                '—'}
            </p>
            <p className="mt-0.5 text-sm font-bold text-ink-primary">
              Kontrak Kerja Sama Resmi
            </p>
            <p className="mt-0.5 text-[11px] text-ink-muted">
              {contract?.approvedBy
                ? `Disetujui ${contract.approvedBy.fullName} • ${formatDate(contract.approvedAt)}`
                : 'Belum ada kontrak terkait'}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-2">
          <Button
            type="button"
            size="sm"
            onClick={onPrintContract}
            disabled={!contract}
            className="brand-grad shadow-cta h-9 gap-1.5 rounded-full px-4 text-xs font-bold text-white"
          >
            <Printer className="size-3.5" />
            Cetak A4
          </Button>
          {signedDocUrl ? (
            <button
              type="button"
              onClick={() => {
                openAttachment(signedDocUrl).catch((error) =>
                  toast.error(
                    error instanceof Error
                      ? error.message
                      : 'Gagal membuka dokumen',
                  ),
                )
              }}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-cyan hover:underline"
            >
              Dokumen TTD <ExternalLink className="size-3" />
            </button>
          ) : null}
        </div>
      </div>

      <div className="bento-glass flex items-center justify-between gap-4 rounded-3xl p-5">
        <div className="flex min-w-0 items-center gap-3.5">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-100/90 text-sem-success">
            <FileText className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="font-mono text-xs font-bold text-brand-cyan">
              {project.projectCode}
            </p>
            <p className="mt-0.5 text-sm font-bold text-ink-primary">
              Surat Perintah Kerja (SPK)
            </p>
            <p className="mt-0.5 text-[11px] text-ink-muted">
              {PROJECT_STATUS_LABELS[project.status]} • Progres{' '}
              {project.progressPercent}%
            </p>
          </div>
        </div>
        <Button
          type="button"
          size="sm"
          onClick={onPrintSpk}
          className="brand-grad shadow-cta h-9 shrink-0 gap-1.5 rounded-full px-4 text-xs font-bold text-white"
        >
          <Printer className="size-3.5" />
          Cetak A4
        </Button>
      </div>
    </section>
  )
}

interface ActivityEvent {
  id: string
  at: string
  actor: ProjectUser
  role: Role
  text: string
}

function ActivityPanel({ project }: { project: ProjectDetail }) {
  const events = useMemo<ActivityEvent[]>(() => {
    const list: ActivityEvent[] = []

    for (const log of project.logs) {
      list.push({
        id: `log-${log.id}`,
        at: log.createdAt,
        actor: log.fieldStaff,
        role: log.fieldStaff.role,
        text: `Memperbarui progres proyek menjadi ${log.progressPercent}% — ${log.notes}`,
      })
    }

    for (const expense of project.expenses) {
      list.push({
        id: `expense-create-${expense.id}`,
        at: expense.createdAt,
        actor: expense.submittedBy,
        role: expense.submittedBy.role,
        text: `Mengajukan klaim biaya ${getExpenseCategoryLabel(expense.category)} sebesar ${formatCurrency(expense.amount)}`,
      })
      if (expense.status !== 'PENDING' && expense.approvedBy) {
        list.push({
          id: `expense-decision-${expense.id}`,
          at: expense.updatedAt,
          actor: expense.approvedBy,
          role: expense.approvedBy.role,
          text:
            expense.status === 'APPROVED'
              ? `Menyetujui klaim biaya ${expense.description} sebesar ${formatCurrency(expense.amount)}`
              : `Menolak klaim biaya ${expense.description}`,
        })
      }
    }

    for (const invoice of project.invoices) {
      for (const payment of invoice.payments) {
        list.push({
          id: `payment-${payment.id}`,
          at: payment.paymentDate,
          actor: payment.verifiedBy,
          role: payment.verifiedBy.role,
          text: `Mencatat pembayaran ${formatCurrency(payment.amountPaid)} (${payment.method}) untuk ${invoice.invoiceNumber}`,
        })
      }
    }

    return list.sort(
      (a, b) => new Date(b.at).getTime() - new Date(a.at).getTime(),
    )
  }, [project])

  return (
    <section className="bento-glass flex flex-col gap-3 rounded-3xl p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-bold text-ink-primary">
          Aktivitas Proyek
        </h2>
        <span className="rounded-full bg-sky-100/90 px-2.5 py-0.5 font-mono text-[11px] font-bold text-sky-900 tabular-nums">
          {events.length} catatan
        </span>
      </div>

      {events.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white/60 p-8 text-center">
          <p className="text-sm font-bold text-ink-primary">
            Belum ada aktivitas
          </p>
          <p className="mt-1 text-xs text-ink-secondary">
            Aktivitas progres, biaya, dan pembayaran akan tampil di sini.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          {events.map((event) => (
            <div
              key={event.id}
              className="flex flex-col gap-1.5 rounded-2xl border border-slate-200/80 bg-white/85 p-3.5 sm:flex-row sm:items-center sm:gap-3"
            >
              <span className="w-36 shrink-0 font-mono text-[11px] tabular-nums text-ink-muted">
                {formatDateTime(event.at)}
              </span>
              <span className="w-40 shrink-0 truncate text-xs font-bold text-ink-primary">
                {event.actor.fullName}
              </span>
              <span
                className={cn(
                  'w-fit shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-bold',
                  ROLE_BADGE_CLASSES[event.role],
                )}
              >
                {ROLE_LABELS[event.role]}
              </span>
              <span className="min-w-0 text-xs text-ink-secondary">
                {event.text}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

export function ProjectDetailTabs({
  project,
  contract,
  onOpenLogPhoto,
  onOpenReceipt,
  onPrintContract,
  onPrintSpk,
}: {
  project: ProjectDetail
  contract: Contract | null
  onOpenLogPhoto: (log: ProjectLog) => void
  onOpenReceipt: (expenseId: string) => void
  onPrintContract: () => void
  onPrintSpk: () => void
}) {
  const location =
    [project.locationAddress, project.city, project.province]
      .filter(Boolean)
      .join(', ') || '-'

  const scopeLines = contract?.quotation.scopeOfWork
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)

  const estimatedProfit = project.contractValue - project.estimatedCost

  return (
    <Tabs defaultValue="mep-progress" className="gap-5">
      {/* Frosted Pill Tab Bar */}
      <TabsList className="bento-glass h-auto w-fit max-w-full flex-wrap justify-start gap-1 rounded-full p-1.5">
        <TabsTrigger
          value="summary"
          className="h-9 rounded-full px-4 text-xs font-bold"
        >
          Ringkasan
        </TabsTrigger>
        <TabsTrigger
          value="mep-progress"
          className="h-9 rounded-full px-4 text-xs font-bold"
        >
          Progres &amp; Checklist MEP
        </TabsTrigger>
        <TabsTrigger
          value="expenses"
          className="h-9 rounded-full px-4 text-xs font-bold"
        >
          Biaya Lapangan ({project.expenses.length})
        </TabsTrigger>
        <TabsTrigger
          value="invoices"
          className="h-9 rounded-full px-4 text-xs font-bold"
        >
          Invoice &amp; Pembayaran ({project.invoices.length})
        </TabsTrigger>
        <TabsTrigger
          value="documents"
          className="h-9 rounded-full px-4 text-xs font-bold"
        >
          Dokumen
        </TabsTrigger>
        <TabsTrigger
          value="activity"
          className="h-9 rounded-full px-4 text-xs font-bold"
        >
          Aktivitas
        </TabsTrigger>
      </TabsList>

      {/* Active Tab 1: Ringkasan */}
      <TabsContent value="summary">
        <section className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
          <div className="flex flex-col gap-5 lg:col-span-7">
            <div className="bento-glass flex flex-col gap-4 rounded-3xl p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold text-ink-primary">
                  Informasi Klien &amp; Lokasi Proyek
                </h2>
                <span
                  className={cn(
                    'rounded-full border px-2.5 py-0.5 text-[11px] font-bold',
                    SERVICE_TYPE_BADGES[project.serviceType],
                  )}
                >
                  {SERVICE_TYPE_LABELS[project.serviceType]}
                </span>
              </div>

              <dl className="grid grid-cols-1 gap-3.5 rounded-2xl border border-slate-200/80 bg-white/80 p-4 sm:grid-cols-2">
                <InfoItem label="Nama Klien">
                  <span className="flex items-center gap-1.5">
                    <Building2 className="size-3.5 text-brand-cyan" />
                    {project.client.companyName}
                  </span>
                </InfoItem>
                <InfoItem label="PIC Klien">
                  <span className="flex items-center gap-1.5">
                    <Phone className="size-3.5 text-brand-cyan" />
                    {project.client.contactPerson} ({project.client.phone})
                  </span>
                </InfoItem>
                <div className="sm:col-span-2">
                  <InfoItem label="Ringkasan Unit MEP/HVAC">
                    <span className="flex items-start gap-1.5 text-sky-900">
                      <Wrench className="mt-0.5 size-3.5 shrink-0 text-brand-cyan" />
                      {project.unitSummary ?? 'Belum diisi pada SPK'}
                    </span>
                  </InfoItem>
                </div>
                <div className="sm:col-span-2">
                  <InfoItem label="Lokasi Pekerjaan">
                    <span className="flex items-start gap-1.5">
                      <MapPin className="mt-0.5 size-3.5 shrink-0 text-brand-cyan" />
                      {location}
                    </span>
                  </InfoItem>
                </div>
                <InfoItem label="Tanggal Mulai">
                  <span className="flex items-center gap-1.5 font-mono tabular-nums">
                    <CalendarDays className="size-3.5 text-ink-muted" />
                    {formatDate(project.startDate)}
                  </span>
                </InfoItem>
                <InfoItem label="Tenggat">
                  <span className="flex items-center gap-1.5 font-mono tabular-nums">
                    <CalendarDays className="size-3.5 text-ink-muted" />
                    {formatDate(project.deadline)}
                  </span>
                </InfoItem>
              </dl>
            </div>

            <div className="bento-glass flex flex-col gap-3 rounded-3xl p-5">
              <h2 className="text-base font-bold text-ink-primary">
                Ruang Lingkup Pekerjaan (SPK)
              </h2>
              <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-4">
                {scopeLines && scopeLines.length > 0 ? (
                  <ul className="flex list-disc flex-col gap-1.5 pl-5 text-xs leading-relaxed text-ink-secondary">
                    {scopeLines.map((line, index) => (
                      <li key={`${line}-${index}`}>{line}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs leading-relaxed text-ink-secondary">
                    {project.title}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-5 lg:col-span-5">
            <div className="bento-glass flex flex-col gap-3 rounded-3xl p-5">
              <h2 className="text-base font-bold text-ink-primary">
                Serapan Anggaran vs Progres Fisik
              </h2>
              <div className="rounded-2xl border border-slate-200/80 bg-white/85 p-4">
                <BudgetAbsorptionBar
                  estimatedCost={project.estimatedCost}
                  approvedExpenses={project.totalApprovedExpenses}
                  progressPercent={project.progressPercent}
                />
              </div>
            </div>

            <div className="bento-glass flex flex-col gap-3 rounded-3xl p-5">
              <h2 className="text-base font-bold text-ink-primary">
                Tim Penanggung Jawab
              </h2>
              <div className="flex flex-col gap-2.5">
                <PersonCard
                  person={project.client.assignedSales}
                  roleLabel="Sales Executive"
                  tag="Deal Owner"
                  tagClass="border-sky-200 bg-sky-50 text-sky-900"
                />
                <PersonCard
                  person={project.fieldLead}
                  roleLabel="PIC Lapangan"
                  tag={project.fieldLead ? 'Lead Teknisi' : undefined}
                  tagClass="border-emerald-200 bg-emerald-50 text-emerald-900"
                />
              </div>
            </div>

            <div className="bento-glass flex flex-col gap-3 rounded-3xl p-5">
              <div>
                <h2 className="text-base font-bold text-ink-primary">
                  Formula Profit Riil
                </h2>
                <p className="mt-0.5 text-[11px] font-medium text-ink-muted">
                  Profit Riil = Nilai Kontrak − Biaya Disetujui
                </p>
              </div>
              <div className="flex flex-col gap-2 rounded-2xl border border-sky-200/80 bg-sky-50/55 p-4 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-ink-secondary">Nilai Kontrak</span>
                  <span className="font-mono font-bold tabular-nums text-ink-primary">
                    {formatCurrency(project.contractValue)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-ink-secondary">Biaya Disetujui</span>
                  <span className="font-mono font-bold tabular-nums text-sem-danger">
                    − {formatCurrency(project.totalApprovedExpenses)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-ink-secondary">
                    Estimasi Biaya Awal
                  </span>
                  <span className="font-mono font-semibold tabular-nums text-ink-muted">
                    {formatCurrency(project.estimatedCost)}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-sky-200/80 pt-2">
                  <span className="font-bold text-ink-primary">Profit Riil</span>
                  <span
                    className={cn(
                      'font-mono text-sm font-extrabold tabular-nums',
                      project.realProfit < 0
                        ? 'text-sem-danger'
                        : 'text-sem-success',
                    )}
                  >
                    {formatCurrency(project.realProfit)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-ink-muted">
                  <span>Estimasi Profit</span>
                  <span className="font-mono font-semibold tabular-nums">
                    {formatCurrency(estimatedProfit)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </TabsContent>

      {/* Active Tab 2: Progres & Checklist MEP (2-Column Bento) */}
      <TabsContent value="mep-progress">
        <section className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <ChecklistBentoCard project={project} />
          </div>
          <div className="lg:col-span-7">
            <ProgressLogsBentoCard
              logs={project.logs}
              progressPercent={project.progressPercent}
              onOpenPhoto={onOpenLogPhoto}
            />
          </div>
        </section>
      </TabsContent>

      <TabsContent value="expenses">
        <ExpensesPanel project={project} onOpenReceipt={onOpenReceipt} />
      </TabsContent>

      <TabsContent value="invoices">
        <InvoicesPanel project={project} />
      </TabsContent>

      <TabsContent value="documents">
        <DocumentsPanel
          project={project}
          contract={contract}
          onPrintContract={onPrintContract}
          onPrintSpk={onPrintSpk}
        />
      </TabsContent>

      <TabsContent value="activity">
        <ActivityPanel project={project} />
      </TabsContent>
    </Tabs>
  )
}

export { paymentStatusOf }
