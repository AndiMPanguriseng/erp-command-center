import {
  Briefcase,
  ChevronRight,
  Clock,
  Loader2,
  MapPin,
  ReceiptText,
  RefreshCw,
} from 'lucide-react'
import { type FormEvent, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { PhotoUploadField } from '@/components/field/photo-upload-field'
import { Button, buttonVariants } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Textarea } from '@/components/ui/textarea'
import { useCreateProjectLog, useFieldTasks } from '@/hooks/use-field'
import { getApiErrorMessage } from '@/lib/api'
import {
  PROJECT_STATUS_BADGES,
  PROJECT_STATUS_LABELS,
} from '@/lib/status'
import { uploadToBucket } from '@/lib/upload'
import { cn } from '@/lib/utils'
import type { FieldTask } from '@/types/field'

const PROGRESS_PRESETS = [25, 50, 75, 100] as const

const COMPLETION_PHOTO_WARNING =
  'Foto bukti penyelesaian wajib diunggah saat progres mencapai 100%'

function clampProgress(value: number): number {
  if (!Number.isFinite(value)) {
    return 0
  }
  return Math.min(100, Math.max(0, Math.round(value)))
}

export function TasksPage() {
  const { data: tasks, isPending, refetch } = useFieldTasks()
  const [openLog, setOpenLog] = useState(false)
  const [selectedTask, setSelectedTask] = useState<FieldTask | null>(null)
  const [progress, setProgress] = useState(0)
  const [notes, setNotes] = useState('')
  const [photo, setPhoto] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const createLog = useCreateProjectLog()

  const isCompletionProgress = progress >= 100
  const isCompletionPhotoMissing = isCompletionProgress && !photo
  const isBusy = isUploading || createLog.isPending

  const handleSelectTask = (task: FieldTask) => {
    setSelectedTask(task)
    setProgress(clampProgress(task.progressPercent))
    setNotes('')
    setPhoto(null)
    setOpenLog(true)
  }

  const handleSheetOpenChange = (nextOpen: boolean) => {
    setOpenLog(nextOpen)
    if (!nextOpen) {
      setPhoto(null)
    }
  }

  const handleSubmitLog = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!selectedTask) {
      return
    }

    const trimmedNotes = notes.trim()
    if (!trimmedNotes) {
      toast.error('Catatan lapangan wajib diisi')
      return
    }

    if (isCompletionPhotoMissing) {
      toast.error(COMPLETION_PHOTO_WARNING)
      return
    }

    let photoUrl: string | null = null
    if (photo) {
      setIsUploading(true)
      try {
        photoUrl = await uploadToBucket('progress', photo)
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : 'Gagal mengunggah foto progres',
        )
        setIsUploading(false)
        return
      }
      setIsUploading(false)
    }

    try {
      await createLog.mutateAsync({
        projectId: selectedTask.projectId,
        progressPercent: clampProgress(progress),
        notes: trimmedNotes,
        photoUrl,
      })
      toast.success('Progres berhasil dicatat')
      setPhoto(null)
      setOpenLog(false)
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Gagal mencatat progres'))
    }
  }

  if (isPending) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
        <p className="mt-2 text-sm text-slate-500">Memuat tugas lapangan...</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-slate-900">Tugas Saya</h1>
          <p className="text-xs text-slate-500">
            Daftar SPK yang ditugaskan dan catatan progres lapangan.
          </p>
        </div>
        <Button
          onClick={() => refetch()}
          variant="outline"
          size="sm"
          className="min-h-9 shrink-0 bg-white"
        >
          <RefreshCw className="mr-1.5 h-4 w-4" />
          Segarkan
        </Button>
      </div>

      {!tasks || tasks.length === 0 ? (
        <Card className="border-dashed bg-white">
          <CardContent className="flex flex-col items-center justify-center py-10 text-center">
            <Briefcase className="mx-auto h-8 w-8 text-slate-400" />
            <h3 className="mt-2 text-sm font-semibold text-slate-900">
              Tidak ada tugas
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Belum ada SPK yang ditugaskan kepada Anda.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => {
            const expenseShortcutUrl = `/field/expenses?projectId=${encodeURIComponent(task.projectId)}`

            return (
              <Card
                key={task.id}
                className="cursor-pointer border-slate-200 bg-white transition-colors hover:border-indigo-200"
                onClick={() => handleSelectTask(task)}
              >
                <CardHeader className="space-y-1 px-4 pt-4 pb-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-indigo-600">
                      {task.projectCode}
                    </span>
                    <span
                      className={cn(
                        'shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                        PROJECT_STATUS_BADGES[task.status],
                      )}
                    >
                      {PROJECT_STATUS_LABELS[task.status]}
                    </span>
                  </div>
                  <CardTitle className="text-base font-semibold leading-snug text-slate-900">
                    {task.title}
                  </CardTitle>
                  <p className="text-xs text-slate-500">{task.clientName}</p>
                </CardHeader>

                <CardContent className="space-y-2.5 px-4 py-2">
                  <div className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <p className="line-clamp-2 text-xs text-slate-500">
                      {task.locationAddress ?? 'Lokasi belum ditentukan'}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-xs text-slate-500">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        <span>Progres Lapangan</span>
                      </div>
                      <span className="text-sm font-bold tabular-nums text-slate-900">
                        {task.progressPercent}%
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                      <div
                        className={cn(
                          'h-2 rounded-full transition-all',
                          task.progressPercent >= 100
                            ? 'bg-emerald-600'
                            : 'bg-indigo-600',
                        )}
                        style={{ width: `${clampProgress(task.progressPercent)}%` }}
                      />
                    </div>
                  </div>
                </CardContent>

                <CardFooter className="flex items-center gap-2 border-t border-slate-100 bg-slate-50/50 px-4 py-3">
                  <Button
                    type="button"
                    className="min-h-10 flex-1 bg-indigo-600 text-white hover:bg-indigo-700"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleSelectTask(task)
                    }}
                  >
                    Catat Progres
                    <ChevronRight className="ml-1 h-4 w-4" />
                  </Button>
                  <Link
                    to={expenseShortcutUrl}
                    onClick={(e) => e.stopPropagation()}
                    className={cn(
                      buttonVariants({ variant: 'outline' }),
                      'min-h-10 shrink-0 bg-white px-3 text-slate-700',
                    )}
                  >
                    <ReceiptText className="mr-1.5 h-4 w-4 text-indigo-600" />
                    Klaim Biaya
                  </Link>
                </CardFooter>
              </Card>
            )
          })}
        </div>
      )}

      <Sheet open={openLog} onOpenChange={handleSheetOpenChange}>
        <SheetContent
          side="bottom"
          className="mx-auto flex max-h-[92dvh] w-full max-w-md flex-col gap-0 overflow-hidden rounded-t-2xl bg-white p-0"
        >
          <SheetHeader className="shrink-0 border-b border-slate-100 px-4 pt-4 pb-3 pr-12">
            <SheetTitle className="text-base font-semibold text-slate-900">
              Catat Progres Lapangan
            </SheetTitle>
            <SheetDescription className="text-xs text-slate-500">
              {selectedTask
                ? `${selectedTask.projectCode} — ${selectedTask.title}`
                : 'Perbarui persentase progres dan unggah foto dokumentasi.'}
            </SheetDescription>
          </SheetHeader>

          <form
            onSubmit={handleSubmitLog}
            className="flex min-h-0 flex-1 flex-col"
          >
            <div className="flex-1 space-y-5 overflow-y-auto px-4 py-4">
              {selectedTask ? (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-slate-900">
                      {selectedTask.clientName}
                    </p>
                    <p className="truncate text-[11px] text-slate-500">
                      {selectedTask.locationAddress ?? 'Lokasi belum ditentukan'}
                    </p>
                  </div>
                  <Link
                    to={`/field/expenses?projectId=${encodeURIComponent(selectedTask.projectId)}`}
                    onClick={() => handleSheetOpenChange(false)}
                    className={cn(
                      buttonVariants({ variant: 'outline', size: 'sm' }),
                      'min-h-10 shrink-0 bg-white px-3 text-xs font-semibold text-indigo-700 border-indigo-200 hover:bg-indigo-50',
                    )}
                  >
                    <ReceiptText className="mr-1.5 h-3.5 w-3.5" />
                    Ajukan Klaim Biaya
                  </Link>
                </div>
              ) : null}

              <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                <div className="flex items-baseline justify-between gap-2">
                  <Label
                    htmlFor="progress-slider"
                    className="text-sm font-medium text-slate-900"
                  >
                    Progres Pekerjaan
                  </Label>
                  <div className="flex items-baseline gap-2">
                    {selectedTask ? (
                      <span className="text-[11px] tabular-nums text-slate-500">
                        Sebelumnya {selectedTask.progressPercent}%
                      </span>
                    ) : null}
                    <span
                      className={cn(
                        'text-3xl font-bold tracking-tight tabular-nums',
                        isCompletionProgress
                          ? 'text-emerald-600'
                          : 'text-indigo-600',
                      )}
                    >
                      {progress}%
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <input
                    id="progress-slider"
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={progress}
                    onChange={(e) => setProgress(Number(e.target.value))}
                    disabled={isBusy}
                    aria-label="Persentase progres pekerjaan"
                    className="h-3 w-full cursor-pointer appearance-none rounded-full bg-slate-200 accent-indigo-600"
                  />
                  <div className="flex justify-between text-[11px] font-medium tabular-nums text-slate-400">
                    <span>0%</span>
                    <span>25%</span>
                    <span>50%</span>
                    <span>75%</span>
                    <span>100%</span>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2 pt-1">
                  {PROGRESS_PRESETS.map((preset) => {
                    const isActive = progress === preset
                    return (
                      <button
                        key={preset}
                        type="button"
                        disabled={isBusy}
                        onClick={() => setProgress(preset)}
                        className={cn(
                          'min-h-10 rounded-lg border text-sm font-semibold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-indigo-500/30 disabled:opacity-50',
                          isActive
                            ? preset === 100
                              ? 'border-emerald-600 bg-emerald-600 text-white shadow-xs'
                              : 'border-indigo-600 bg-indigo-600 text-white shadow-xs'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/50',
                        )}
                      >
                        {preset}%
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="progress-notes"
                  className="text-sm font-medium text-slate-900"
                >
                  Catatan Lapangan <span className="text-rose-600">*</span>
                </Label>
                <Textarea
                  id="progress-notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  disabled={isBusy}
                  rows={3}
                  placeholder="Ceritakan kondisi lapangan, kendala, atau hasil pemasangan saat ini..."
                />
              </div>

              <PhotoUploadField
                id="progress-photo"
                label="Foto Progres"
                file={photo}
                onChange={setPhoto}
                disabled={isBusy}
                required={isCompletionProgress}
                requiredBadge={
                  isCompletionProgress ? 'Wajib untuk 100%' : 'Opsional'
                }
                errorMessage={
                  isCompletionPhotoMissing ? COMPLETION_PHOTO_WARNING : null
                }
                emptyTitle={
                  isCompletionProgress
                    ? 'Unggah Foto Bukti Penyelesaian'
                    : 'Ambil atau Pilih Foto Progres'
                }
              />
            </div>

            <div className="shrink-0 border-t border-slate-200 bg-white px-4 py-3">
              <div className="flex items-center gap-2.5">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleSheetOpenChange(false)}
                  disabled={isBusy}
                  className="h-12 min-h-12 shrink-0 px-4"
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  disabled={
                    isBusy || !notes.trim() || isCompletionPhotoMissing
                  }
                  className="h-12 min-h-12 flex-1 bg-indigo-600 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  {isUploading
                    ? 'Mengunggah Foto...'
                    : createLog.isPending
                      ? 'Menyimpan...'
                      : 'Simpan Progres'}
                </Button>
              </div>
            </div>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  )
}
