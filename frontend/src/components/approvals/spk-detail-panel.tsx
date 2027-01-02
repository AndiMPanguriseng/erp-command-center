import {
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Loader2,
  MapPin,
  Printer,
  UserRound,
  Wrench,
} from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { PrintDocumentDialog } from '@/components/print/print-document-dialog'
import { SpkA4 } from '@/components/print/spk-a4'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import {
  useApproveSpk,
  useFieldStaffOptions,
  useProjectDetail,
  useRejectSpk,
} from '@/hooks/use-approval-center'
import { getApiErrorMessage } from '@/lib/api'
import { formatCurrency, formatDate } from '@/lib/format'
import {
  PROJECT_STATUS_BADGES,
  PROJECT_STATUS_LABELS,
  SERVICE_TYPE_BADGES,
  SERVICE_TYPE_LABELS,
} from '@/lib/status'
import { cn } from '@/lib/utils'
import type { ProjectSummary } from '@/types/projects'

function InfoItem({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[10px] font-bold tracking-wider text-ink-muted uppercase">
        {label}
      </span>
      <span className="text-xs font-semibold text-ink-primary">{children}</span>
    </div>
  )
}

export function SpkDetailPanel({
  project,
  ownerName,
  onResolved,
}: {
  project: ProjectSummary
  ownerName: string
  onResolved: () => void
}) {
  const [approveOpen, setApproveOpen] = useState(false)
  const [rejectOpen, setRejectOpen] = useState(false)
  const [printOpen, setPrintOpen] = useState(false)
  const [fieldLeadId, setFieldLeadId] = useState('')
  const [reason, setReason] = useState('')
  const [reasonError, setReasonError] = useState<string | null>(null)

  const detailQuery = useProjectDetail(project.id)
  const fieldStaffQuery = useFieldStaffOptions()
  const approveMutation = useApproveSpk()
  const rejectMutation = useRejectSpk()

  const fieldStaffItems = useMemo(() => {
    const items: Record<string, string> = {}
    for (const staff of fieldStaffQuery.data ?? []) {
      items[staff.id] = `${staff.fullName} (${staff.email})`
    }
    return items
  }, [fieldStaffQuery.data])

  const detail = detailQuery.data ?? project
  const checklistItems = useMemo(
    () =>
      [...(detail.checklistItems ?? [])].sort(
        (a, b) => a.sortOrder - b.sortOrder,
      ),
    [detail.checklistItems],
  )
  const canDecide = project.status === 'PENDING_APPROVAL'
  const location =
    [project.locationAddress, project.city, project.province]
      .filter(Boolean)
      .join(', ') || '-'

  const handleApprove = () => {
    if (!fieldLeadId) {
      toast.error('Pilih PIC lapangan terlebih dahulu')
      return
    }
    approveMutation.mutate(
      { id: project.id, payload: { fieldLeadId } },
      {
        onSuccess: () => {
          toast.success(`SPK ${project.projectCode} disetujui`)
          setApproveOpen(false)
          setFieldLeadId('')
          onResolved()
        },
        onError: (error) => toast.error(getApiErrorMessage(error)),
      },
    )
  }

  const handleReject = () => {
    const trimmed = reason.trim()
    if (trimmed.length < 3) {
      setReasonError('Alasan penolakan wajib diisi minimal 3 karakter.')
      return
    }
    if (trimmed.length > 1000) {
      setReasonError('Alasan penolakan maksimal 1000 karakter.')
      return
    }
    setReasonError(null)
    rejectMutation.mutate(
      { id: project.id, payload: { rejectionReason: trimmed } },
      {
        onSuccess: () => {
          toast.success(`SPK ${project.projectCode} ditolak`)
          setRejectOpen(false)
          setReason('')
          onResolved()
        },
        onError: (error) => toast.error(getApiErrorMessage(error)),
      },
    )
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-5 lg:p-6">
        {/* Inspection Header */}
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200/70 pb-4 pr-8 lg:pr-0">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-sm font-bold text-brand-cyan">
                {project.projectCode}
              </span>
              <span
                className={cn(
                  'rounded-full border px-2.5 py-0.5 text-[11px] font-bold',
                  SERVICE_TYPE_BADGES[project.serviceType],
                )}
              >
                {SERVICE_TYPE_LABELS[project.serviceType]}
              </span>
              <span
                className={cn(
                  'rounded-full border px-2.5 py-0.5 text-[11px] font-bold',
                  PROJECT_STATUS_BADGES[project.status],
                )}
              >
                {PROJECT_STATUS_LABELS[project.status]}
              </span>
            </div>
            <h2 className="mt-1.5 text-xl font-extrabold tracking-tight text-ink-primary">
              {project.title}
            </h2>
            <p className="mt-1 text-xs text-ink-secondary">
              Klien:{' '}
              <span className="font-semibold text-ink-primary">
                {project.client.companyName}
              </span>{' '}
              • Ref:{' '}
              <span className="font-mono font-bold text-brand-cyan">
                {project.contract?.contractNumber ?? 'Repeat Order / Retainer'}
              </span>
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-9 gap-1.5 rounded-full bg-white/90 px-4 text-xs font-bold"
            onClick={() => setPrintOpen(true)}
          >
            <Printer className="size-3.5" />
            Cetak Preview A4
          </Button>
        </div>

        {/* Financial Strip */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-sky-200/80 bg-sky-50/80 p-4">
            <p className="text-[11px] font-semibold text-sky-900">
              Nilai Kontrak
            </p>
            <p className="mt-0.5 font-mono text-lg font-extrabold tabular-nums text-brand-cyan">
              {formatCurrency(project.contractValue)}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-white/85 p-4">
            <p className="text-[11px] font-semibold text-ink-muted">
              Estimasi Biaya SPK
            </p>
            <p className="mt-0.5 font-mono text-lg font-extrabold tabular-nums text-ink-primary">
              {formatCurrency(project.estimatedCost)}
            </p>
          </div>
        </div>

        {/* Metadata Grid */}
        <div className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-200/80 bg-white/80 p-4">
          <InfoItem label="Sales Deal">
            {project.client.assignedSales.fullName}
          </InfoItem>
          <InfoItem label="PIC Lapangan">
            {project.fieldLead?.fullName ?? (
              <span className="text-amber-700">Belum ditentukan</span>
            )}
          </InfoItem>
          <InfoItem label="Tanggal Mulai">
            <span className="font-mono tabular-nums">
              {formatDate(project.startDate)}
            </span>
          </InfoItem>
          <InfoItem label="Tenggat">
            <span className="font-mono tabular-nums">
              {formatDate(project.deadline)}
            </span>
          </InfoItem>
          <div className="col-span-2 border-t border-slate-200/70 pt-2.5">
            <span className="flex items-center gap-1 text-[10px] font-bold tracking-wider text-ink-muted uppercase">
              <MapPin className="size-3 text-brand-cyan" />
              Lokasi Pekerjaan
            </span>
            <p className="mt-0.5 text-xs font-medium text-ink-primary">
              {location}
            </p>
          </div>
        </div>

        {detail.unitSummary ? (
          <div className="flex flex-col gap-1 rounded-2xl border border-sky-200/80 bg-sky-50/60 p-4">
            <span className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-brand-cyan uppercase">
              <Wrench className="size-3.5" />
              Ringkasan Unit MEP/HVAC
            </span>
            <span className="text-xs font-semibold text-ink-primary">
              {detail.unitSummary}
            </span>
          </div>
        ) : null}

        {/* Checklist Teknis MEP/HVAC */}
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white/80 p-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-bold tracking-wider text-ink-muted uppercase">
              Checklist Teknis MEP/HVAC
            </h3>
            {checklistItems.length > 0 ? (
              <span className="rounded-full bg-emerald-100/90 px-2.5 py-0.5 font-mono text-[11px] font-bold text-emerald-900 tabular-nums">
                {checklistItems.filter((item) => item.isChecked).length}/
                {checklistItems.length} item
              </span>
            ) : null}
          </div>

          {detailQuery.isLoading && checklistItems.length === 0 ? (
            <div className="h-16 animate-pulse rounded-2xl bg-slate-100" />
          ) : checklistItems.length > 0 ? (
            <ul className="flex flex-col gap-2">
              {checklistItems.map((item) => (
                <li
                  key={item.id}
                  className={cn(
                    'flex items-start gap-2.5 rounded-2xl border px-3.5 py-2.5 text-xs',
                    item.isChecked
                      ? 'border-emerald-200/90 bg-emerald-50/40'
                      : 'border-slate-200/80 bg-white/90',
                  )}
                >
                  {item.isChecked ? (
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-sem-success" />
                  ) : (
                    <Circle className="mt-0.5 size-4 shrink-0 text-ink-muted/60" />
                  )}
                  <div className="min-w-0 flex-1">
                    {item.unitTag ? (
                      <span className="mr-1.5 inline-flex rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 font-mono text-[10px] font-bold text-sky-900">
                        {item.unitTag}
                      </span>
                    ) : null}
                    <span className="font-medium text-ink-primary">
                      {item.label}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-3 py-2.5 text-xs text-ink-muted">
              Belum ada daftar checklist teknis pada SPK ini.
            </p>
          )}
        </div>

        {/* Progres Lapangan */}
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white/80 p-4">
          <h3 className="text-xs font-bold tracking-wider text-ink-muted uppercase">
            Progres Lapangan Terbaru
          </h3>
          {detailQuery.isLoading ? (
            <div className="h-12 animate-pulse rounded-xl bg-slate-100" />
          ) : detailQuery.data && detailQuery.data.logs.length > 0 ? (
            <ul className="flex flex-col gap-2">
              {detailQuery.data.logs.slice(0, 3).map((log) => (
                <li
                  key={log.id}
                  className="rounded-2xl border border-slate-200/80 bg-slate-50/80 px-3.5 py-2.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-sky-100 px-2 py-0.5 font-mono text-[11px] font-bold text-sky-900 tabular-nums">
                      {log.progressPercent}%
                    </span>
                    <span className="font-mono text-[11px] text-ink-muted">
                      {formatDate(log.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-ink-secondary">
                    {log.notes}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-3 py-2.5 text-xs text-ink-muted">
              Belum ada log progres. PIC lapangan akan ditentukan setelah SPK
              disetujui.
            </p>
          )}
        </div>

        {detail.rejectionReason ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50/90 px-4 py-3 text-xs text-rose-800">
            <span className="font-bold">Alasan penolakan: </span>
            {detail.rejectionReason}
          </div>
        ) : null}
      </div>

      {/* Sticky Decision Footer */}
      <div className="flex shrink-0 flex-wrap items-center justify-end gap-3 border-t border-slate-200/70 bg-white/75 px-5 py-4 backdrop-blur-md lg:px-6">
        {canDecide ? (
          <>
            <Button
              type="button"
              variant="outline"
              className="h-10 rounded-full border-rose-300 bg-white px-5 text-xs font-bold text-rose-800 hover:border-rose-400 hover:bg-rose-50 hover:text-rose-900"
              onClick={() => {
                setReason('')
                setReasonError(null)
                setRejectOpen(true)
              }}
            >
              Tolak SPK
            </Button>
            <Button
              type="button"
              className="brand-grad shadow-cta h-10 gap-1.5 rounded-full px-6 text-xs font-bold text-white"
              onClick={() => {
                setFieldLeadId('')
                setApproveOpen(true)
              }}
            >
              <ClipboardCheck className="size-4" />
              Setujui &amp; Pilih PIC
            </Button>
          </>
        ) : (
          <Button
            type="button"
            variant="outline"
            className="h-10 gap-1.5 rounded-full bg-white px-5 text-xs font-bold"
            onClick={() => setPrintOpen(true)}
          >
            <Printer className="size-4" />
            Print SPK A4
          </Button>
        )}
      </div>

      <Dialog open={approveOpen} onOpenChange={setApproveOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-ink-primary">
              Setujui SPK {project.projectCode}
            </DialogTitle>
            <DialogDescription className="text-xs">
              Pilih PIC lapangan yang bertanggung jawab. Status SPK berubah
              menjadi APPROVED dan tercatat pada Audit Trail.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-1.5">
            <Label className="flex items-center gap-1.5 text-xs font-bold">
              <UserRound className="size-3.5 text-brand-cyan" />
              PIC Lapangan <span className="text-sem-danger">*</span>
            </Label>
            <Select
              items={fieldStaffItems}
              value={fieldLeadId || null}
              onValueChange={(value) =>
                setFieldLeadId(typeof value === 'string' ? value : '')
              }
            >
              <SelectTrigger className="w-full rounded-xl bg-white">
                <SelectValue placeholder="Pilih staf lapangan" />
              </SelectTrigger>
              <SelectContent>
                {(fieldStaffQuery.data ?? []).map((staff) => (
                  <SelectItem key={staff.id} value={staff.id}>
                    {staff.fullName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {fieldStaffQuery.isLoading ? (
              <p className="flex items-center gap-1 text-[11px] text-ink-muted">
                <Loader2 className="size-3 animate-spin" />
                Memuat daftar staf lapangan...
              </p>
            ) : (fieldStaffQuery.data ?? []).length === 0 ? (
              <p className="text-[11px] font-semibold text-amber-700">
                Belum ada staf lapangan aktif. Tambahkan pengguna terlebih
                dahulu.
              </p>
            ) : null}
          </div>

          <DialogFooter className="flex-row justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setApproveOpen(false)}
            >
              Batal
            </Button>
            <Button
              type="button"
              className="brand-grad shadow-cta text-white"
              disabled={approveMutation.isPending || !fieldLeadId}
              onClick={handleApprove}
            >
              {approveMutation.isPending ? 'Menyetujui...' : 'Setujui SPK'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-ink-primary">
              Tolak SPK {project.projectCode}
            </DialogTitle>
            <DialogDescription className="text-xs">
              Alasan penolakan wajib diisi minimal 3 karakter agar Sales dapat
              merevisi pengajuan SPK.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="reject-spk-reason" className="text-xs font-bold">
              Alasan Penolakan <span className="text-sem-danger">*</span>
            </Label>
            <Textarea
              id="reject-spk-reason"
              value={reason}
              onChange={(event) => {
                setReason(event.target.value)
                const trimmedLen = event.target.value.trim().length
                if (trimmedLen >= 3 && trimmedLen <= 1000) {
                  setReasonError(null)
                }
              }}
              placeholder="Contoh: Estimasi biaya belum sesuai pagu kontrak atau jadwal pengerjaan perlu disesuaikan."
              rows={3}
            />
            {reasonError ? (
              <p className="text-[11px] font-semibold text-sem-danger">
                {reasonError}
              </p>
            ) : null}
          </div>
          <DialogFooter className="flex-row justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setRejectOpen(false)}
            >
              Batal
            </Button>
            <Button
              type="button"
              className="bg-sem-danger text-white hover:bg-rose-700"
              disabled={rejectMutation.isPending}
              onClick={handleReject}
            >
              {rejectMutation.isPending ? 'Menolak...' : 'Konfirmasi Tolak'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <PrintDocumentDialog
        open={printOpen}
        onOpenChange={setPrintOpen}
        title="Pratinjau Cetak SPK (A4)"
        documentCode={`${project.projectCode} • ${project.client.companyName}`}
      >
        <SpkA4 project={detail} ownerName={ownerName} />
      </PrintDocumentDialog>
    </div>
  )
}
