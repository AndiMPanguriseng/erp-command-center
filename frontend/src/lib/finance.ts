import { formatCurrency, formatDate } from '@/lib/format'
import type { ExpenseStatus } from '@/types/projects'
import type { ExpenseSummary } from '@/types/expenses'
import type { InvoiceRecord } from '@/types/finance'
import type { InvoiceStatus } from '@/types/projects'

function startOfDay(value: Date | string): number {
  const date = value instanceof Date ? value : new Date(value)
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()
}

export function getDaysOverdue(dueDate: string, now = new Date()): number {
  const due = new Date(dueDate)
  if (Number.isNaN(due.getTime())) {
    return 0
  }
  const diff = startOfDay(now) - startOfDay(due)
  return diff > 0 ? Math.floor(diff / 86_400_000) : 0
}

export function getDaysUntilDue(dueDate: string, now = new Date()): number {
  const due = new Date(dueDate)
  if (Number.isNaN(due.getTime())) {
    return 0
  }
  return Math.round((startOfDay(due) - startOfDay(now)) / 86_400_000)
}

export function isInvoiceOverdue(
  invoice: Pick<InvoiceRecord, 'status' | 'dueDate' | 'remaining'>,
  now = new Date(),
): boolean {
  if (invoice.status === 'PAID' || invoice.remaining <= 0) {
    return false
  }
  const due = new Date(invoice.dueDate)
  if (Number.isNaN(due.getTime())) {
    return false
  }
  return startOfDay(due) < startOfDay(now)
}

export function isInvoiceDueWithinWeek(
  invoice: Pick<InvoiceRecord, 'status' | 'dueDate' | 'remaining'>,
  now = new Date(),
): boolean {
  if (invoice.status === 'PAID' || invoice.remaining <= 0) {
    return false
  }
  const days = getDaysUntilDue(invoice.dueDate, now)
  return days >= 0 && days <= 7
}

export function buildInvoiceBillingMessage(
  invoice: InvoiceRecord,
  now = new Date(),
): string {
  const { client } = invoice.project
  const recipient = client.contactPerson
    ? `Bapak/Ibu ${client.contactPerson} (${client.companyName})`
    : client.companyName
  const dueDateLabel = formatDate(invoice.dueDate)
  const daysOverdue = getDaysOverdue(invoice.dueDate, now)
  const daysUntil = getDaysUntilDue(invoice.dueDate, now)

  let intro: string
  if (invoice.remaining <= 0 || invoice.status === 'PAID') {
    intro = `Terima kasih, pembayaran untuk tagihan berikut telah kami terima lunas.`
  } else if (daysOverdue > 0) {
    intro = `Dengan hormat, kami mengingatkan bahwa tagihan di bawah ini telah melewati tanggal jatuh tempo (${dueDateLabel}) selama ${daysOverdue} hari. Mohon bantuannya untuk segera memproses pelunasan sisa tagihan.`
  } else if (daysUntil === 0) {
    intro = `Dengan hormat, kami mengingatkan bahwa tagihan di bawah ini jatuh tempo hari ini (${dueDateLabel}). Mohon konfirmasinya apabila pembayaran telah diproses.`
  } else {
    intro = `Dengan hormat, kami informasikan pengingat tagihan yang akan jatuh tempo dalam ${daysUntil} hari (${dueDateLabel}).`
  }

  const lines = [
    `Yth. ${recipient},`,
    '',
    intro,
    '',
    `Rincian Tagihan:`,
    `- Nomor Invoice: ${invoice.invoiceNumber}`,
    `- Proyek: ${invoice.project.projectCode} — ${invoice.project.title}`,
    `- Total Tagihan: ${formatCurrency(invoice.amount)}`,
  ]

  if (invoice.totalPaid > 0) {
    lines.push(`- Sudah Dibayar: ${formatCurrency(invoice.totalPaid)}`)
  }

  lines.push(
    `- Sisa Tagihan yang Harus Dibayar: ${formatCurrency(invoice.remaining)}`,
    `- Jatuh Tempo: ${dueDateLabel}`,
  )

  if (invoice.remaining > 0) {
    lines.push(
      '',
      `Pembayaran dapat ditransfer ke:`,
      `Bank Mandiri • No. Rekening 123-00-0987654-3 • a.n. PT KaryaOps Indonesia`,
      `Mohon cantumkan nomor ${invoice.invoiceNumber} pada berita transfer serta kirimkan bukti pembayaran kepada kami. Lampiran PDF invoice kami sertakan bersama pesan ini.`,
    )
  }

  lines.push('', `Terima kasih atas kerja samanya.`, `Tim Finance — PT KaryaOps Indonesia`)
  return lines.join('\n')
}

export function getEffectiveInvoiceStatus(
  invoice: Pick<InvoiceRecord, 'status' | 'dueDate' | 'remaining'>,
  now = new Date(),
): InvoiceStatus {
  if (invoice.status === 'PAID' || invoice.remaining <= 0) {
    return 'PAID'
  }
  if (isInvoiceOverdue(invoice, now)) {
    return 'OVERDUE'
  }
  return invoice.status
}

