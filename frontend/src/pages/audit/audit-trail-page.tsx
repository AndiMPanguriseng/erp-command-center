import {
  History,
  Lock,
  RefreshCw,
  Search,
  ShieldCheck,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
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
import { useAuditLogs } from '@/hooks/use-owner-dashboard'
import {
  formatCurrency,
  formatDateTime,
  formatRelativeTime,
} from '@/lib/format'
import { getInitials, ROLE_BADGE_CLASSES } from '@/lib/role'
import { AUDIT_ACTION_LABELS } from '@/lib/status'
import { cn } from '@/lib/utils'
import type { AuditLogEntry } from '@/types/audit'
import { ROLE_LABELS } from '@/types/auth'

const ENTITY_LABELS: Record<string, string> = {
  Contract: 'Kontrak',
  Project: 'SPK / Proyek',
  Expense: 'Biaya',
  Invoice: 'Invoice',
  Payment: 'Pembayaran',
}

const ENTITY_FILTER_PILLS = [
  { key: 'ALL', label: 'Semua' },
  { key: 'Contract', label: 'Kontrak' },
  { key: 'Project', label: 'SPK' },
  { key: 'Expense', label: 'Biaya' },
  { key: 'Invoice', label: 'Pembayaran' },
] as const

const STATUS_LABELS: Record<string, string> = {
  APPROVED: 'Disetujui',
  REJECTED: 'Ditolak',
  PAID: 'Lunas',
  PARTIAL: 'Dibayar Sebagian',
  UNPAID: 'Belum Lunas',
  OVERDUE: 'Jatuh Tempo',
  PENDING_APPROVAL: 'Menunggu',
}

function readRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object') {
    return null
  }
  return value as Record<string, unknown>
}

function readString(record: Record<string, unknown> | null, key: string) {
  const value = record?.[key]
  return typeof value === 'string' && value.length > 0 ? value : null
}

