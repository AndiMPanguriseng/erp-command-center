import { Check, CircleAlert, Minus } from 'lucide-react'
import { PROJECT_STATUS_LABELS, QUOTATION_STATUS_LABELS } from '@/lib/status'
import { cn } from '@/lib/utils'
import type { ContractStatus, QuotationStatus } from '@/types/contracts'
import type { ProjectStatus } from '@/types/projects'

export interface DealWorkflowStepperProps {
  quotationStatus?: QuotationStatus | null
  contractStatus?: ContractStatus | null
  projectStatus?: ProjectStatus | null
  hasInvoices?: boolean
  allInvoicesPaid?: boolean
  compact?: boolean
}

type StepVisualState = 'done' | 'active' | 'rejected' | 'skipped' | 'pending'

interface WorkflowStep {
  key: string
  label: string
  caption: string
  state: StepVisualState
}

function buildWorkflowSteps({
  quotationStatus,
  contractStatus,
  projectStatus,
  hasInvoices,
  allInvoicesPaid,
}: DealWorkflowStepperProps): WorkflowStep[] {
  const isRetainerShortcut =
    !quotationStatus && !contractStatus && Boolean(projectStatus)

  // Step 1: Quotation
  let quotationStep: WorkflowStep
  if (isRetainerShortcut) {
    quotationStep = {
      key: 'quotation',
      label: 'Quotation',
      caption: 'Dilewati (Retainer)',
      state: 'skipped',
    }
  } else if (quotationStatus === 'WON') {
    quotationStep = {
      key: 'quotation',
      label: 'Quotation',
      caption: QUOTATION_STATUS_LABELS.WON,
      state: 'done',
    }
  } else if (quotationStatus === 'LOST') {
    quotationStep = {
      key: 'quotation',
      label: 'Quotation',
      caption: 'Ditolak / Lost',
      state: 'rejected',
    }
  } else if (quotationStatus) {
    quotationStep = {
      key: 'quotation',
      label: 'Quotation',
      caption: QUOTATION_STATUS_LABELS[quotationStatus],
      state: 'active',
    }
  } else if (contractStatus) {
    quotationStep = {
      key: 'quotation',
      label: 'Quotation',
      caption: QUOTATION_STATUS_LABELS.WON,
      state: 'done',
    }
  } else {
    quotationStep = {
      key: 'quotation',
      label: 'Quotation',
      caption: 'Belum dibuat',
      state: 'pending',
    }
  }

  // Step 2: Approval Kontrak
  let contractApprovalStep: WorkflowStep
  if (isRetainerShortcut) {
    contractApprovalStep = {
      key: 'contract-approval',
      label: 'Approval Kontrak',
      caption: 'Dilewati (Retainer)',
      state: 'skipped',
    }
  } else if (contractStatus === 'APPROVED' || contractStatus === 'SIGNED') {
    contractApprovalStep = {
      key: 'contract-approval',
      label: 'Approval Kontrak',
      caption: 'Disetujui Owner',
      state: 'done',
    }
  } else if (contractStatus === 'REJECTED') {
    contractApprovalStep = {
      key: 'contract-approval',
      label: 'Approval Kontrak',
      caption: 'Perlu Revisi',
      state: 'rejected',
    }
  } else if (contractStatus === 'PENDING_APPROVAL') {
    contractApprovalStep = {
      key: 'contract-approval',
      label: 'Approval Kontrak',
      caption: 'Menunggu Owner',
      state: 'active',
    }
  } else if (contractStatus === 'DRAFT') {
    contractApprovalStep = {
      key: 'contract-approval',
      label: 'Approval Kontrak',
      caption: 'Draft Kontrak',
      state: 'active',
    }
  } else if (quotationStatus === 'WON') {
    contractApprovalStep = {
      key: 'contract-approval',
      label: 'Approval Kontrak',
      caption: 'Siap Buat Kontrak',
      state: 'active',
    }
  } else {
    contractApprovalStep = {
      key: 'contract-approval',
      label: 'Approval Kontrak',
      caption: 'Menunggu',
      state: 'pending',
    }
  }

  // Step 3: TTD Klien
  let clientSignatureStep: WorkflowStep
  if (isRetainerShortcut) {
    clientSignatureStep = {
      key: 'client-signature',
      label: 'TTD Klien',
      caption: 'Dilewati (Retainer)',
      state: 'skipped',
    }
  } else if (contractStatus === 'SIGNED') {
    clientSignatureStep = {
      key: 'client-signature',
      label: 'TTD Klien',
      caption: 'Sudah TTD',
      state: 'done',
    }
  } else if (contractStatus === 'APPROVED') {
    clientSignatureStep = {
      key: 'client-signature',
      label: 'TTD Klien',
      caption: 'Unggah Bukti TTD',
      state: 'active',
    }
  } else {
    clientSignatureStep = {
      key: 'client-signature',
      label: 'TTD Klien',
      caption: 'Menunggu',
      state: 'pending',
    }
  }

  // Step 4: Approval SPK
  let spkApprovalStep: WorkflowStep
  if (
    projectStatus === 'APPROVED' ||
    projectStatus === 'SURVEY' ||
    projectStatus === 'IN_PROGRESS' ||
    projectStatus === 'COMPLETED'
  ) {
    spkApprovalStep = {
      key: 'spk-approval',
      label: 'Approval SPK',
      caption: 'SPK Disetujui',
      state: 'done',
    }
  } else if (projectStatus === 'CANCELLED') {
    spkApprovalStep = {
      key: 'spk-approval',
      label: 'Approval SPK',
      caption: 'Ditolak / Revisi',
      state: 'rejected',
    }
  } else if (projectStatus === 'PENDING_APPROVAL') {
    spkApprovalStep = {
      key: 'spk-approval',
      label: 'Approval SPK',
      caption: 'Menunggu PIC Owner',
      state: 'active',
    }
  } else if (contractStatus === 'SIGNED') {
    spkApprovalStep = {
      key: 'spk-approval',
      label: 'Approval SPK',
      caption: 'Siap Ajukan SPK',
      state: 'active',
    }
  } else {
    spkApprovalStep = {
      key: 'spk-approval',
      label: 'Approval SPK',
      caption: 'Menunggu',
      state: 'pending',
    }
  }

  // Step 5: Eksekusi Lapangan
  let executionStep: WorkflowStep
  if (projectStatus === 'COMPLETED') {
    executionStep = {
      key: 'field-execution',
      label: 'Eksekusi Lapangan',
      caption: 'Selesai 100%',
      state: 'done',
    }
  } else if (
    projectStatus === 'APPROVED' ||
    projectStatus === 'SURVEY' ||
    projectStatus === 'IN_PROGRESS'
  ) {
    executionStep = {
      key: 'field-execution',
      label: 'Eksekusi Lapangan',
      caption: PROJECT_STATUS_LABELS[projectStatus],
      state: 'active',
    }
  } else {
    executionStep = {
      key: 'field-execution',
      label: 'Eksekusi Lapangan',
      caption: 'Belum Mulai',
      state: 'pending',
    }
  }

  // Step 6: Penagihan
  let billingStep: WorkflowStep
  if (allInvoicesPaid) {
    billingStep = {
      key: 'billing',
      label: 'Penagihan',
      caption: 'Lunas',
      state: 'done',
    }
  } else if (hasInvoices) {
    billingStep = {
      key: 'billing',
      label: 'Penagihan',
      caption: 'Dalam Penagihan',
      state: 'active',
    }
  } else if (projectStatus === 'COMPLETED') {
    billingStep = {
      key: 'billing',
      label: 'Penagihan',
      caption: 'Siap Ditagih',
      state: 'active',
    }
  } else {
    billingStep = {
      key: 'billing',
      label: 'Penagihan',
      caption: 'Menunggu',
      state: 'pending',
    }
  }

  return [
    quotationStep,
    contractApprovalStep,
    clientSignatureStep,
    spkApprovalStep,
    executionStep,
    billingStep,
  ]
}