export type AgingBucketKey = 'CURRENT' | 'D1_30' | 'D31_60' | 'D60_PLUS'

export interface AgingBucketDefinition {
  key: AgingBucketKey
  label: string
  hint: string
  badgeClass: string
}

export const AGING_BUCKETS: AgingBucketDefinition[] = [
  {
    key: 'CURRENT',
    label: 'Belum Jatuh Tempo',
    hint: 'Dalam masa tenggat',
    badgeClass: 'border-slate-200 bg-slate-50 text-slate-600',
  },
  {
    key: 'D1_30',
    label: '0–30 Hari',
    hint: 'Terlambat 1–30 hari',
    badgeClass: 'border-amber-200 bg-amber-50 text-amber-700',
  },
  {
    key: 'D31_60',
    label: '31–60 Hari',
    hint: 'Terlambat 31–60 hari',
    badgeClass: 'border-orange-200 bg-orange-50 text-orange-700',
  },
  {
    key: 'D60_PLUS',
    label: '>60 Hari',
    hint: 'Terlambat lebih dari 60 hari',
    badgeClass: 'border-rose-200 bg-rose-50 text-rose-700',
  },
]

export function getAgingBucketKey(daysOverdue: number): AgingBucketKey {
  if (daysOverdue <= 0) {
    return 'CURRENT'
  }
  if (daysOverdue <= 30) {
    return 'D1_30'
  }
  if (daysOverdue <= 60) {
    return 'D31_60'
  }
  return 'D60_PLUS'
}

export interface AgingBucketSummary extends AgingBucketDefinition {
  total: number
  count: number
}

export function summarizeReceivables(
  invoices: InvoiceRecord[],
  now = new Date(),
): AgingBucketSummary[] {
  const totals: Record<AgingBucketKey, { total: number; count: number }> = {
    CURRENT: { total: 0, count: 0 },
    D1_30: { total: 0, count: 0 },
    D31_60: { total: 0, count: 0 },
    D60_PLUS: { total: 0, count: 0 },
  }

  for (const invoice of invoices) {
    if (invoice.status === 'PAID' || invoice.remaining <= 0) {
      continue
    }
    const daysOverdue = getDaysOverdue(invoice.dueDate, now)
    const bucket = totals[getAgingBucketKey(daysOverdue)]
    bucket.total += invoice.remaining
    bucket.count += 1
  }

  return AGING_BUCKETS.map((definition) => ({
    ...definition,
    total: totals[definition.key].total,
    count: totals[definition.key].count,
  }))
}

export function sumPayments(invoices: InvoiceRecord[]): number {
  return invoices.reduce(
    (total, invoice) =>
      total +
      invoice.payments.reduce((sum, payment) => sum + payment.amountPaid, 0),
    0,
  )
}

export function countPayments(invoices: InvoiceRecord[]): number {
  return invoices.reduce(
    (total, invoice) => total + invoice.payments.length,
    0,
  )
}

export function sumOpenReceivables(invoices: InvoiceRecord[]): number {
  return invoices.reduce(
    (total, invoice) =>
      invoice.status === 'PAID' ? total : total + Math.max(invoice.remaining, 0),
    0,
  )
}

export function sumExpensesByStatus(
  expenses: ExpenseSummary[],
  status: ExpenseStatus,
): number {
  return expenses
    .filter((expense) => expense.status === status)
    .reduce((total, expense) => total + expense.amount, 0)
}

export interface MonthlyCashFlowPoint {
  monthKey: string
  label: string
  masuk: number
  keluar: number
}

export function buildCashFlowSeries(
  invoices: InvoiceRecord[],
  expenses: ExpenseSummary[],
  monthCount = 6,
  now = new Date(),
): MonthlyCashFlowPoint[] {
  const points: MonthlyCashFlowPoint[] = []
  const index = new Map<string, MonthlyCashFlowPoint>()

  for (let offset = monthCount - 1; offset >= 0; offset -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - offset, 1)
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
    const point: MonthlyCashFlowPoint = {
      monthKey,
      label: date.toLocaleDateString('id-ID', {
        month: 'short',
        year: '2-digit',
      }),
      masuk: 0,
      keluar: 0,
    }
    points.push(point)
    index.set(monthKey, point)
  }

  const addAmount = (
    value: string,
    field: 'masuk' | 'keluar',
    amount: number,
  ) => {
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) {
      return
    }
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
    const point = index.get(monthKey)
    if (point) {
      point[field] += amount
    }
  }

  for (const invoice of invoices) {
    for (const payment of invoice.payments) {
      addAmount(payment.paymentDate, 'masuk', payment.amountPaid)
    }
  }

  for (const expense of expenses) {
    if (expense.status === 'APPROVED') {
      addAmount(expense.createdAt, 'keluar', expense.amount)
    }
  }

  return points
}
