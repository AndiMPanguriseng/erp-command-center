import type {
  ClientType,
  ContractStatus,
  QuotationStatus,
} from '@/types/contracts'
import type { MapPinColor } from '@/types/map'
import type {
  ExpenseStatus,
  InvoiceStatus,
  ProjectStatus,
} from '@/types/projects'

const BADGE_BASE =
  'border px-2.5 py-0.5 text-[11px] font-semibold'

export const CONTRACT_STATUS_LABELS: Record<ContractStatus, string> = {
  DRAFT: 'Draft',
  PENDING_APPROVAL: 'Menunggu',
  APPROVED: 'Disetujui',
  SIGNED: 'Ditandatangani',
  REJECTED: 'Ditolak',
}

export const CONTRACT_STATUS_BADGES: Record<ContractStatus, string> = {
  DRAFT: 'border-slate-200 bg-slate-50 text-slate-600',
  PENDING_APPROVAL: 'border-amber-200 bg-amber-50 text-amber-700',
  APPROVED: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  SIGNED: 'border-indigo-200 bg-indigo-50 text-indigo-700',
  REJECTED: 'border-rose-200 bg-rose-50 text-rose-700',
}

export const QUOTATION_STATUS_LABELS: Record<QuotationStatus, string> = {
  DRAFT: 'Draft',
  SENT: 'Terkirim',
  NEGOTIATION: 'Negosiasi',
  WON: 'Deal Won',
  LOST: 'Ditolak',
}

export const QUOTATION_STATUS_BADGES: Record<QuotationStatus, string> = {
  DRAFT: 'border-slate-200 bg-slate-50 text-slate-600',
  SENT: 'border-amber-200 bg-amber-50 text-amber-700',
  NEGOTIATION: 'border-indigo-200 bg-indigo-50 text-indigo-700',
  WON: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  LOST: 'border-rose-200 bg-rose-50 text-rose-700',
}

export const CLIENT_TYPE_LABELS: Record<ClientType, string> = {
  NEW_LEAD: 'Lead Baru',
  ONE_TIME: 'One-Time',
  RETAINER: 'Retainer',
}

export const CLIENT_TYPE_BADGES: Record<ClientType, string> = {
  NEW_LEAD: 'border-sky-200 bg-sky-50 text-sky-700',
  ONE_TIME: 'border-slate-200 bg-slate-50 text-slate-600',
  RETAINER: 'border-indigo-200 bg-indigo-50 text-indigo-700',
}

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  PENDING_APPROVAL: 'Butuh PIC',
  APPROVED: 'Disetujui',
  SURVEY: 'Survey',
  IN_PROGRESS: 'Berjalan',
  COMPLETED: 'Selesai',
  CANCELLED: 'Dibatalkan',
}

export const PROJECT_STATUS_BADGES: Record<ProjectStatus, string> = {
  PENDING_APPROVAL: 'border-indigo-200 bg-indigo-50 text-indigo-700',
  APPROVED: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  SURVEY: 'border-sky-200 bg-sky-50 text-sky-700',
  IN_PROGRESS: 'border-indigo-200 bg-indigo-50 text-indigo-700',
  COMPLETED: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  CANCELLED: 'border-slate-200 bg-slate-50 text-slate-600',
}

export const EXPENSE_STATUS_LABELS: Record<ExpenseStatus, string> = {
  PENDING: 'Menunggu',
  APPROVED: 'Disetujui',
  REJECTED: 'Ditolak',
}

export const EXPENSE_STATUS_BADGES: Record<ExpenseStatus, string> = {
  PENDING: 'border-amber-200 bg-amber-50 text-amber-700',
  APPROVED: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  REJECTED: 'border-rose-200 bg-rose-50 text-rose-700',
}

export const INVOICE_STATUS_LABELS: Record<InvoiceStatus, string> = {
  UNPAID: 'Belum Lunas',
  PARTIAL: 'Dibayar Sebagian',
  PAID: 'Lunas',
  OVERDUE: 'Jatuh Tempo',
}

export const INVOICE_STATUS_BADGES: Record<InvoiceStatus, string> = {
  UNPAID: 'border-rose-200 bg-rose-50 text-rose-700',
  PARTIAL: 'border-amber-200 bg-amber-50 text-amber-700',
  PAID: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  OVERDUE: 'border-rose-200 bg-rose-50 text-rose-700',
}

export const PIN_COLOR_LABELS: Record<MapPinColor, string> = {
  GREEN: 'On Track & Aman',
  AMBER: 'Menunggu Biaya / Tagihan',
  RED: 'Overdue / Over Budget',
}

export const PIN_COLOR_BADGES: Record<MapPinColor, string> = {
  GREEN: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  AMBER: 'border-amber-200 bg-amber-50 text-amber-700',
  RED: 'border-rose-200 bg-rose-50 text-rose-700',
}

export const PIN_COLOR_DOTS: Record<MapPinColor, string> = {
  GREEN: 'bg-emerald-500',
  AMBER: 'bg-amber-500',
  RED: 'bg-rose-600',
}

export const AUDIT_ACTION_LABELS: Record<string, string> = {
  APPROVE_CONTRACT: 'Menyetujui kontrak',
  REJECT_CONTRACT: 'Menolak kontrak',
  UPLOAD_SIGNED_CONTRACT: 'Mengunggah kontrak bertanda tangan',
  APPROVE_SPK: 'Menyetujui SPK',
  APPROVE_EXPENSE: 'Menyetujui biaya',
  REJECT_EXPENSE: 'Menolak biaya',
  RECORD_PAYMENT: 'Mencatat pembayaran',
  CREATE_CONTRACT: 'Membuat kontrak',
  CREATE_PROJECT: 'Mengajukan SPK',
  CREATE_INVOICE: 'Membuat invoice',
  UPDATE_QUOTATION_STATUS: 'Mengubah status quotation',
}

export function badgeClass(base: string, extra?: string): string {
  return extra ? `${BADGE_BASE} ${base} ${extra}` : `${BADGE_BASE} ${base}`
}
