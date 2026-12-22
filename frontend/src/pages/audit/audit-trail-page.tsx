import {
  History,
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
}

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
    return 'border-emerald-200 bg-emerald-50 text-emerald-700'
  }
  if (action.startsWith('REJECT')) {
    return 'border-rose-200 bg-rose-50 text-rose-700'
  }
  if (action.startsWith('RECORD')) {
    return 'border-indigo-200 bg-indigo-50 text-indigo-700'
  }
  return 'border-slate-200 bg-slate-50 text-slate-600'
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
    keyword.length > 0 || actionFilter !== 'ALL' || userFilter !== 'ALL'

  const resetFilters = () => {
    setSearch('')
    setActionFilter('ALL')
    setUserFilter('ALL')
  }

  return (
    <div className="flex flex-col gap-4">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Log Aktivitas &amp; Audit Sistem
          </h1>
          <p className="text-sm text-slate-500">
            Jejak aktivitas krusial lintas modul beserta pelaku, objek, dan
            waktunya.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => refetch()}
            disabled={isFetching}
            className="gap-2 border-slate-200 bg-white"
          >
            <RefreshCw className={cn('size-4', isFetching && 'animate-spin')} />
            Segarkan
          </Button>
        </div>
      </header>

      {isError ? (
        <Card className="border border-rose-200 bg-rose-50/60 shadow-none">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-rose-700">
              Gagal memuat audit trail
            </CardTitle>
            <CardDescription className="text-xs text-rose-600">
              Terjadi kendala saat menghubungi server. Periksa koneksi lalu coba
              lagi.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              type="button"
              variant="outline"
              onClick={() => refetch()}
              className="gap-2 border-rose-300 bg-white text-rose-700 hover:bg-rose-100"
            >
              <RefreshCw className="size-4" />
              Coba lagi
            </Button>
          </CardContent>
        </Card>
      ) : null}

      <Card className="border border-slate-200 shadow-sm">
        <CardContent className="flex flex-col gap-3 py-1 md:flex-row md:flex-wrap md:items-center">
          <div className="relative flex-1 md:min-w-[220px]">
            <Search className="absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari objek, pelaku, atau detail aktivitas..."
              aria-label="Cari audit trail"
              className="h-9 w-full rounded-md border border-slate-200 bg-white pr-3 pl-8 text-xs text-slate-700 placeholder:text-slate-400 focus:border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
          <select
            value={actionFilter}
            onChange={(event) => setActionFilter(event.target.value)}
            aria-label="Filter aksi"
            className="h-9 rounded-md border border-slate-200 bg-white px-3 text-xs text-slate-700 focus:border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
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
            className="h-9 rounded-md border border-slate-200 bg-white px-3 text-xs text-slate-700 focus:border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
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
              className="text-xs font-semibold text-indigo-600 hover:underline"
            >
              Reset filter
            </button>
          ) : null}
        </CardContent>
      </Card>

      <Card className="border border-slate-200 shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <div className="flex flex-col gap-0.5">
            <CardTitle className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <History className="size-4 text-indigo-600" />
              Riwayat Audit
            </CardTitle>
            <CardDescription className="text-xs">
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
            <div className="flex flex-col gap-2 p-4">
              {[0, 1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="h-12 w-full animate-pulse rounded-lg bg-slate-100"
                />
              ))}
            </div>
          ) : sortedLogs.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-12 text-center">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-500">
                <ShieldCheck className="size-5" />
              </span>
              <p className="text-sm font-semibold text-slate-900">
                Belum ada aktivitas tercatat
              </p>
              <p className="max-w-xs text-xs text-slate-500">
                Audit trail akan terisi setelah ada approval atau pencatatan
                pembayaran.
              </p>
            </div>
          ) : filteredLogs.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-12 text-center">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-500">
                <Search className="size-5" />
              </span>
              <p className="text-sm font-semibold text-slate-900">
                Tidak ada aktivitas sesuai filter
              </p>
              <p className="max-w-xs text-xs text-slate-500">
                Coba ubah kata kunci, filter aksi, atau filter pelaku.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={resetFilters}
                className="mt-1 border-slate-200"
              >
                Reset filter
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Waktu</TableHead>
                    <TableHead>Pelaku</TableHead>
                    <TableHead>Aksi</TableHead>
                    <TableHead>Objek</TableHead>
                    <TableHead>Detail</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredLogs.map((log) => {
                    const record = readRecord(log.newValue)
                    const code =
                      getDocumentCode(record) ?? log.entityId.slice(0, 8)

                    return (
                      <TableRow key={log.id}>
                        <TableCell className="whitespace-nowrap">
                          <p className="text-xs font-medium tabular-nums text-slate-700">
                            {formatDateTime(log.createdAt)}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {formatRelativeTime(log.createdAt)}
                          </p>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2.5">
                            <Avatar size="sm" className="bg-indigo-100">
                              <AvatarFallback className="bg-indigo-100 text-[10px] font-semibold text-indigo-700">
                                {getInitials(log.user.fullName)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex flex-col gap-0.5">
                              <span className="text-sm font-medium text-slate-900">
                                {log.user.fullName}
                              </span>
                              <span
                                className={cn(
                                  'inline-flex w-fit rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                                  ROLE_BADGE_CLASSES[log.user.role],
                                )}
                              >
                                {ROLE_LABELS[log.user.role]}
                              </span>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span
                            className={cn(
                              'inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap',
                              getActionBadgeClass(log.action),
                            )}
                          >
                            {getActionLabel(log.action)}
                          </span>
                        </TableCell>
                        <TableCell>
                          <p className="font-mono text-xs font-semibold text-indigo-600">
                            {code}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {ENTITY_LABELS[log.entityName] ?? log.entityName}
                          </p>
                        </TableCell>
                        <TableCell className="min-w-[240px] text-xs leading-relaxed text-slate-600">
                          {describeLog(log)}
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
