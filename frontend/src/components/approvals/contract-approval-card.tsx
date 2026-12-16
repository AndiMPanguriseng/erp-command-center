import { Building2 } from 'lucide-react'
import { formatCurrency } from '@/lib/format'
import {
  CONTRACT_STATUS_BADGES,
  CONTRACT_STATUS_LABELS,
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
        'flex w-full flex-col gap-2 rounded-xl border bg-white p-3 text-left transition-colors',
        isSelected
          ? 'border-indigo-300 bg-indigo-50/50 ring-1 ring-indigo-200'
          : 'border-slate-200 hover:border-indigo-200 hover:bg-slate-50',
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] font-semibold text-indigo-600">
          {contract.contractNumber}
        </span>
        <span
          className={cn(
            'rounded-full border px-2 py-0.5 text-[10px] font-semibold',
            CONTRACT_STATUS_BADGES[contract.status],
          )}
        >
          {CONTRACT_STATUS_LABELS[contract.status]}
        </span>
      </div>

      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="flex items-center gap-1.5 truncate text-sm font-semibold text-slate-900">
            <Building2 className="size-3.5 shrink-0 text-slate-400" />
            {contract.client.companyName}
          </span>
          <span className="truncate text-[11px] text-slate-500">
            Sales: {contract.quotation.sales.fullName}
          </span>
        </div>
        <span className="shrink-0 text-sm font-bold tabular-nums text-slate-900">
          {formatCurrency(contract.totalValue)}
        </span>
      </div>
    </button>
  )
}
