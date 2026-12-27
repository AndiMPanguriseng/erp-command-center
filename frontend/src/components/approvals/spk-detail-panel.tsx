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
      <span className="text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
        {label}
      </span>
      <span className="text-sm text-slate-700">{children}</span>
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
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-mono text-xs font-semibold text-sky-700">
                {project.projectCode}
              </span>
              <span
                className={cn(
                  'rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                  SERVICE_TYPE_BADGES[project.serviceType],
                )}
              >
                {SERVICE_TYPE_LABELS[project.serviceType]}
              </span>
            </div>
            <h2 className="text-base font-semibold text-slate-900">
              {project.title}
            </h2>
            <span className="text-xs text-slate-500">
              {project.client.companyName}
            </span>
          </div>
          <span
            className={cn(
              'shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
              PROJECT_STATUS_BADGES[project.status],
            )}
          >
            {PROJECT_STATUS_LABELS[project.status]}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
          <InfoItem label="Sales Deal">
            {project.client.assignedSales.fullName}
          </InfoItem>
          <InfoItem label="PIC Lapangan">
            {project.fieldLead?.fullName ?? (
              <span className="text-amber-600">Belum ditentukan</span>
            )}
          </InfoItem>
          <InfoItem label="Mulai">
            {formatDate(project.startDate)}
          </InfoItem>
          <InfoItem label="Tenggat">
            {formatDate(project.deadline)}
          </InfoItem>
        </div>

        {detail.unitSummary ? (
          <div className="flex flex-col gap-1 rounded-lg border border-sky-200/80 bg-sky-50/50 p-3">
            <span className="flex items-center gap-1 text-[10px] font-semibold tracking-wide text-sky-700 uppercase">
              <Wrench className="size-3" />
              Ringkasan Unit MEP/HVAC
            </span>
            <span className="text-xs font-medium text-slate-800">
              {detail.unitSummary}
            </span>
          </div>
        ) : null}

        <div className="flex flex-col gap-1 rounded-lg border border-slate-200 p-3">
          <span className="flex items-center gap-1 text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
            <MapPin className="size-3" />
            Lokasi Pekerjaan
          </span>
          <span className="text-sm text-slate-700">{location}</span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg border border-sky-200 bg-sky-50/70 px-3 py-2.5">
            <p className="text-[10px] font-semibold tracking-wide text-sky-700 uppercase">
              Nilai Kontrak
            </p>
            <p className="text-base font-bold tabular-nums text-sky-800">
              {formatCurrency(project.contractValue)}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 px-3 py-2.5">
            <p className="text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
              Estimasi Biaya
            </p>
            <p className="text-base font-bold tabular-nums text-slate-900">
              {formatCurrency(project.estimatedCost)}
            </p>
          </div>
        </div>

        <InfoItem label="Referensi Kontrak">
          <span className="font-mono text-xs font-semibold text-slate-700">
            {project.contract?.contractNumber ?? 'Repeat Order / Retainer'}
          </span>
        </InfoItem>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
              Checklist Teknis MEP/HVAC
            </p>
            {checklistItems.length > 0 ? (
              <span className="text-[10px] font-semibold tabular-nums text-sky-700">
                {checklistItems.filter((item) => item.isChecked).length}/
                {checklistItems.length} item
              </span>
            ) : null}
          </div>

          {detailQuery.isLoading && checklistItems.length === 0 ? (
            <div className="h-14 animate-pulse rounded-lg bg-slate-100" />
          ) : checklistItems.length > 0 ? (
            <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200 bg-white">
              {checklistItems.map((item) => (
                <li
                  key={item.id}
                  className="flex items-start gap-2 px-3 py-2 text-xs"
                >
                  {item.isChecked ? (
                    <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-emerald-600" />
                  ) : (
                    <Circle className="mt-0.5 size-3.5 shrink-0 text-slate-300" />
                  )}
                  <div className="min-w-0 flex-1">
                    {item.unitTag ? (
                      <span className="mr-1.5 inline-flex rounded border border-sky-200 bg-sky-50 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-sky-800">
                        {item.unitTag}
                      </span>
                    ) : null}
                    <span className="text-slate-700">{item.label}</span>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-lg border border-dashed border-slate-200 px-3 py-2 text-xs text-slate-400">
              Belum ada daftar checklist teknis pada SPK ini.
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
            Progres Lapangan
          </p>
          {detailQuery.isLoading ? (
            <div className="h-10 animate-pulse rounded bg-slate-100" />
          ) : detailQuery.data && detailQuery.data.logs.length > 0 ? (
            <ul className="flex flex-col gap-2">
              {detailQuery.data.logs.slice(0, 3).map((log) => (
                <li
                  key={log.id}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sky-700">
                      {log.progressPercent}%
                    </span>
                    <span className="text-slate-400">
                      {formatDate(log.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-slate-600">{log.notes}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-lg border border-dashed border-slate-200 px-3 py-2 text-xs text-slate-400">
              Belum ada log progres. PIC lapangan akan ditentukan setelah SPK
              disetujui.
            </p>
          )}
        </div>

        {detail.rejectionReason ? (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
            <span className="font-semibold">Alasan penolakan: </span>
            {detail.rejectionReason}
          </div>
        ) : null}
      </div>

      <div className="flex shrink-0 flex-col gap-2 border-t border-slate-200 bg-white p-3 sm:flex-row">
        <Button
          type="button"
          variant="outline"
          className="gap-1.5"
          onClick={() => setPrintOpen(true)}
        >
          <Printer className="size-4" />
          Print SPK
        </Button>
        {canDecide ? (
          <>
            <Button
              type="button"
              variant="outline"
              className="gap-1.5 border-rose-200 text-rose-600 hover:bg-rose-50"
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
              className="gap-1.5 bg-sky-700 text-white hover:bg-sky-800 sm:flex-1"
              onClick={() => {
                setFieldLeadId('')
                setApproveOpen(true)
              }}
            >
              <ClipboardCheck className="size-4" />
              Setujui &amp; Pilih PIC
            </Button>
          </>
        ) : null}
      </div>

      <Dialog open={approveOpen} onOpenChange={setApproveOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-base font-semibold text-slate-900">
              Setujui SPK {project.projectCode}
            </DialogTitle>
            <DialogDescription className="text-xs">
              Pilih PIC lapangan yang bertanggung jawab. Status SPK berubah
              menjadi APPROVED dan tercatat pada Audit Trail.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-1.5">
            <Label className="flex items-center gap-1.5 text-xs font-semibold">
              <UserRound className="size-3.5" />
              PIC Lapangan <span className="text-rose-600">*</span>
            </Label>
            <Select
              items={fieldStaffItems}
              value={fieldLeadId || null}
              onValueChange={(value) =>
                setFieldLeadId(typeof value === 'string' ? value : '')
              }
            >
              <SelectTrigger className="w-full bg-white">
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
              <p className="flex items-center gap-1 text-[11px] text-slate-500">
                <Loader2 className="size-3 animate-spin" />
                Memuat daftar staf lapangan...
              </p>
            ) : (fieldStaffQuery.data ?? []).length === 0 ? (
              <p className="text-[11px] font-semibold text-amber-600">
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
              className="bg-sky-700 text-white hover:bg-sky-800"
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
            <DialogTitle className="text-base font-semibold text-slate-900">
              Tolak SPK {project.projectCode}
            </DialogTitle>
            <DialogDescription className="text-xs">
              Alasan penolakan wajib diisi minimal 3 karakter agar Sales dapat
              merevisi pengajuan SPK.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="reject-spk-reason" className="text-xs font-semibold">
              Alasan Penolakan <span className="text-rose-600">*</span>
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
              <p className="text-[11px] font-semibold text-rose-600">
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
              className="bg-rose-600 text-white hover:bg-rose-700"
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
