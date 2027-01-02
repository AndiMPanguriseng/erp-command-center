import {
  AlertCircle,
  ArrowLeft,
  MapPin,
  Printer,
  RefreshCw,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { DealWorkflowStepper } from '@/components/common/deal-workflow-stepper'
import {
  FullscreenPhotoViewer,
  type ViewerPhoto,
} from '@/components/common/fullscreen-photo-viewer'
import { ContractA4 } from '@/components/print/contract-a4'
import { PrintDocumentDialog } from '@/components/print/print-document-dialog'
import { SpkA4 } from '@/components/print/spk-a4'
import {
  paymentStatusOf,
  ProjectDetailTabs,
} from '@/components/projects/project-detail-content'
import { Button } from '@/components/ui/button'
import { useContracts, useProjectDetail } from '@/hooks/use-approval-center'
import { useAuth } from '@/hooks/use-auth'
import { useSignedAttachmentUrls } from '@/hooks/use-attachments'
import { formatCurrency, formatDate, formatDateTime } from '@/lib/format'
import { isStoragePath } from '@/lib/storage-path'
import {
  INVOICE_STATUS_BADGES,
  INVOICE_STATUS_LABELS,
  PROJECT_STATUS_BADGES,
  PROJECT_STATUS_LABELS,
  SERVICE_TYPE_BADGES,
  SERVICE_TYPE_LABELS,
} from '@/lib/status'
import { cn } from '@/lib/utils'
import type { ProjectLog } from '@/types/projects'

type PrintDoc = 'contract' | 'spk'

export function ProjectDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const projectQuery = useProjectDetail(id ?? null)
  const contractsQuery = useContracts()
  const [printDoc, setPrintDoc] = useState<PrintDoc | null>(null)
  const [viewer, setViewer] = useState<{
    photos: ViewerPhoto[]
    index: number
  } | null>(null)

  const project = projectQuery.data

  const contract =
    contractsQuery.data?.find((item) => item.id === project?.contractId) ?? null

  const attachmentPaths = useMemo(() => {
    if (!project) {
      return []
    }
    return [
      ...project.logs.map((log) => log.photoUrl),
      ...project.expenses.map((expense) => expense.receiptUrl),
    ]
  }, [project])

  const signedUrls = useSignedAttachmentUrls(attachmentPaths)

  const logPhotos = useMemo(() => {
    if (!project) {
      return []
    }
    return project.logs.flatMap((log) => {
      const url = isStoragePath(log.photoUrl)
        ? signedUrls[log.photoUrl]
        : undefined
      if (!url) {
        return []
      }
      return [
        {
          id: log.id,
          url,
          title: `Foto Progres ${log.progressPercent}%`,
          caption: `${log.fieldStaff.fullName} • ${formatDateTime(log.createdAt)} • ${log.notes}`,
        },
      ]
    })
  }, [project, signedUrls])

  const receiptPhotos = useMemo(() => {
    if (!project) {
      return []
    }
    return project.expenses.flatMap((expense) => {
      const url = isStoragePath(expense.receiptUrl)
        ? signedUrls[expense.receiptUrl]
        : undefined
      if (!url) {
        return []
      }
      return [
        {
          id: expense.id,
          url,
          title: `Struk ${expense.category}`,
          caption: `${expense.description} • ${formatCurrency(expense.amount)} • ${formatDate(expense.createdAt)}`,
        },
      ]
    })
  }, [project, signedUrls])

  const handleOpenLogPhoto = (log: ProjectLog) => {
    const index = logPhotos.findIndex((photo) => photo.id === log.id)
    if (index >= 0) {
      setViewer({ photos: logPhotos, index })
    }
  }

  const handleOpenReceipt = (expenseId: string) => {
    const index = receiptPhotos.findIndex((photo) => photo.id === expenseId)
    if (index >= 0) {
      setViewer({ photos: receiptPhotos, index })
    }
  }

  const ownerName = user?.fullName ?? 'Owner'

  if (projectQuery.isLoading) {
    return (
      <div className="flex flex-col gap-5">
        <div className="bento-glass h-56 animate-pulse rounded-3xl" />
        <div className="bento-glass h-20 animate-pulse rounded-3xl" />
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="bento-glass h-80 animate-pulse rounded-3xl lg:col-span-5" />
          <div className="bento-glass h-80 animate-pulse rounded-3xl lg:col-span-7" />
        </div>
      </div>
    )
  }

  if (projectQuery.isError || !project) {
    return (
      <section className="bento-glass flex flex-col items-start gap-4 rounded-3xl border-rose-200/90 bg-rose-50/75 p-6">
        <div>
          <p className="text-base font-bold text-rose-800">
            Gagal memuat detail proyek
          </p>
          <p className="mt-1 text-xs text-rose-700">
            Proyek tidak ditemukan atau terjadi kendala saat menghubungi server.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Button
            type="button"
            variant="outline"
            onClick={() => void projectQuery.refetch()}
            className="gap-2 rounded-full border-rose-300 bg-white text-xs font-bold text-rose-800 hover:bg-rose-100"
          >
            <RefreshCw className="size-3.5" />
            Coba lagi
          </Button>
          <Button
            variant="outline"
            className="rounded-full bg-white text-xs font-bold"
            render={<Link to="/projects" />}
          >
            Kembali ke Daftar Proyek
          </Button>
        </div>
      </section>
    )
  }

  const paymentStatus = paymentStatusOf(project)
  const hasInvoices = project.invoices.length > 0
  const allInvoicesPaid =
    hasInvoices &&
    project.invoices.every((invoice) => invoice.status === 'PAID') &&
    project.remainingReceivables <= 0
  const pendingExpenses = project.expenses
    .filter((expense) => expense.status === 'PENDING')
    .reduce((sum, expense) => sum + expense.amount, 0)
  const margin =
    project.contractValue > 0
      ? (project.realProfit / project.contractValue) * 100
      : 0
  const estimatedMargin =
    project.contractValue > 0
      ? ((project.contractValue - project.estimatedCost) /
          project.contractValue) *
        100
      : 0
  const absorption =
    project.estimatedCost > 0
      ? Math.round(
          (project.totalApprovedExpenses / project.estimatedCost) * 100,
        )
      : project.totalApprovedExpenses > 0
        ? 100
        : 0
  const absorptionStatus =
    absorption > 100 ? 'Over Budget' : absorption >= 80 ? 'Waspada' : 'Aman'

  const checklistItems = project.checklistItems ?? []
  const checklistCompleted =
    project.checklistSummary?.completed ??
    checklistItems.filter((item) => item.isChecked).length
  const checklistTotal =
    project.checklistSummary?.total ?? checklistItems.length

  const location =
    [project.locationAddress, project.city, project.province]
      .filter(Boolean)
      .join(', ') || '-'

  return (
    <div className="flex flex-col gap-5">
      {/* Hero Bento Header Card */}
      <section className="bento-glass flex flex-col gap-5 rounded-3xl p-5 lg:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to="/projects"
                className="inline-flex items-center gap-1 rounded-full border border-slate-200/90 bg-white/90 px-3 py-1 text-xs font-bold text-ink-secondary transition-colors hover:border-brand-cyan/40 hover:text-brand-cyan"
              >
                <ArrowLeft className="size-3.5" />
                Daftar Proyek
              </Link>
              <span className="rounded-full border border-sky-200/80 bg-sky-50 px-2.5 py-1 font-mono text-xs font-bold text-brand-cyan">
                {project.projectCode}
              </span>
              <span
                className={cn(
                  'rounded-full border px-2.5 py-1 text-[11px] font-bold',
                  SERVICE_TYPE_BADGES[project.serviceType],
                )}
              >
                {SERVICE_TYPE_LABELS[project.serviceType]}
              </span>
              <span
                className={cn(
                  'rounded-full border px-2.5 py-1 text-[11px] font-bold',
                  PROJECT_STATUS_BADGES[project.status],
                )}
              >
                {PROJECT_STATUS_LABELS[project.status]}
              </span>
              <span
                className={cn(
                  'rounded-full border px-2.5 py-1 text-[11px] font-bold',
                  INVOICE_STATUS_BADGES[paymentStatus],
                )}
              >
                {INVOICE_STATUS_LABELS[paymentStatus]}
              </span>
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight text-ink-primary">
              {project.title}
            </h1>

            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-ink-secondary">
              <span>
                Klien:{' '}
                <strong className="font-bold text-ink-primary">
                  {project.client.companyName}
                </strong>
              </span>
              <span className="text-slate-300">•</span>
              <span>
                PIC Lapangan:{' '}
                <strong className="font-bold text-ink-primary">
                  {project.fieldLead?.fullName ?? 'Belum ditugaskan'}
                </strong>
              </span>
              <span className="text-slate-300">•</span>
              <span className="inline-flex items-center gap-1 text-ink-muted">
                <MapPin className="size-3.5 shrink-0 text-brand-cyan" />
                {location}
              </span>
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <Button
              type="button"
              variant="outline"
              className="h-9 gap-1.5 rounded-full bg-white/90 px-4 text-xs font-bold"
              onClick={() => setPrintDoc('spk')}
            >
              <Printer className="size-4" />
              Cetak SPK A4
            </Button>
            <Button
              variant="secondary"
              className="h-9 gap-1.5 rounded-full border border-sky-200 bg-sky-50/90 px-4 text-xs font-bold text-sky-900 hover:bg-sky-100"
              render={<Link to="/map" />}
            >
              <MapPin className="size-4" />
              Lihat di Peta
            </Button>
          </div>
        </div>

        {/* 4 Compact Financial Strip Cards */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <article className="rounded-2xl border border-slate-200/80 bg-white/85 p-3.5">
            <p className="text-[11px] font-semibold text-ink-muted">
              Nilai Kontrak
            </p>
            <p className="mt-0.5 font-mono text-base font-extrabold tabular-nums text-ink-primary lg:text-lg">
              {formatCurrency(project.contractValue)}
            </p>
            <p className="mt-1 truncate font-mono text-[11px] text-ink-muted">
              {project.contract
                ? project.contract.contractNumber
                : 'Tanpa kontrak (repeat order)'}
            </p>
          </article>

          <article className="rounded-2xl border border-slate-200/80 bg-white/85 p-3.5">
            <p className="text-[11px] font-semibold text-ink-muted">
              Profit Riil
            </p>
            <p
              className={cn(
                'mt-0.5 font-mono text-base font-extrabold tabular-nums lg:text-lg',
                project.realProfit < 0
                  ? 'text-sem-danger'
                  : 'text-sem-success',
              )}
            >
              {formatCurrency(project.realProfit)}
            </p>
            <p className="mt-1 font-mono text-[11px] tabular-nums text-ink-muted">
              Margin{' '}
              {margin.toLocaleString('id-ID', { maximumFractionDigits: 1 })}%
              (Est.{' '}
              {estimatedMargin.toLocaleString('id-ID', {
                maximumFractionDigits: 1,
              })}
              %)
            </p>
          </article>

          <article
            className={cn(
              'rounded-2xl border p-3.5',
              absorption > 100
                ? 'border-rose-200/90 bg-rose-50/85'
                : absorption >= 80
                  ? 'border-amber-200/90 bg-amber-50/85'
                  : 'border-slate-200/80 bg-white/85',
            )}
          >
            <p
              className={cn(
                'text-[11px] font-semibold',
                absorption > 100
                  ? 'text-rose-900'
                  : absorption >= 80
                    ? 'text-amber-900'
                    : 'text-ink-muted',
              )}
            >
              Serapan Budget
            </p>
            <p
              className={cn(
                'mt-0.5 font-mono text-base font-extrabold tabular-nums lg:text-lg',
                absorption > 100
                  ? 'text-sem-danger'
                  : absorption >= 80
                    ? 'text-amber-900'
                    : 'text-sem-success',
              )}
            >
              {absorption}% ({absorptionStatus})
            </p>
            <p className="mt-1 font-mono text-[11px] tabular-nums text-ink-secondary">
              {formatCurrency(project.totalApprovedExpenses)}
              {pendingExpenses > 0
                ? ` • +${formatCurrency(pendingExpenses)} pending`
                : ''}
            </p>
          </article>

          <article className="rounded-2xl border border-sky-200/80 bg-sky-50/80 p-3.5">
            <p className="text-[11px] font-semibold text-sky-900">
              Progres Fisik
            </p>
            <p className="mt-0.5 font-mono text-base font-extrabold tabular-nums text-brand-cyan lg:text-lg">
              {project.progressPercent}%
              {checklistTotal > 0
                ? ` (${checklistCompleted}/${checklistTotal} Checklist)`
                : ''}
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/90">
              <div
                className="brand-grad h-full rounded-full transition-all"
                style={{ width: `${Math.min(project.progressPercent, 100)}%` }}
              />
            </div>
            <p className="mt-1.5 text-[11px] font-medium text-sky-900/80">
              Tenggat: {formatDate(project.deadline)}
            </p>
          </article>
        </div>
      </section>

      {/* Workflow Stepper Bento Card */}
      <section className="bento-glass flex flex-col gap-2.5 rounded-3xl px-5 py-4">
        <p className="text-[11px] font-bold tracking-wider text-ink-muted uppercase">
          Alur Kerja Proyek
        </p>
        <DealWorkflowStepper
          quotationStatus={contract?.quotation.status ?? null}
          contractStatus={contract?.status ?? project.contract?.status ?? null}
          projectStatus={project.status}
          hasInvoices={hasInvoices}
          allInvoicesPaid={allInvoicesPaid}
        />
      </section>

      {project.status === 'CANCELLED' && project.rejectionReason ? (
        <div
          role="alert"
          className="bento-glass flex items-start gap-3 rounded-3xl border-rose-200/90 bg-rose-50/85 px-5 py-4 text-xs text-rose-800"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0 text-sem-danger" />
          <div className="flex flex-col gap-0.5">
            <span className="font-bold text-rose-900">SPK Ditolak Owner</span>
            <p className="leading-relaxed text-rose-800">
              {project.rejectionReason}
            </p>
          </div>
        </div>
      ) : null}

      <ProjectDetailTabs
        project={project}
        contract={contract}
        onOpenLogPhoto={handleOpenLogPhoto}
        onOpenReceipt={handleOpenReceipt}
        onPrintContract={() => setPrintDoc('contract')}
        onPrintSpk={() => setPrintDoc('spk')}
      />

      <PrintDocumentDialog
        open={printDoc === 'contract'}
        onOpenChange={(open) => {
          if (!open) {
            setPrintDoc(null)
          }
        }}
        title="Pratinjau Kontrak (A4)"
        documentCode={contract?.contractNumber ?? 'Kontrak'}
      >
        {contract ? (
          <ContractA4 contract={contract} ownerName={ownerName} />
        ) : null}
      </PrintDocumentDialog>

      <PrintDocumentDialog
        open={printDoc === 'spk'}
        onOpenChange={(open) => {
          if (!open) {
            setPrintDoc(null)
          }
        }}
        title="Pratinjau SPK (A4)"
        documentCode={project.projectCode}
      >
        <SpkA4 project={project} ownerName={ownerName} />
      </PrintDocumentDialog>

      <FullscreenPhotoViewer
        open={Boolean(viewer)}
        onOpenChange={(open) => {
          if (!open) {
            setViewer(null)
          }
        }}
        projectCode={project.projectCode}
        photos={viewer?.photos ?? []}
        initialIndex={viewer?.index ?? 0}
      />
    </div>
  )
}