function readNumber(record: Record<string, unknown> | null, key: string) {
  const value = record?.[key]
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

function getActionLabel(action: string): string {
  return AUDIT_ACTION_LABELS[action] ?? action.replaceAll('_', ' ')
}

function getActionBadgeClass(action: string): string {
  if (action.startsWith('APPROVE')) {
    return 'border-emerald-200 bg-emerald-100/90 text-emerald-900'
  }
  if (action.startsWith('REJECT')) {
    return 'border-rose-200 bg-rose-100/90 text-rose-900'
  }
  if (action.startsWith('RECORD') || action.startsWith('UPLOAD')) {
    return 'border-sky-200 bg-sky-100/90 text-sky-900'
  }
  return 'border-slate-200 bg-slate-100/90 text-ink-secondary'
}

function getDocumentCode(record: Record<string, unknown> | null): string | null {
  return (
    readString(record, 'contractNumber') ??
    readString(record, 'projectCode') ??
    readString(record, 'invoiceNumber') ??
    readString(record, 'quotationCode')
  )
}

function describeLog(log: AuditLogEntry): string {
  const record = readRecord(log.newValue)
  const code = getDocumentCode(record)
  const statusKey = readString(record, 'status')
  const statusLabel = statusKey
    ? (STATUS_LABELS[statusKey] ?? statusKey)
    : null

  switch (log.action) {
    case 'APPROVE_CONTRACT':
      return code
        ? `Kontrak ${code} disetujui${statusLabel ? ` dengan status ${statusLabel}` : ''}.`
        : 'Kontrak disetujui.'
    case 'REJECT_CONTRACT':
      return readString(record, 'rejectionReason')
        ? `Kontrak ditolak. Alasan: ${readString(record, 'rejectionReason')}`
        : 'Kontrak ditolak.'
    case 'UPLOAD_SIGNED_CONTRACT':
      return code
        ? `Dokumen bertanda tangan untuk kontrak ${code} diunggah${statusLabel ? ` dan status menjadi ${statusLabel}` : ''}.`
        : 'Dokumen kontrak bertanda tangan diunggah.'
    case 'APPROVE_SPK':
      return code
        ? `SPK ${code} disetujui${statusLabel ? ` (${statusLabel})` : ''} dan PIC lapangan ditugaskan.`
        : 'SPK disetujui dan PIC lapangan ditugaskan.'
    case 'APPROVE_EXPENSE': {
      const amount = readNumber(record, 'amount')
      return amount !== null
        ? `Klaim biaya disetujui sebesar ${formatCurrency(amount)}.`
        : 'Klaim biaya disetujui.'
    }
    case 'REJECT_EXPENSE': {
      const reason = readString(record, 'rejectionReason')
      return reason
        ? `Klaim biaya ditolak. Alasan: ${reason}`
        : 'Klaim biaya ditolak.'
    }
    case 'RECORD_PAYMENT': {
      const amountPaid = readNumber(record, 'amountPaid')
      const totalPaid = readNumber(record, 'totalPaid')
      const parts: string[] = []
      if (amountPaid !== null) {
        parts.push(
          `Pembayaran ${formatCurrency(amountPaid)} dicatat${code ? ` untuk invoice ${code}` : ''}.`,
        )
      } else if (code) {
        parts.push(`Pembayaran untuk invoice ${code} dicatat.`)
      }
      if (totalPaid !== null) {
        parts.push(`Total terbayar ${formatCurrency(totalPaid)}.`)
      }
      if (statusLabel) {
        parts.push(`Status invoice: ${statusLabel}.`)
      }
      return parts.join(' ') || 'Pembayaran invoice dicatat.'
    }
    default: {
      const label = getActionLabel(log.action)
      const detail = code ? `${label} ${code}.` : `${label}.`
      return statusLabel ? `${detail} Status: ${statusLabel}.` : detail
    }
  }
}

export function AuditTrailPage() {
  const { data: logs = [], isPending, isFetching, isError, refetch } =
    useAuditLogs()
  const [search, setSearch] = useState('')
  const [entityFilter, setEntityFilter] = useState<string>('ALL')
  const [actionFilter, setActionFilter] = useState('ALL')
  const [userFilter, setUserFilter] = useState('ALL')

  const sortedLogs = useMemo(
    () =>
      [...logs].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      ),
    [logs],
  )

  const actionOptions = useMemo(() => {
    const unique = new Set(sortedLogs.map((log) => log.action))
    return Array.from(unique).sort()
  }, [sortedLogs])

  const userOptions = useMemo(() => {
    const map = new Map<string, string>()
    for (const log of sortedLogs) {
      map.set(
        log.user.id,
        `${log.user.fullName} (${ROLE_LABELS[log.user.role]})`,
      )
    }
    return Array.from(map.entries())
      .map(([id, label]) => ({ id, label }))
      .sort((a, b) => a.label.localeCompare(b.label))
  }, [sortedLogs])

  const keyword = search.trim().toLowerCase()

  const filteredLogs = sortedLogs.filter((log) => {
    if (entityFilter !== 'ALL') {
      if (entityFilter === 'Invoice') {
        if (log.entityName !== 'Invoice' && log.entityName !== 'Payment') {
          return false
        }
      } else if (log.entityName !== entityFilter) {
        return false
      }
    }
    if (actionFilter !== 'ALL' && log.action !== actionFilter) {
      return false
    }
    if (userFilter !== 'ALL' && log.user.id !== userFilter) {
      return false
    }
    if (!keyword) {
      return true
    }
    const record = readRecord(log.newValue)
    const haystack = [
      log.user.fullName,
      log.user.email,
      log.action,
      getActionLabel(log.action),
      log.entityName,
      ENTITY_LABELS[log.entityName] ?? '',
      log.entityId,
      getDocumentCode(record) ?? '',
      describeLog(log),
    ]
      .join(' ')
      .toLowerCase()
    return haystack.includes(keyword)
  })

  const hasFilter =
    keyword.length > 0 ||
    entityFilter !== 'ALL' ||
    actionFilter !== 'ALL' ||
    userFilter !== 'ALL'

  const resetFilters = () => {
    setSearch('')
    setEntityFilter('ALL')
    setActionFilter('ALL')
    setUserFilter('ALL')
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Top Sub-bar: Immutable Log badge + Quick Module Filter Pills + Refresh */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-100/90 px-3 py-1 text-xs font-bold text-sky-900">
            <Lock className="size-3" />
            Immutable Log
          </span>
          <p className="text-xs font-medium text-ink-secondary">
            Jejak aktivitas krusial lintas modul beserta aktor, kode dokumen,
            dan perubahannya.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => refetch()}
          disabled={isFetching}
          className="bento-glass h-9 gap-2 rounded-full px-4 text-xs font-bold"
        >
          <RefreshCw className={cn('size-3.5', isFetching && 'animate-spin')} />
          Segarkan
        </Button>
      </div>

      {isError ? (
        <Card className="border-rose-200 bg-rose-50/80">
          <CardHeader>
            <CardTitle className="text-sem-danger">
              Gagal memuat audit trail
            </CardTitle>
            <CardDescription className="text-rose-700">
              Terjadi kendala saat menghubungi server. Periksa koneksi lalu coba
              lagi.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              type="button"
              variant="outline"
              onClick={() => refetch()}
              className="gap-2 border-rose-300 bg-white text-rose-800 hover:bg-rose-100"
            >
              <RefreshCw className="size-4" />
              Coba lagi
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {/* Bento Glass Filter Bar */}
      <section
        aria-label="Filter Audit Trail"
        className="bento-glass flex flex-col gap-3 rounded-3xl p-4"
      >
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari aksi, aktor, atau kode dokumen (CTR-, SPK-, INV-)..."
              aria-label="Cari audit trail"
              className="h-10 w-full rounded-full border border-slate-200/80 bg-white/85 pr-4 pl-10 text-xs font-medium text-ink-primary placeholder:text-ink-muted focus:border-brand-cyan focus:ring-2 focus:ring-sky-400/30 focus:outline-none"
            />
          </div>

          <div
            role="group"
            aria-label="Filter modul"
            className="flex flex-wrap items-center gap-1.5"
          >
            {ENTITY_FILTER_PILLS.map((pill) => {
              const active = entityFilter === pill.key
              return (
                <button
                  key={pill.key}
                  type="button"
                  onClick={() => setEntityFilter(pill.key)}
                  className={cn(
                    'h-9 cursor-pointer rounded-full px-3.5 text-xs transition-all',
                    active
                      ? 'brand-grad font-bold text-white shadow-cta'
                      : 'border border-slate-200/80 bg-white/85 font-semibold text-ink-secondary hover:border-brand-cyan/40 hover:text-brand-cyan',
                  )}
                >
                  {pill.label}
                </button>
              )
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 border-t border-slate-200/60 pt-3">
          <select
            value={actionFilter}
            onChange={(event) => setActionFilter(event.target.value)}
            aria-label="Filter aksi"
            className="h-9 cursor-pointer rounded-full border border-slate-200/80 bg-white/85 px-3.5 text-xs font-semibold text-ink-primary focus:border-brand-cyan focus:ring-2 focus:ring-sky-400/30 focus:outline-none"
          >
            <option value="ALL">Aksi: Semua</option>
            {actionOptions.map((action) => (
              <option key={action} value={action}>
                {getActionLabel(action)}
              </option>
            ))}
          </select>

          <select
            value={userFilter}
            onChange={(event) => setUserFilter(event.target.value)}
            aria-label="Filter pelaku"
            className="h-9 cursor-pointer rounded-full border border-slate-200/80 bg-white/85 px-3.5 text-xs font-semibold text-ink-primary focus:border-brand-cyan focus:ring-2 focus:ring-sky-400/30 focus:outline-none"
          >
            <option value="ALL">Pelaku: Semua</option>
            {userOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>

          {hasFilter ? (
            <button
              type="button"
              onClick={resetFilters}
              className="ml-auto text-xs font-bold text-brand-cyan hover:underline"
            >
              Reset filter
            </button>
          ) : null}
        </div>
      </section>

      {/* Bento Glass Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <div className="flex flex-col gap-0.5">
            <CardTitle className="flex items-center gap-2">
              <History className="size-4 text-brand-cyan" />
              Riwayat Audit Aktivitas
            </CardTitle>
            <CardDescription className="text-ink-muted">
              50 aktivitas terakhir yang tercatat sistem
              {logs.length > 0
                ? ` • menampilkan ${filteredLogs.length} dari ${logs.length} aktivitas`
                : ''}
              .
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isPending ? (
            <div className="flex flex-col gap-2 p-5">
              {[0, 1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="h-12 w-full animate-pulse rounded-2xl bg-slate-200/70"
                />
              ))}
            </div>
          ) : sortedLogs.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-12 text-center">
              <span className="flex size-12 items-center justify-center rounded-2xl border border-sky-200 bg-sky-100/90 text-brand-cyan">
                <ShieldCheck className="size-5" />
              </span>
              <p className="text-sm font-bold text-ink-primary">
                Belum ada aktivitas tercatat
              </p>
              <p className="max-w-xs text-xs text-ink-muted">
                Audit trail akan terisi setelah ada approval atau pencatatan
                pembayaran.
              </p>
            </div>
          ) : filteredLogs.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-12 text-center">
              <span className="flex size-12 items-center justify-center rounded-2xl border border-amber-200 bg-amber-100/90 text-amber-800">
                <Search className="size-5" />
              </span>
              <p className="text-sm font-bold text-ink-primary">
                Tidak ada aktivitas sesuai filter
              </p>
              <p className="max-w-xs text-xs text-ink-muted">
                Coba ubah kata kunci, modul, filter aksi, atau filter pelaku.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={resetFilters}
                className="mt-1 rounded-full"
              >
                Reset filter
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto px-5 pb-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Timestamp</TableHead>
                    <TableHead>Aktor &amp; Role</TableHead>
                    <TableHead>Aksi</TableHead>
                    <TableHead>Entitas &amp; Kode</TableHead>
                    <TableHead>Perubahan / Catatan</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredLogs.map((log) => {
                    const oldRecord = readRecord(log.oldValue)
                    const newRecord = readRecord(log.newValue)
                    const code =
                      getDocumentCode(newRecord) ?? log.entityId.slice(0, 8)
                    const oldStatus = readString(oldRecord, 'status')
                    const newStatus = readString(newRecord, 'status')
                    const isReject = log.action.startsWith('REJECT')

                    return (
                      <TableRow key={log.id}>
                        <TableCell className="whitespace-nowrap">
                          <p className="font-mono text-xs font-semibold text-ink-secondary tabular-nums">
                            {formatDateTime(log.createdAt)}
                          </p>
                          <p className="font-mono text-[10px] text-ink-muted tabular-nums">
                            {formatRelativeTime(log.createdAt)}
                          </p>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2.5">
                            <Avatar size="sm" className="border border-white shadow-xs">
                              <AvatarFallback className="brand-grad text-[10px] font-bold text-white">
                                {getInitials(log.user.fullName)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-xs font-bold text-ink-primary">
                                {log.user.fullName}
                              </span>
                              <span
                                className={cn(
                                  'inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase',
                                  ROLE_BADGE_CLASSES[log.user.role],
                                )}
                              >
                                {ROLE_LABELS[log.user.role]}
                              </span>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col items-start gap-0.5">
                            <span
                              className={cn(
                                'inline-flex rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold whitespace-nowrap',
                                getActionBadgeClass(log.action),
                              )}
                            >
                              {log.action}
                            </span>
                            <span className="text-[11px] font-medium text-ink-muted">
                              {getActionLabel(log.action)}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <p className="font-mono text-xs font-bold text-brand-cyan">
                            {code}
                          </p>
                          <p className="text-[11px] font-medium text-ink-muted">
                            {ENTITY_LABELS[log.entityName] ?? log.entityName}
                          </p>
                        </TableCell>
                        <TableCell className="min-w-[260px] whitespace-normal">
                          <div className="flex flex-col items-start gap-1">
                            {oldStatus && newStatus && oldStatus !== newStatus ? (
                              <span className="inline-flex rounded-full border border-slate-200/80 bg-slate-100/90 px-2.5 py-0.5 font-mono text-[10px] font-bold text-ink-primary">
                                {oldStatus} → {newStatus}
                              </span>
                            ) : null}
                            <p
                              className={cn(
                                'text-xs leading-relaxed',
                                isReject
                                  ? 'font-semibold text-rose-800'
                                  : 'text-ink-secondary',
                              )}
                            >
                              {describeLog(log)}
                            </p>
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
