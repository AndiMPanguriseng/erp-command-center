import {
  Banknote,
  CheckCircle2,
  ClipboardCheck,
  FileSignature,
  History,
  ReceiptText,
  XCircle,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { formatRelativeTime } from '@/lib/format'
import { AUDIT_ACTION_LABELS } from '@/lib/status'
import { cn } from '@/lib/utils'
import type { AuditLogEntry } from '@/types/audit'

const ACTION_STYLES: Record<
  string,
  { icon: LucideIcon; className: string }
> = {
  APPROVE_CONTRACT: {
    icon: FileSignature,
    className: 'bg-emerald-50 text-emerald-600',
  },
  REJECT_CONTRACT: {
    icon: XCircle,
    className: 'bg-rose-50 text-rose-600',
  },
  UPLOAD_SIGNED_CONTRACT: {
    icon: FileSignature,
    className: 'bg-indigo-50 text-indigo-600',
  },
  APPROVE_SPK: {
    icon: ClipboardCheck,
    className: 'bg-emerald-50 text-emerald-600',
  },
  APPROVE_EXPENSE: {
    icon: ReceiptText,
    className: 'bg-emerald-50 text-emerald-600',
  },
  REJECT_EXPENSE: {
    icon: XCircle,
    className: 'bg-rose-50 text-rose-600',
  },
  RECORD_PAYMENT: {
    icon: Banknote,
    className: 'bg-indigo-50 text-indigo-600',
  },
}

const DEFAULT_STYLE = {
  icon: CheckCircle2,
  className: 'bg-slate-100 text-slate-600',
}

function readDocumentCode(value: unknown): string | null {
  if (!value || typeof value !== 'object') {
    return null
  }
  const record = value as Record<string, unknown>
  const code =
    record.contractNumber ??
    record.projectCode ??
    record.invoiceNumber ??
    record.quotationCode
  return typeof code === 'string' ? code : null
}

export function AuditFeed({
  logs,
  isLoading,
}: {
  logs: AuditLogEntry[]
  isLoading: boolean
}) {
  const items = logs.slice(0, 6)

  return (
    <Card className="border border-slate-200 shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base font-semibold text-slate-900">
          <History className="size-4 text-indigo-600" />
          Audit Trail
        </CardTitle>
        <CardDescription className="text-xs">
          Aktivitas krusial terbaru di seluruh modul.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex flex-col gap-2">
            {[0, 1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-14 w-full animate-pulse rounded-lg bg-slate-100"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-400">
            Belum ada aktivitas tercatat.
          </p>
        ) : (
          <ul className="flex flex-col gap-1">
            {items.map((log) => {
              const style = ACTION_STYLES[log.action] ?? DEFAULT_STYLE
              const Icon = style.icon
              const label =
                AUDIT_ACTION_LABELS[log.action] ?? log.action.replaceAll('_', ' ')
              const code = readDocumentCode(log.newValue)

              return (
                <li
                  key={log.id}
                  className="flex items-start gap-3 rounded-lg px-1 py-2"
                >
                  <span
                    className={cn(
                      'mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg',
                      style.className,
                    )}
                  >
                    <Icon className="size-4" />
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <p className="text-sm leading-snug text-slate-700">
                      <span className="font-semibold text-slate-900">
                        {log.user.fullName}
                      </span>{' '}
                      {label}
                      {code ? (
                        <span className="ml-1 font-mono text-xs font-semibold text-indigo-600">
                          {code}
                        </span>
                      ) : null}
                    </p>
                    <span className="text-[11px] text-slate-400">
                      {formatRelativeTime(log.createdAt)}
                    </span>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