const CARD_STYLES: Record<StepVisualState, string> = {
  done: 'border-emerald-200 bg-emerald-50/80 text-emerald-800',
  active: 'border-indigo-300 bg-indigo-50 text-indigo-800 shadow-xs',
  rejected: 'border-rose-200 bg-rose-50 text-rose-800',
  skipped: 'border-dashed border-slate-200 bg-slate-50/70 text-slate-400',
  pending: 'border-slate-200 bg-white text-slate-400',
}

const BADGE_STYLES: Record<StepVisualState, string> = {
  done: 'border-emerald-500 bg-emerald-500 text-white',
  active: 'border-indigo-600 bg-indigo-600 text-white',
  rejected: 'border-rose-600 bg-rose-600 text-white',
  skipped: 'border-slate-300 bg-slate-200 text-slate-500',
  pending: 'border-slate-300 bg-white text-slate-400',
}

const CAPTION_STYLES: Record<StepVisualState, string> = {
  done: 'text-emerald-600',
  active: 'text-indigo-600',
  rejected: 'text-rose-600',
  skipped: 'text-slate-400',
  pending: 'text-slate-400',
}

export function DealWorkflowStepper(props: DealWorkflowStepperProps) {
  const { compact = false } = props
  const steps = buildWorkflowSteps(props)

  return (
    <nav aria-label="Alur Kerja Deal">
      <ol
        className={cn(
          'grid',
          compact
            ? 'grid-cols-2 gap-1.5 sm:grid-cols-3'
            : 'grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6',
        )}
      >
        {steps.map((step, index) => (
          <li
            key={step.key}
            aria-current={step.state === 'active' ? 'step' : undefined}
            className={cn(
              'flex items-start gap-2 rounded-lg border transition-colors',
              compact ? 'px-2 py-1.5' : 'px-2.5 py-2',
              CARD_STYLES[step.state],
            )}
          >
            <span
              className={cn(
                'mt-0.5 flex shrink-0 items-center justify-center rounded-full border font-bold',
                compact ? 'size-4 text-[9px]' : 'size-5 text-[10px]',
                BADGE_STYLES[step.state],
              )}
            >
              {step.state === 'done' ? (
                <Check className={compact ? 'size-2.5' : 'size-3'} />
              ) : step.state === 'rejected' ? (
                <CircleAlert className={compact ? 'size-2.5' : 'size-3'} />
              ) : step.state === 'skipped' ? (
                <Minus className={compact ? 'size-2.5' : 'size-3'} />
              ) : (
                index + 1
              )}
            </span>
            <div className="flex min-w-0 flex-col">
              <span
                className={cn(
                  'leading-tight font-semibold',
                  compact ? 'text-[10px]' : 'text-[11px]',
                )}
              >
                {step.label}
              </span>
              <span
                className={cn(
                  'truncate leading-tight',
                  compact ? 'text-[9px]' : 'text-[10px]',
                  CAPTION_STYLES[step.state],
                )}
              >
                {step.caption}
              </span>
            </div>
          </li>
        ))}
      </ol>
    </nav>
  )
}
