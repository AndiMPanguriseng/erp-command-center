import type {
  ClientType,
  ContractStatus,
  QuotationStatus,
  RabItemCategory,
  ServiceType,
} from '@/types/contracts'
import type { MapPinColor } from '@/types/map'
import type {
  ExpenseStatus,
  InvoiceStatus,
  ProjectStatus,
} from '@/types/projects'

const BADGE_BASE = 'border px-2.5 py-0.5 text-[11px] font-semibold'

export const SERVICE_TYPE_LABELS: Record<ServiceType, string> = {
  INSTALLATION: 'Instalasi Baru',
  PREVENTIVE_MAINTENANCE: 'Preventive Maintenance',
}

export const SERVICE_TYPE_BADGES: Record<ServiceType, string> = {
  INSTALLATION: 'border-sky-200 bg-sky-50 text-sky-800',
  PREVENTIVE_MAINTENANCE: 'border-teal-200 bg-teal-50 text-teal-800',
}

export const RAB_CATEGORY_LABELS: Record<RabItemCategory, string> = {
  JASA: 'Jasa Teknisi',
  MATERIAL: 'Material / Unit',
}

export const RAB_CATEGORY_BADGES: Record<RabItemCategory, string> = {
  JASA: 'border-sky-200 bg-sky-50 text-sky-800',
  MATERIAL: 'border-slate-200 bg-slate-100 text-slate-700',
}

export const MEP_EXPENSE_CATEGORY_LABELS: Record<string, string> = {
  SPAREPART: 'Sparepart & Komponen',
  CONSUMABLES: 'Freon & Consumables',
  EQUIPMENT_RENTAL: 'Sewa Alat Kerja',
  TRANSPORT: 'Transport & Mobilisasi',
  SUBCONTRACTOR: 'Subkon / Tenaga Bantu',
  OTHER: 'Operasional Lainnya',
}

export const MEP_EXPENSE_CATEGORY_BADGES: Record<string, string> = {
  SPAREPART: 'border-sky-200 bg-sky-50 text-sky-800',
  CONSUMABLES: 'border-teal-200 bg-teal-50 text-teal-800',
  EQUIPMENT_RENTAL: 'border-amber-200 bg-amber-50 text-amber-800',
  TRANSPORT: 'border-slate-200 bg-slate-100 text-slate-700',
  SUBCONTRACTOR: 'border-cyan-200 bg-cyan-50 text-cyan-800',
  OTHER: 'border-slate-200 bg-slate-50 text-slate-600',
}

export function getExpenseCategoryLabel(category: string): string {
  return MEP_EXPENSE_CATEGORY_LABELS[category] ?? category
}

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
  SIGNED: 'border-sky-200 bg-sky-50 text-sky-800',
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
  NEGOTIATION: 'border-sky-200 bg-sky-50 text-sky-800',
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
  ONE_TIME: 'border-slate-200 bg-slate-100 text-slate-700',
  RETAINER: 'border-teal-200 bg-teal-50 text-teal-800',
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
  PENDING_APPROVAL: 'border-amber-200 bg-amber-50 text-amber-700',
  APPROVED: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  SURVEY: 'border-cyan-200 bg-cyan-50 text-cyan-800',
  IN_PROGRESS: 'border-sky-200 bg-sky-50 text-sky-800',
  COMPLETED: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  CANCELLED: 'border-rose-200 bg-rose-50 text-rose-700',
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
  AMBER: 'Butuh Tindakan / Budget >=80%',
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
  RESUBMIT_CONTRACT: 'Mengajukan ulang kontrak',
  UPLOAD_SIGNED_CONTRACT: 'Mengunggah kontrak bertanda tangan',
  APPROVE_SPK: 'Menyetujui SPK',
  REJECT_SPK: 'Menolak SPK',
  RESUBMIT_SPK: 'Mengajukan ulang SPK',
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
