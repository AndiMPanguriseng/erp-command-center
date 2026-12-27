import {
  Building2,
  CalendarDays,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  ExternalLink,
  FileSignature,
  FileText,
  ImageIcon,
  MapPin,
  Phone,
  Printer,
  Wrench,
} from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { BudgetAbsorptionBar } from '@/components/forms/budget-absorption-bar'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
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
      <span className="text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
        {label}
      </span>
      <span className="text-sm text-slate-700">{children}</span>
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
    <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 p-2.5">
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white text-[11px] font-bold text-sky-700 ring-1 ring-slate-200">
          {person ? getInitials(person.fullName) : '?'}
        </span>
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-slate-900">
            {person?.fullName ?? 'Belum ditugaskan'}
          </p>
          <p className="text-[11px] text-slate-500">{roleLabel}</p>
        </div>
      </div>
      {tag ? (
        <span
          className={cn(
            'shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold',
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
      className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    },
    {
      status: 'PENDING',
      label: 'Menunggu',
      className: 'bg-amber-50 text-amber-700 border-amber-200',
    },
    {
      status: 'REJECTED',
      label: 'Ditolak',
      className: 'bg-rose-50 text-rose-700 border-rose-200',
    },
  ]

  return (
    <div className="flex flex-wrap items-center gap-2">
      {chips.map((chip) => (
        <span
          key={chip.status}
          className={cn(
            'rounded-lg border px-3 py-1.5 text-[11px] font-semibold tabular-nums',
            chip.className,
          )}
        >
          {chip.label}: {formatCurrency(totals[chip.status])}
        </span>
      ))}
    </div>
  )
}

function ChecklistPanel({ project }: { project: ProjectDetail }) {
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
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
              <ClipboardCheck className="size-4 text-sky-700" />
              Checklist Teknis MEP/HVAC
            </h2>
            <span
              className={cn(
                'rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                SERVICE_TYPE_BADGES[project.serviceType],
              )}
            >
              {SERVICE_TYPE_LABELS[project.serviceType]}
            </span>
          </div>
          {project.unitSummary ? (
            <p className="flex items-center gap-1.5 text-xs text-slate-600">
              <Wrench className="size-3.5 shrink-0 text-sky-700" />
              <span>{project.unitSummary}</span>
            </p>
          ) : null}
        </div>

        <div className="flex min-w-[180px] flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-500">Penyelesaian</span>
            <span className="font-bold tabular-nums text-sky-700">
              {completedCount}/{totalCount} item ({completionPct}%)
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200/80">
            <div
              className="h-full rounded-full bg-sky-700 transition-all"
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center">
          <p className="text-sm font-semibold text-slate-900">
            Belum ada item checklist teknis
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Item inspeksi unit MEP/HVAC belum ditambahkan pada SPK ini.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex flex-col gap-2 px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-2.5">
                {item.isChecked ? (
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                ) : (
                  <Circle className="mt-0.5 size-4 shrink-0 text-slate-300" />
                )}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {item.unitTag ? (
                      <span className="rounded border border-sky-200 bg-sky-50 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-sky-800">
                        {item.unitTag}
                      </span>
                    ) : null}
                    <span
                      className={cn(
                        'text-xs font-medium',
                        item.isChecked
                          ? 'text-slate-900'
                          : 'text-slate-700',
                      )}
                    >
                      {item.label}
                    </span>
                  </div>
                  {item.isChecked && (item.checkedBy || item.checkedAt) ? (
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      Dicek
                      {item.checkedBy ? ` oleh ${item.checkedBy.fullName}` : ''}
                      {item.checkedAt ? ` • ${formatDateTime(item.checkedAt)}` : ''}
                    </p>
                  ) : null}
                </div>
              </div>

              <span
                className={cn(
                  'w-fit shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold',
                  item.isChecked
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'border-slate-200 bg-slate-50 text-slate-500',
                )}
              >
                {item.isChecked ? 'Selesai' : 'Belum Dicek'}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function ProgressTimeline({
  logs,
  onOpenPhoto,
}: {
  logs: ProjectLog[]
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

  if (logs.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center">
        <p className="text-sm font-semibold text-slate-900">
          Belum ada log progres
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Staf lapangan belum mengirim pembaruan progres untuk proyek ini.
        </p>
      </div>
    )
  }

  return (
    <>
      <div className="ml-3 flex flex-col gap-4 border-l-2 border-slate-200 pl-6">
        {logs.map((log) => {
          const beforeUrl = photoSrc(log.beforePhotoUrl)
          const afterUrl = photoSrc(log.photoUrl)
          const hasAnyPhoto = Boolean(beforeUrl || afterUrl)

          return (
            <article
              key={log.id}
              className="relative rounded-xl border border-slate-200 bg-slate-50 p-3.5"
            >
              <span
                className={cn(
                  'absolute top-5 -left-[31px] size-3 rounded-full ring-4 ring-white',
                  log.progressPercent >= 100
                    ? 'bg-emerald-500'
                    : 'bg-sky-600',
                )}
              />
              <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold tabular-nums text-sky-700">
                      {log.progressPercent}% Progres
                    </span>
                    <span className="text-[11px] text-slate-500">
                      • {formatDateTime(log.createdAt)}
                    </span>
                  </div>
                  <h3 className="mt-1 text-sm font-semibold text-slate-900">
                    {log.notes.split('\n')[0]}
                  </h3>
                  {log.notes.includes('\n') ? (
                    <p className="mt-1 text-xs text-slate-500">
                      {log.notes.split('\n').slice(1).join(' ')}
                    </p>
                  ) : null}
                  <p className="mt-1 text-[11px] text-slate-500">
                    Dilaporkan oleh {log.fieldStaff.fullName}
                  </p>
                </div>

                {hasAnyPhoto ? (
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {beforeUrl ? (
                      <button
                        type="button"
                        onClick={() =>
                          setBeforePreview({
                            url: beforeUrl,
                            title: `Foto Before — Progres ${log.progressPercent}%`,
                            caption: `${log.fieldStaff.fullName} • ${formatDateTime(log.createdAt)} • ${log.notes}`,
                          })
                        }
                        className="group relative overflow-hidden rounded-lg border border-slate-200 bg-white"
                        aria-label={`Lihat foto before progres ${log.progressPercent}%`}
                      >
                        <img
                          src={beforeUrl}
                          alt={`Foto before progres ${log.progressPercent}%`}
                          className="h-24 w-32 object-cover transition-transform group-hover:scale-105"
                        />
                        <span className="absolute top-1.5 left-1.5 rounded bg-slate-950/80 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-white uppercase">
                          Before
                        </span>
                        <span className="absolute inset-0 flex items-center justify-center bg-slate-900/0 transition-colors group-hover:bg-slate-900/30">
                          <ImageIcon className="size-4 text-white opacity-0 transition-opacity group-hover:opacity-100" />
                        </span>
                      </button>
                    ) : null}

                    {afterUrl ? (
                      <button
                        type="button"
                        onClick={() => onOpenPhoto(log)}
                        className="group relative overflow-hidden rounded-lg border border-slate-200 bg-white"
                        aria-label={`Lihat foto after progres ${log.progressPercent}%`}
                      >
                        <img
                          src={afterUrl}
                          alt={`Foto after progres ${log.progressPercent}%`}
                          className="h-24 w-32 object-cover transition-transform group-hover:scale-105"
                        />
                        <span className="absolute top-1.5 left-1.5 rounded bg-sky-700/90 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-white uppercase">
                          After
                        </span>
                        <span className="absolute inset-0 flex items-center justify-center bg-slate-900/0 transition-colors group-hover:bg-slate-900/30">
                          <ImageIcon className="size-4 text-white opacity-0 transition-opacity group-hover:opacity-100" />
                        </span>
                      </button>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </article>
          )
        })}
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
            <DialogTitle className="text-base font-semibold text-slate-900">
              {beforePreview?.title}
            </DialogTitle>
            <DialogDescription className="text-xs">
              {beforePreview?.caption}
            </DialogDescription>
          </DialogHeader>
          {beforePreview ? (
            <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-950">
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
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <ExpenseChips expenses={project.expenses} />
        <span className="text-[11px] text-slate-500">
          Total biaya disetujui {formatCurrency(project.totalApprovedExpenses)}
        </span>
      </div>

      {project.expenses.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center">
          <p className="text-sm font-semibold text-slate-900">
            Belum ada klaim biaya
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Klaim biaya lapangan akan tampil di sini setelah diajukan.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead className="bg-slate-50">
              <tr>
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
                      'px-3 py-2.5 text-[11px] font-semibold tracking-wide text-slate-500 uppercase',
                      header === 'Nominal' && 'text-right',
                    )}
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {project.expenses.map((expense) => (
                <tr
                  key={expense.id}
                  className="border-t border-slate-100 text-xs"
                >
                  <td className="px-3 py-2.5 tabular-nums text-slate-500">
                    {formatDate(expense.createdAt)}
                  </td>
                  <td className="px-3 py-2.5 text-slate-700">
                    <p className="font-medium text-slate-900">
                      {expense.description}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Oleh {expense.submittedBy.fullName}
                      {expense.approvedBy
                        ? ` • Diverifikasi ${expense.approvedBy.fullName}`
                        : ''}
                    </p>
                  </td>
                  <td className="px-3 py-2.5">
                    <span
                      className={cn(
                        'inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap',
                        MEP_EXPENSE_CATEGORY_BADGES[expense.category] ??
                          'border-slate-200 bg-slate-50 text-slate-600',
                      )}
                    >
                      {getExpenseCategoryLabel(expense.category)}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-right font-semibold tabular-nums text-slate-900">
                    {formatCurrency(expense.amount)}
                  </td>
                  <td className="px-3 py-2.5">
                    {receiptSrc(expense.receiptUrl) ? (
                      <button
                        type="button"
                        onClick={() => onOpenReceipt(expense.id)}
                        aria-label="Lihat foto struk"
                        className="overflow-hidden rounded border border-slate-200"
                      >
                        <img
                          src={receiptSrc(expense.receiptUrl)}
                          alt={`Struk ${expense.description}`}
                          className="size-10 object-cover"
                        />
                      </button>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                  <td className="px-3 py-2.5">
                    <span
                      className={cn(
                        'inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-semibold whitespace-nowrap',
                        EXPENSE_STATUS_BADGES[expense.status],
                      )}
                    >
                      {EXPENSE_STATUS_LABELS[expense.status]}
                    </span>
                    {expense.rejectionReason ? (
                      <p className="mt-1 max-w-[160px] text-[10px] text-rose-600">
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
    </div>
  )
}

function InvoicesPanel({ project }: { project: ProjectDetail }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
          <p className="text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
            Total Ditagihkan
          </p>
          <p className="mt-0.5 text-sm font-bold tabular-nums text-slate-900">
            {formatCurrency(project.totalInvoiced)}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
          <p className="text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
            Total Dibayar
          </p>
          <p className="mt-0.5 text-sm font-bold tabular-nums text-emerald-600">
            {formatCurrency(project.totalPaid)}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
          <p className="text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
            Sisa Piutang
          </p>
          <p className="mt-0.5 text-sm font-bold tabular-nums text-amber-600">
            {formatCurrency(project.remainingReceivables)}
          </p>
        </div>
      </div>

      {project.invoices.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center">
          <p className="text-sm font-semibold text-slate-900">
            Belum ada invoice
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Tagihan proyek akan tampil di sini setelah dibuat oleh Finance.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead className="bg-slate-50">
              <tr>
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
                      'px-3 py-2.5 text-[11px] font-semibold tracking-wide text-slate-500 uppercase',
                      ['Nominal', 'Dibayar', 'Sisa'].includes(header) &&
                        'text-right',
                    )}
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {project.invoices.map((invoice) => {
                const paid = invoice.payments.reduce(
                  (sum, payment) => sum + payment.amountPaid,
                  0,
                )
                const remaining = Math.max(invoice.amount - paid, 0)
                return (
                  <tr
                    key={invoice.id}
                    className="border-t border-slate-100 text-xs"
                  >
                    <td className="px-3 py-2.5 font-mono font-semibold text-sky-700">
                      {invoice.invoiceNumber}
                      {invoice.termLabel ? (
                        <span className="block font-sans text-[10px] font-normal text-slate-500">
                          {invoice.termLabel}
                        </span>
                      ) : null}
                    </td>
                    <td className="px-3 py-2.5 tabular-nums text-slate-500">
                      {formatDate(invoice.dueDate)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-semibold tabular-nums text-slate-900">
                      {formatCurrency(invoice.amount)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-emerald-600">
                      {formatCurrency(paid)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-amber-600">
                      {formatCurrency(remaining)}
                    </td>
                    <td className="px-3 py-2.5">
                      <span
                        className={cn(
                          'inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-semibold whitespace-nowrap',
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
    </div>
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
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
      <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-700">
            <FileSignature className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="font-mono text-[11px] font-semibold text-sky-700">
              {contract?.contractNumber ?? project.contract?.contractNumber ?? '—'}
            </p>
            <p className="text-sm font-semibold text-slate-900">
              Kontrak Kerja Sama Resmi
            </p>
            <p className="text-[11px] text-slate-500">
              {contract?.approvedBy
                ? `Disetujui ${contract.approvedBy.fullName} • ${formatDate(contract.approvedAt)}`
                : 'Belum ada kontrak terkait'}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 flex-col gap-1.5">
          <Button
            type="button"
            size="sm"
            onClick={onPrintContract}
            disabled={!contract}
            className="gap-1.5 bg-sky-700 text-white hover:bg-sky-800"
          >
            <Printer className="size-3.5" />
            Cetak PDF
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
              className="inline-flex items-center justify-center gap-1 text-[10px] font-semibold text-sky-700 hover:underline"
            >
              Dokumen TTD <ExternalLink className="size-3" />
            </button>
          ) : null}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
            <FileText className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="font-mono text-[11px] font-semibold text-sky-700">
              {project.projectCode}
            </p>
            <p className="text-sm font-semibold text-slate-900">
              Surat Perintah Kerja (SPK)
            </p>
            <p className="text-[11px] text-slate-500">
              {PROJECT_STATUS_LABELS[project.status]} • Progres{' '}
              {project.progressPercent}%
            </p>
          </div>
        </div>
        <Button
          type="button"
          size="sm"
          onClick={onPrintSpk}
          className="shrink-0 gap-1.5 bg-sky-700 text-white hover:bg-sky-800"
        >
          <Printer className="size-3.5" />
          Cetak PDF
        </Button>
      </div>
    </div>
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

  if (events.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center">
        <p className="text-sm font-semibold text-slate-900">
          Belum ada aktivitas
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Aktivitas progres, biaya, dan pembayaran akan tampil di sini.
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      {events.map((event) => (
        <div
          key={event.id}
          className="flex flex-col gap-1.5 rounded-lg border border-slate-200 bg-slate-50 p-3 sm:flex-row sm:items-center sm:gap-3"
        >
          <span className="w-32 shrink-0 text-[11px] tabular-nums text-slate-500">
            {formatDateTime(event.at)}
          </span>
          <span className="w-40 shrink-0 truncate text-xs font-semibold text-slate-900">
            {event.actor.fullName}
          </span>
          <span
            className={cn(
              'w-fit shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold',
              ROLE_BADGE_CLASSES[event.role],
            )}
          >
            {ROLE_LABELS[event.role]}
          </span>
          <span className="min-w-0 text-xs text-slate-600">{event.text}</span>
        </div>
      ))}
    </div>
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
  const checklistItems = project.checklistItems ?? []
  const checklistCompleted =
    project.checklistSummary?.completed ??
    checklistItems.filter((item) => item.isChecked).length
  const checklistTotal =
    project.checklistSummary?.total ?? checklistItems.length

  return (
    <Card className="border border-slate-200 shadow-sm">
      <CardContent className="p-0">
        <Tabs defaultValue="summary">
          <div className="overflow-x-auto border-b border-slate-200 px-4">
            <TabsList
              variant="line"
              className="h-11 gap-4 group-data-horizontal/tabs:h-11"
            >
              <TabsTrigger value="summary">Ringkasan</TabsTrigger>
              <TabsTrigger value="checklist">
                Checklist Teknis ({checklistCompleted}/{checklistTotal})
              </TabsTrigger>
              <TabsTrigger value="progress">
                Progres &amp; Foto ({project.logs.length})
              </TabsTrigger>
              <TabsTrigger value="expenses">
                Biaya ({project.expenses.length})
              </TabsTrigger>
              <TabsTrigger value="invoices">Invoice &amp; Pembayaran</TabsTrigger>
              <TabsTrigger value="documents">Dokumen</TabsTrigger>
              <TabsTrigger value="activity">Aktivitas</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="summary" className="p-4">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="flex flex-col gap-3 lg:col-span-7">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold text-slate-900">
                      Informasi Klien &amp; Lokasi Proyek
                    </h2>
                    <span
                      className={cn(
                        'rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
                        SERVICE_TYPE_BADGES[project.serviceType],
                      )}
                    >
                      {SERVICE_TYPE_LABELS[project.serviceType]}
                    </span>
                  </div>
                  <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <InfoItem label="Nama Klien">
                      <span className="flex items-center gap-1.5 font-medium">
                        <Building2 className="size-3.5 text-slate-400" />
                        {project.client.companyName}
                      </span>
                    </InfoItem>
                    <InfoItem label="PIC Klien">
                      <span className="flex items-center gap-1.5">
                        <Phone className="size-3.5 text-slate-400" />
                        {project.client.contactPerson} ({project.client.phone})
                      </span>
                    </InfoItem>
                    <div className="sm:col-span-2">
                      <InfoItem label="Ringkasan Unit MEP/HVAC">
                        <span className="flex items-start gap-1.5 font-medium text-sky-900">
                          <Wrench className="mt-0.5 size-3.5 shrink-0 text-sky-700" />
                          {project.unitSummary ?? 'Belum diisi pada SPK'}
                        </span>
                      </InfoItem>
                    </div>
                    <div className="sm:col-span-2">
                      <InfoItem label="Lokasi Pekerjaan">
                        <span className="flex items-start gap-1.5">
                          <MapPin className="mt-0.5 size-3.5 shrink-0 text-slate-400" />
                          {location}
                        </span>
                      </InfoItem>
                    </div>
                    <InfoItem label="Tanggal Mulai">
                      <span className="flex items-center gap-1.5">
                        <CalendarDays className="size-3.5 text-slate-400" />
                        {formatDate(project.startDate)}
                      </span>
                    </InfoItem>
                    <InfoItem label="Tenggat">
                      <span className="flex items-center gap-1.5">
                        <CalendarDays className="size-3.5 text-slate-400" />
                        {formatDate(project.deadline)}
                      </span>
                    </InfoItem>
                  </dl>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                  <h2 className="mb-2 text-sm font-semibold text-slate-900">
                    Ruang Lingkup Pekerjaan (SPK)
                  </h2>
                  {scopeLines && scopeLines.length > 0 ? (
                    <ul className="flex list-disc flex-col gap-1.5 pl-5 text-xs text-slate-600">
                      {scopeLines.map((line, index) => (
                        <li key={`${line}-${index}`}>{line}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-slate-600">{project.title}</p>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-3 lg:col-span-5">
                <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                  <h2 className="mb-2.5 text-sm font-semibold text-slate-900">
                    Serapan Anggaran vs Progres Fisik
                  </h2>
                  <BudgetAbsorptionBar
                    estimatedCost={project.estimatedCost}
                    approvedExpenses={project.totalApprovedExpenses}
                    progressPercent={project.progressPercent}
                  />
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                  <h2 className="mb-3 text-sm font-semibold text-slate-900">
                    Tim Penanggung Jawab
                  </h2>
                  <div className="flex flex-col gap-2">
                    <PersonCard
                      person={project.client.assignedSales}
                      roleLabel="Sales Executive"
                      tag="Deal Owner"
                      tagClass="border-sky-200 bg-sky-50 text-sky-800"
                    />
                    <PersonCard
                      person={project.fieldLead}
                      roleLabel="PIC Lapangan"
                      tag={project.fieldLead ? 'Lead Teknisi' : undefined}
                      tagClass="border-teal-200 bg-teal-50 text-teal-800"
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-sky-200/80 bg-sky-50/40 p-3.5">
                  <h2 className="mb-2 text-sm font-semibold text-slate-900">
                    Formula Profit Riil
                  </h2>
                  <p className="mb-3 text-[11px] text-slate-500">
                    Profit Riil = Nilai Kontrak − Biaya Disetujui
                  </p>
                  <div className="flex flex-col gap-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Nilai Kontrak</span>
                      <span className="font-semibold tabular-nums text-slate-800">
                        {formatCurrency(project.contractValue)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Biaya Disetujui</span>
                      <span className="font-semibold tabular-nums text-rose-600">
                        − {formatCurrency(project.totalApprovedExpenses)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">
                        Estimasi Biaya Awal
                      </span>
                      <span className="font-semibold tabular-nums text-slate-500">
                        {formatCurrency(project.estimatedCost)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between border-t border-sky-200/70 pt-2">
                      <span className="text-xs font-semibold text-slate-700">
                        Profit Riil
                      </span>
                      <span
                        className={cn(
                          'text-sm font-bold tabular-nums',
                          project.realProfit < 0
                            ? 'text-rose-600'
                            : 'text-emerald-600',
                        )}
                      >
                        {formatCurrency(project.realProfit)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>Estimasi Profit</span>
                      <span className="tabular-nums">
                        {formatCurrency(estimatedProfit)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="checklist" className="p-4">
            <ChecklistPanel project={project} />
          </TabsContent>

          <TabsContent value="progress" className="p-4">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-slate-900">
                Linimasa Progres &amp; Dokumentasi Before/After
              </h2>
              <span className="text-xs font-semibold tabular-nums text-sky-700">
                Total Progres: {project.progressPercent}%
              </span>
            </div>
            <ProgressTimeline logs={project.logs} onOpenPhoto={onOpenLogPhoto} />
          </TabsContent>

          <TabsContent value="expenses" className="p-4">
            <ExpensesPanel project={project} onOpenReceipt={onOpenReceipt} />
          </TabsContent>

          <TabsContent value="invoices" className="p-4">
            <InvoicesPanel project={project} />
          </TabsContent>

          <TabsContent value="documents" className="p-4">
            <DocumentsPanel
              project={project}
              contract={contract}
              onPrintContract={onPrintContract}
              onPrintSpk={onPrintSpk}
            />
          </TabsContent>

          <TabsContent value="activity" className="p-4">
            <ActivityPanel project={project} />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}

export { paymentStatusOf }
