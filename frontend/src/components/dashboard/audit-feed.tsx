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
import { Link } from 'react-router-dom'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { formatRelativeTime } from '@/lib/format'
import { ROLE_BADGE_CLASSES } from '@/lib/role'
import { AUDIT_ACTION_LABELS } from '@/lib/status'
import { cn } from '@/lib/utils'
import type { AuditLogEntry } from '@/types/audit'
import { ROLE_LABELS } from '@/types/auth'

const ACTION_STYLES: Record<
  string,
  { icon: LucideIcon; className: string }
> = {
  APPROVE_CONTRACT: {
    icon: FileSignature,
    className: 'border-emerald-200 bg-emerald-100/90 text-sem-success',
  },
  REJECT_CONTRACT: {
    icon: XCircle,
    className: 'border-rose-200 bg-rose-100/90 text-sem-danger',
  },
  UPLOAD_SIGNED_CONTRACT: {
    icon: FileSignature,
    className: 'border-sky-200 bg-sky-100/90 text-brand-cyan',
  },
  APPROVE_SPK: {
    icon: ClipboardCheck,
    className: 'border-emerald-200 bg-emerald-100/90 text-sem-success',
  },
  APPROVE_EXPENSE: {
    icon: ReceiptText,
    className: 'border-emerald-200 bg-emerald-100/90 text-sem-success',
  },
  REJECT_EXPENSE: {
    icon: XCircle,
    className: 'border-rose-200 bg-rose-100/90 text-sem-danger',
  },
  RECORD_PAYMENT: {
    icon: Banknote,
    className: 'border-sky-200 bg-sky-100/90 text-brand-cyan',
  },
}

const DEFAULT_STYLE = {
  icon: CheckCircle2,
  className: 'border-slate-200 bg-slate-100 text-ink-secondary',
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
    <Card className="flex h-full flex-col">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <History className="size-4 text-brand-cyan" />
          Aktivitas Audit Terbaru
        </CardTitle>
        <CardDescription className="text-ink-muted">
          Jejak persetujuan dan pencatatan terbaru lintas modul.
        </CardDescription>
        <CardAction>
          <Link
            to="/audit-logs"
            className="text-xs font-semibold text-brand-cyan hover:underline"
          >
            Lihat semua
          </Link>
        </CardAction>
      </CardHeader>
      <CardContent className="flex-1">
        {isLoading ? (
          <div className="flex flex-col gap-2">
            {[0, 1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-12 w-full animate-pulse rounded-2xl bg-slate-200/70"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="flex h-full min-h-[160px] items-center justify-center rounded-2xl border border-dashed border-slate-300/80 bg-white/50 text-xs font-medium text-ink-muted">
            Belum ada aktivitas tercatat.
          </div>
        ) : (
          <ul className="divide-y divide-slate-200/70">
            {items.map((log) => {
              const style = ACTION_STYLES[log.action] ?? DEFAULT_STYLE
              const Icon = style.icon
              const label =
                AUDIT_ACTION_LABELS[log.action] ?? log.action.replaceAll('_', ' ')
              const code = readDocumentCode(log.newValue)

              return (
                <li
                  key={log.id}
                  className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={cn(
                        'flex size-8 shrink-0 items-center justify-center rounded-xl border',
                        style.className,
                      )}
                    >
                      <Icon className="size-3.5" />
                    </span>
                    <p className="min-w-0 text-xs leading-snug text-ink-secondary">
                      <strong className="font-bold text-ink-primary">
                        {log.user.fullName}
                      </strong>{' '}
                      <span
                        className={cn(
                          'mr-1 inline-flex rounded-full border px-1.5 py-0.5 text-[9px] font-bold uppercase',
                          ROLE_BADGE_CLASSES[log.user.role],
                        )}
                      >
                        {ROLE_LABELS[log.user.role]}
                      </span>
                      <span>{label.toLowerCase()}</span>
                      {code ? (
                        <span className="ml-1 font-mono text-xs font-bold text-brand-cyan">
                          {code}
                        </span>
                      ) : null}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] font-medium text-ink-muted tabular-nums">
                    {formatRelativeTime(log.createdAt)}
                  </span>
                </li>
              )
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
