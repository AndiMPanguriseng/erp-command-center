import { AlertCircle, ArrowLeft, MapPin, Printer, RefreshCw } from 'lucide-react'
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
import { Card, CardContent } from '@/components/ui/card'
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
    contractsQuery.data?.find(
      (item) => item.id === project?.contractId,
    ) ?? null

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
      <div className="flex flex-col gap-4">
        <div className="h-4 w-32 animate-pulse rounded bg-slate-200" />
        <div className="h-9 w-2/3 animate-pulse rounded bg-slate-200" />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-24 animate-pulse rounded-xl bg-slate-100"
            />
          ))}
        </div>
        <div className="h-80 animate-pulse rounded-xl bg-slate-100" />
      </div>
    )
  }

  if (projectQuery.isError || !project) {
    return (
      <Card className="border border-rose-200 bg-rose-50/60 shadow-none">
        <CardContent className="flex flex-col items-start gap-3 py-6">
          <div>
            <p className="text-sm font-semibold text-rose-700">
              Gagal memuat detail proyek
            </p>
            <p className="text-xs text-rose-600">
              Proyek tidak ditemukan atau terjadi kendala saat menghubungi
              server.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => projectQuery.refetch()}
              className="gap-2 border-rose-300 bg-white text-rose-700 hover:bg-rose-100"
            >
              <RefreshCw className="size-4" />
              Coba lagi
            </Button>
            <Button variant="outline" render={<Link to="/projects" />}>
              Kembali ke Daftar Proyek
            </Button>
          </div>
        </CardContent>
      </Card>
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
  const location =
    [project.locationAddress, project.city, project.province]
      .filter(Boolean)
      .join(', ') || '-'

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3">
        <Link
          to="/projects"
          className="inline-flex w-fit items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600"
        >
          <ArrowLeft className="size-3.5" />
          Daftar Proyek
        </Link>

        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-semibold text-indigo-600">
                {project.projectCode}
              </span>
              <span
                className={cn(
                  'rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
                  PROJECT_STATUS_BADGES[project.status],
                )}
              >
                {PROJECT_STATUS_LABELS[project.status]}
              </span>
              <span
                className={cn(
                  'rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
                  INVOICE_STATUS_BADGES[paymentStatus],
                )}
              >
                {INVOICE_STATUS_LABELS[paymentStatus]}
              </span>
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
              {project.title}
            </h1>
            <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
              <span className="font-medium text-slate-700">
                {project.client.companyName}
              </span>
              <span>•</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-3" />
                {location}
              </span>
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Button
              variant="outline"
              className="gap-1.5"
              render={<Link to="/map" />}
            >
              <MapPin className="size-4" />
              Lihat di Peta
            </Button>
            <Button
              className="gap-1.5 bg-indigo-600 text-white hover:bg-indigo-700"
              onClick={() => setPrintDoc('spk')}
            >
              <Printer className="size-4" />
              Cetak SPK
            </Button>
          </div>
        </div>
      </div>

      <Card className="border border-slate-200 shadow-sm">
        <CardContent className="flex flex-col gap-2 py-3.5">
          <p className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
            Alur Kerja Proyek
          </p>
          <DealWorkflowStepper
            quotationStatus={contract?.quotation.status ?? null}
            contractStatus={contract?.status ?? project.contract?.status ?? null}
            projectStatus={project.status}
            hasInvoices={hasInvoices}
            allInvoicesPaid={allInvoicesPaid}
          />
        </CardContent>
      </Card>

      {project.status === 'CANCELLED' && project.rejectionReason ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0 text-rose-600" />
          <div className="flex flex-col gap-0.5">
            <span className="font-semibold text-rose-900">
              SPK Ditolak Owner
            </span>
            <p className="leading-relaxed text-rose-700">
              {project.rejectionReason}
            </p>
          </div>
        </div>
      ) : null}

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <article className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <p className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
            Nilai Kontrak
          </p>
          <p className="mt-1 text-xl font-bold tabular-nums text-slate-900">
            {formatCurrency(project.contractValue)}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            {project.contract
              ? `Kontrak ${project.contract.contractNumber}`
              : 'Tanpa kontrak (repeat order)'}
          </p>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <p className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
            Biaya Disetujui
          </p>
          <p className="mt-1 text-xl font-bold tabular-nums text-slate-900">
            {formatCurrency(project.totalApprovedExpenses)}
          </p>
          <p className="mt-1 text-[11px] tabular-nums text-amber-600">
            {pendingExpenses > 0
              ? `+ ${formatCurrency(pendingExpenses)} menunggu`
              : 'Tidak ada biaya menunggu'}
          </p>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <p className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
            Profit Riil Bersih
          </p>
          <p
            className={cn(
              'mt-1 text-xl font-bold tabular-nums',
              project.realProfit < 0 ? 'text-rose-600' : 'text-emerald-600',
            )}
          >
            {formatCurrency(project.realProfit)}
          </p>
          <p className="mt-1 text-[11px] tabular-nums text-slate-500">
            Margin {margin.toLocaleString('id-ID', { maximumFractionDigits: 1 })}%
            (Estimasi{' '}
            {estimatedMargin.toLocaleString('id-ID', {
              maximumFractionDigits: 1,
            })}
            %)
          </p>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
              Progres Lapangan
            </p>
            <span className="text-sm font-bold tabular-nums text-indigo-600">
              {project.progressPercent}%
            </span>
          </div>
          <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-indigo-600"
              style={{ width: `${Math.min(project.progressPercent, 100)}%` }}
            />
          </div>
          <p className="mt-2 text-[11px] text-slate-500">
            Target selesai: {formatDate(project.deadline)}
          </p>
        </article>
      </section>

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
        {contract ? <ContractA4 contract={contract} ownerName={ownerName} /> : null}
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
