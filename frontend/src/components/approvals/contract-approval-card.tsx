import { Building2 } from 'lucide-react'
import { formatCurrency, formatRelativeTime } from '@/lib/format'
import {
  CONTRACT_STATUS_BADGES,
  CONTRACT_STATUS_LABELS,
  SERVICE_TYPE_BADGES,
  SERVICE_TYPE_LABELS,
} from '@/lib/status'
import { cn } from '@/lib/utils'
import type { Contract } from '@/types/contracts'

export function ContractApprovalCard({
  contract,
  isSelected,
  onSelect,
}: {
  contract: Contract
  isSelected: boolean
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        'bento-glass flex w-full flex-col gap-3 rounded-3xl p-5 text-left transition-all',
        isSelected
          ? 'border-l-4 border-l-brand-cyan bg-white/92 ring-1 ring-sky-200/80'
          : 'hover:bg-white/88',
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={cn(
              'font-mono text-xs font-bold',
              isSelected ? 'text-brand-cyan' : 'text-ink-secondary',
            )}
          >
            {contract.contractNumber}
          </span>
          {contract.quotation.serviceType ? (
            <span
              className={cn(
                'rounded-full border px-2 py-0.5 text-[10px] font-bold',
                SERVICE_TYPE_BADGES[contract.quotation.serviceType],
              )}
            >
              {SERVICE_TYPE_LABELS[contract.quotation.serviceType]}
            </span>
          ) : null}
        </div>
        <span
          className={cn(
            'rounded-full border px-2.5 py-0.5 text-[11px] font-bold',
            CONTRACT_STATUS_BADGES[contract.status],
          )}
        >
          {contract.status === 'PENDING_APPROVAL'
            ? 'Menunggu Approval'
            : CONTRACT_STATUS_LABELS[contract.status]}
        </span>
      </div>

      <div className="min-w-0">
        <h2 className="flex items-center gap-1.5 truncate text-base font-extrabold text-ink-primary">
          <Building2 className="size-4 shrink-0 text-brand-cyan/80" />
          <span className="truncate">{contract.client.companyName}</span>
        </h2>
        <p className="mt-0.5 line-clamp-1 text-xs text-ink-secondary">
          {contract.quotation.title || contract.quotation.scopeOfWork}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-2.5">
        <span className="font-mono text-base font-extrabold tabular-nums text-ink-primary">
          {formatCurrency(contract.totalValue)}
        </span>
        <span className="text-[11px] font-medium text-ink-muted">
          {contract.quotation.sales.fullName} •{' '}
          {formatRelativeTime(contract.createdAt)}
        </span>
      </div>
    </button>
  )
}
