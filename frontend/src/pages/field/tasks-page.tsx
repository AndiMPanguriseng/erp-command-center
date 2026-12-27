import {
  Briefcase,
  CalendarClock,
  Check,
  CheckSquare,
  ChevronRight,
  Clock,
  Loader2,
  MapPin,
  Navigation,
  Phone,
  ReceiptText,
  RefreshCw,
  Sparkles,
  Wrench,
} from 'lucide-react'
import { type FormEvent, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import {
  DailyDispatchSummary,
  getDeadlineMeta,
  isTaskActive,
} from '@/components/field/daily-dispatch-summary'
import { PhotoUploadField } from '@/components/field/photo-upload-field'
import { FieldError } from '@/components/forms/field-error'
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
import { formatDate } from '@/lib/format'
import { FIELD_NOTE_QUICK_TAGS } from '@/lib/mep-presets'
import {
  PROJECT_STATUS_BADGES,
  PROJECT_STATUS_LABELS,
  SERVICE_TYPE_BADGES,
  SERVICE_TYPE_LABELS,
} from '@/lib/status'
import { uploadToBucket } from '@/lib/upload'
import { cn } from '@/lib/utils'
import type { FieldTask } from '@/types/field'

const PROGRESS_PRESETS = [25, 50, 75, 100] as const
const MAX_NOTES_LENGTH = 2000

const COMPLETION_PHOTO_WARNING =
  'Foto hasil pekerjaan (After) wajib diunggah saat progres mencapai 100%'

function clampProgress(value: number): number {
  if (!Number.isFinite(value)) {
    return 0
  }
  return Math.min(100, Math.max(0, Math.round(value)))
}

function getDeadlineTimestamp(deadline: string | null): number {
  if (!deadline) {
    return Number.POSITIVE_INFINITY
  }
  const time = new Date(deadline).getTime()
  return Number.isNaN(time) ? Number.POSITIVE_INFINITY : time
}

function buildGoogleMapsUrl(task: FieldTask): string | null {
  const { latitude, longitude, locationAddress } = task
  if (
    typeof latitude === 'number' &&
    typeof longitude === 'number' &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180
  ) {
    return `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`
  }

  const trimmedAddress = locationAddress?.trim()
  if (trimmedAddress) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(trimmedAddress)}`
  }

  return null
}

function sanitizePhoneNumber(rawPhone: string | null | undefined): string | null {
  if (!rawPhone) {
    return null
  }
  const stripped = rawPhone.trim().replace(/[^\d+]/g, '')
  const normalized = stripped.startsWith('+')
    ? `+${stripped.slice(1).replace(/\+/g, '')}`
    : stripped.replace(/\+/g, '')

  const digitCount = normalized.replace(/\D/g, '').length
  if (digitCount < 3 || normalized.length > 20) {
    return null
  }
  return normalized
}

export function TasksPage() {
  const { data: tasks, isPending, refetch } = useFieldTasks()
  const [openLog, setOpenLog] = useState(false)
  const [selectedTask, setSelectedTask] = useState<FieldTask | null>(null)
  const [progress, setProgress] = useState(0)
  const [notes, setNotes] = useState('')
  const [checkedItemIds, setCheckedItemIds] = useState<string[]>([])
  const [beforePhoto, setBeforePhoto] = useState<File | null>(null)
  const [afterPhoto, setAfterPhoto] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [submitAttempted, setSubmitAttempted] = useState(false)
  const createLog = useCreateProjectLog()

  const { activeTasks, completedTasks } = useMemo(() => {
    const allTasks = tasks ?? []
    const active = allTasks
      .filter(isTaskActive)
      .sort((a, b) => {
        const diff =
          getDeadlineTimestamp(a.deadline) - getDeadlineTimestamp(b.deadline)
        if (diff !== 0) {
          return diff
        }
        return a.projectCode.localeCompare(b.projectCode)
      })

    const completed = allTasks
      .filter((task) => !isTaskActive(task))
      .sort((a, b) => {
        const diff =
          getDeadlineTimestamp(b.deadline) - getDeadlineTimestamp(a.deadline)
        if (diff !== 0) {
          return diff
        }
        return a.projectCode.localeCompare(b.projectCode)
      })

    return { activeTasks: active, completedTasks: completed }
  }, [tasks])

  const sortedChecklistItems = useMemo(() => {
    if (!selectedTask) {
      return []
    }
    return [...selectedTask.checklistItems].sort(
      (a, b) => a.sortOrder - b.sortOrder,
    )
  }, [selectedTask])

  const checkedSet = useMemo(() => new Set(checkedItemIds), [checkedItemIds])

  const totalChecklistCount = sortedChecklistItems.length
  const checkedChecklistCount = useMemo(() => {
    if (totalChecklistCount === 0) {
      return 0
    }
    return sortedChecklistItems.filter((item) => checkedSet.has(item.id)).length
  }, [sortedChecklistItems, checkedSet, totalChecklistCount])

  const suggestedProgress =
    totalChecklistCount > 0
      ? clampProgress((checkedChecklistCount / totalChecklistCount) * 100)
      : null

  const isCompletionProgress = progress >= 100
  const isCompletionPhotoMissing = isCompletionProgress && !afterPhoto
  const isBusy = isUploading || createLog.isPending

  const trimmedNotes = notes.trim()
  const notesError =
    submitAttempted && !trimmedNotes
      ? 'Catatan lapangan wajib diisi sebelum menyimpan progres.'
      : trimmedNotes.length > MAX_NOTES_LENGTH
        ? `Catatan lapangan maksimal ${MAX_NOTES_LENGTH} karakter.`
        : null

  const afterPhotoError = isCompletionPhotoMissing
    ? COMPLETION_PHOTO_WARNING
    : null

  const handleSelectTask = (task: FieldTask) => {
    setSelectedTask(task)
    setProgress(clampProgress(task.progressPercent))
    setNotes('')
    setCheckedItemIds(
      task.checklistItems
        .filter((item) => item.isChecked)
        .map((item) => item.id),
    )
    setBeforePhoto(null)
    setAfterPhoto(null)
    setSubmitAttempted(false)
    setOpenLog(true)
  }

  const handleSheetOpenChange = (nextOpen: boolean) => {
    setOpenLog(nextOpen)
    if (!nextOpen) {
      setBeforePhoto(null)
      setAfterPhoto(null)
      setSubmitAttempted(false)
    }
  }

  const handleToggleChecklist = (itemId: string) => {
    if (isBusy) {
      return
    }
    setCheckedItemIds((prev) =>
      prev.includes(itemId)
        ? prev.filter((id) => id !== itemId)
        : [...prev, itemId],
    )
  }

  const handleAppendQuickTag = (tag: string) => {
    if (isBusy) {
      return
    }
    setNotes((prev) => {
      const current = prev.trim()
      if (!current) {
        return tag
      }
      if (current.toLowerCase().includes(tag.toLowerCase())) {
        return prev
      }
      return `${current}. ${tag}`
    })
  }

  const handleSubmitLog = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!selectedTask) {
      return
    }

    setSubmitAttempted(true)

    if (!trimmedNotes) {
      toast.error('Catatan lapangan wajib diisi')
      return
    }

    if (trimmedNotes.length > MAX_NOTES_LENGTH) {
      toast.error(`Catatan lapangan maksimal ${MAX_NOTES_LENGTH} karakter`)
      return
    }

    if (isCompletionPhotoMissing) {
      toast.error(COMPLETION_PHOTO_WARNING)
      return
    }

    let beforePhotoUrl: string | null = null
    let afterPhotoUrl: string | null = null

    if (beforePhoto || afterPhoto) {
      setIsUploading(true)
      try {
        if (beforePhoto) {
          beforePhotoUrl = await uploadToBucket('progress', beforePhoto)
        }
        if (afterPhoto) {
          afterPhotoUrl = await uploadToBucket('progress', afterPhoto)
        }
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : 'Gagal mengunggah foto progres',
        )
        return
      } finally {
        setIsUploading(false)
      }
    }

    try {
      await createLog.mutateAsync({
        projectId: selectedTask.projectId,
        progressPercent: clampProgress(progress),
        notes: trimmedNotes,
        beforePhotoUrl,
        photoUrl: afterPhotoUrl,
        ...(totalChecklistCount > 0 ? { checkedItemIds } : {}),
      })
      toast.success('Progres & checklist berhasil dicatat')
      setBeforePhoto(null)
      setAfterPhoto(null)
      setNotes('')
      setSubmitAttempted(false)
      setOpenLog(false)
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Gagal mencatat progres'))
    }
  }

  const renderTaskCard = (task: FieldTask) => {
    const expenseShortcutUrl = `/field/expenses?projectId=${encodeURIComponent(task.projectId)}`
    const mapsUrl = buildGoogleMapsUrl(task)
    const sanitizedPhone = sanitizePhoneNumber(task.clientPhone)
    const deadlineMeta = isTaskActive(task)
      ? getDeadlineMeta(task.deadline)
      : null
    const isCompleted = task.status === 'COMPLETED' || task.progressPercent >= 100
    const checklistDone =
      task.checklistSummary.total > 0 &&
      task.checklistSummary.completed >= task.checklistSummary.total

    return (
      <Card
        key={task.id}
        className={cn(
          'cursor-pointer border-slate-200/90 bg-white shadow-xs transition-colors hover:border-sky-300',
          isCompleted && 'bg-slate-50/60',
        )}
        onClick={() => handleSelectTask(task)}
      >
        <CardHeader className="space-y-1.5 px-4 pt-4 pb-2">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-mono text-xs font-semibold text-sky-700">
                {task.projectCode}
              </span>
              <span
                className={cn(
                  'rounded-md border px-2 py-0.5 text-[10px] font-semibold',
                  SERVICE_TYPE_BADGES[task.serviceType],
                )}
              >
                {SERVICE_TYPE_LABELS[task.serviceType]}
              </span>
            </div>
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
          <p className="text-xs font-medium text-slate-600">{task.clientName}</p>
        </CardHeader>

        <CardContent className="space-y-3 px-4 py-2">
          {task.unitSummary ? (
            <div className="flex items-start gap-2 rounded-lg border border-slate-200/80 bg-slate-50 px-2.5 py-2">
              <Wrench className="mt-0.5 size-3.5 shrink-0 text-sky-700" />
              <p className="line-clamp-2 text-xs font-medium text-slate-700">
                {task.unitSummary}
              </p>
            </div>
          ) : null}

          <div className="space-y-1.5">
            <div className="flex items-start gap-2">
              <MapPin className="mt-0.5 size-3.5 shrink-0 text-slate-400" />
              <p className="line-clamp-2 text-xs text-slate-500">
                {task.locationAddress ?? 'Lokasi belum ditentukan'}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1.5 text-slate-600">
                <CalendarClock className="size-3.5 shrink-0 text-slate-400" />
                <span className="tabular-nums">
                  {task.deadline
                    ? `Tenggat: ${formatDate(task.deadline)}`
                    : 'Tenggat belum diatur'}
                </span>
              </div>

              {deadlineMeta ? (
                <span
                  className={cn(
                    'rounded-md border px-1.5 py-0.5 text-[10px] font-semibold tabular-nums',
                    deadlineMeta.tone === 'danger'
                      ? 'border-rose-200 bg-rose-50 text-rose-700'
                      : deadlineMeta.tone === 'warning'
                        ? 'border-amber-200 bg-amber-50 text-amber-800'
                        : 'border-sky-200 bg-sky-50 text-sky-800',
                  )}
                >
                  {deadlineMeta.label}
                </span>
              ) : null}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-3 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <Clock className="size-3.5 text-slate-400" />
                  <span>Progres</span>
                </span>
                <span
                  className={cn(
                    'inline-flex items-center gap-1 font-medium tabular-nums',
                    checklistDone ? 'text-emerald-700' : 'text-slate-600',
                  )}
                >
                  <CheckSquare className="size-3.5" />
                  {task.checklistSummary.completed}/{task.checklistSummary.total}{' '}
                  item
                </span>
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
                    : 'bg-sky-600',
                )}
                style={{ width: `${clampProgress(task.progressPercent)}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-0.5">
            {mapsUrl ? (
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className={cn(
                  buttonVariants({ variant: 'outline', size: 'sm' }),
                  'min-h-10 w-full justify-start gap-1.5 border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 hover:border-sky-300 hover:bg-sky-50/60 hover:text-sky-800',
                )}
              >
                <Navigation className="size-3.5 shrink-0 text-sky-700" />
                <span className="truncate">Buka Maps</span>
              </a>
            ) : (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled
                onClick={(e) => e.stopPropagation()}
                className="min-h-10 w-full justify-start gap-1.5 px-2.5 text-xs"
              >
                <Navigation className="size-3.5 shrink-0" />
                <span className="truncate">Lokasi N/A</span>
              </Button>
            )}

            {sanitizedPhone ? (
              <a
                href={`tel:${sanitizedPhone}`}
                onClick={(e) => e.stopPropagation()}
                title={`Hubungi ${task.clientContactPerson} (${sanitizedPhone})`}
                className={cn(
                  buttonVariants({ variant: 'outline', size: 'sm' }),
                  'min-h-10 w-full justify-start gap-1.5 border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/60 hover:text-emerald-800',
                )}
              >
                <Phone className="size-3.5 shrink-0 text-emerald-600" />
                <span className="min-w-0 truncate">
                  PIC: {task.clientContactPerson || 'Hubungi'}
                </span>
              </a>
            ) : (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled
                onClick={(e) => e.stopPropagation()}
                className="min-h-10 w-full justify-start gap-1.5 px-2.5 text-xs"
              >
                <Phone className="size-3.5 shrink-0" />
                <span className="truncate">
                  {task.clientContactPerson || 'Kontak N/A'}
                </span>
              </Button>
            )}
          </div>
        </CardContent>

        <CardFooter className="flex items-center gap-2 border-t border-slate-100 bg-slate-50/60 px-4 py-3">
          <Button
            type="button"
            className="min-h-10 flex-1 bg-sky-700 text-white hover:bg-sky-800"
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
              'min-h-10 shrink-0 bg-white px-3 text-slate-700 hover:border-sky-300 hover:text-sky-800',
            )}
          >
            <ReceiptText className="mr-1.5 h-4 w-4 text-sky-700" />
            Klaim Biaya
          </Link>
        </CardFooter>
      </Card>
    )
  }

  if (isPending) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-sky-600" />
        <p className="mt-2 text-sm text-slate-500">Memuat tugas lapangan...</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold tracking-tight text-slate-900">
            Tugas Saya
          </h1>
          <p className="text-xs text-slate-500">
            Dispatch harian SPK MEP/HVAC & pencatatan progres lapangan.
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

      <DailyDispatchSummary
        tasks={tasks ?? []}
        onSelectTask={handleSelectTask}
      />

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
        <div className="space-y-5">
          {activeTasks.length > 0 ? (
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-semibold tracking-wider uppercase text-slate-500">
                  Prioritas SPK Aktif ({activeTasks.length})
                </h2>
                <span className="text-[11px] text-slate-400">
                  Urut tenggat terdekat
                </span>
              </div>
              <div className="space-y-3">
                {activeTasks.map((task) => renderTaskCard(task))}
              </div>
            </section>
          ) : null}

          {completedTasks.length > 0 ? (
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-semibold tracking-wider uppercase text-slate-500">
                  SPK Selesai ({completedTasks.length})
                </h2>
              </div>
              <div className="space-y-3">
                {completedTasks.map((task) => renderTaskCard(task))}
              </div>
            </section>
          ) : null}
        </div>
      )}

      <Sheet open={openLog} onOpenChange={handleSheetOpenChange}>
        <SheetContent
          side="bottom"
          className="mx-auto flex max-h-[92dvh] w-full max-w-md flex-col gap-0 overflow-hidden rounded-t-2xl bg-white p-0"
        >
          <SheetHeader className="shrink-0 border-b border-slate-100 bg-white px-4 pt-4 pb-3 pr-12">
            <SheetTitle className="text-base font-semibold text-slate-900">
              Update Progres Lapangan
            </SheetTitle>
            <SheetDescription className="text-xs text-slate-500">
              {selectedTask
                ? `${selectedTask.projectCode} — ${selectedTask.title}`
                : 'Perbarui checklist teknis, progres, dan foto before/after.'}
            </SheetDescription>
          </SheetHeader>

          <form
            onSubmit={handleSubmitLog}
            className="flex min-h-0 flex-1 flex-col"
            noValidate
          >
            <div className="flex-1 space-y-5 overflow-y-auto px-4 py-4">
              {selectedTask ? (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={cn(
                          'rounded border px-1.5 py-0.5 text-[10px] font-semibold',
                          SERVICE_TYPE_BADGES[selectedTask.serviceType],
                        )}
                      >
                        {SERVICE_TYPE_LABELS[selectedTask.serviceType]}
                      </span>
                    </div>
                    <p className="truncate text-xs font-semibold text-slate-900">
                      {selectedTask.clientName}
                    </p>
                    <p className="truncate text-[11px] text-slate-500">
                      {selectedTask.unitSummary ||
                        selectedTask.locationAddress ||
                        'Lokasi belum ditentukan'}
                    </p>
                  </div>
                  <Link
                    to={`/field/expenses?projectId=${encodeURIComponent(selectedTask.projectId)}`}
                    onClick={() => handleSheetOpenChange(false)}
                    className={cn(
                      buttonVariants({ variant: 'outline', size: 'sm' }),
                      'min-h-10 shrink-0 border-sky-200 bg-white px-3 text-xs font-semibold text-sky-700 hover:bg-sky-50',
                    )}
                  >
                    <ReceiptText className="mr-1.5 h-3.5 w-3.5" />
                    Klaim Biaya
                  </Link>
                </div>
              ) : null}

              {totalChecklistCount > 0 ? (
                <div className="space-y-2.5 rounded-xl border border-slate-200 bg-white p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <CheckSquare className="size-4 text-sky-700" />
                      <span className="text-sm font-semibold text-slate-900">
                        Checklist Teknis MEP/HVAC
                      </span>
                    </div>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold tabular-nums text-slate-700">
                      {checkedChecklistCount}/{totalChecklistCount}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    {sortedChecklistItems.map((item) => {
                      const isChecked = checkedSet.has(item.id)
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="checkbox"
                          aria-checked={isChecked}
                          disabled={isBusy}
                          onClick={() => handleToggleChecklist(item.id)}
                          className={cn(
                            'flex min-h-11 w-full items-start gap-2.5 rounded-lg border px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-sky-500/30 disabled:opacity-50',
                            isChecked
                              ? 'border-sky-200 bg-sky-50/70'
                              : 'border-slate-200 bg-white hover:bg-slate-50',
                          )}
                        >
                          <span
                            aria-hidden="true"
                            className={cn(
                              'mt-0.5 flex size-5 shrink-0 items-center justify-center rounded border transition-colors',
                              isChecked
                                ? 'border-sky-700 bg-sky-700 text-white'
                                : 'border-slate-300 bg-white text-transparent',
                            )}
                          >
                            <Check className="size-3.5 stroke-[2.5]" />
                          </span>
                          <div className="min-w-0 flex-1">
                            {item.unitTag ? (
                              <span className="mb-0.5 inline-block rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-600">
                                {item.unitTag}
                              </span>
                            ) : null}
                            <p
                              className={cn(
                                'text-xs leading-snug',
                                isChecked
                                  ? 'font-medium text-slate-900'
                                  : 'text-slate-700',
                              )}
                            >
                              {item.label}
                            </p>
                          </div>
                        </button>
                      )
                    })}
                  </div>

                  {suggestedProgress !== null ? (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-sky-200/80 bg-sky-50/60 px-3 py-2">
                      <div className="flex items-center gap-1.5 text-xs text-sky-900">
                        <Sparkles className="size-3.5 shrink-0 text-sky-700" />
                        <span>
                          Saran progres:{' '}
                          <strong className="tabular-nums">
                            {suggestedProgress}%
                          </strong>
                        </span>
                      </div>
                      {suggestedProgress !== progress ? (
                        <Button
                          type="button"
                          size="sm"
                          disabled={isBusy}
                          onClick={() => setProgress(suggestedProgress)}
                          className="h-8 bg-sky-700 px-2.5 text-xs font-semibold text-white hover:bg-sky-800"
                        >
                          Pakai saran {suggestedProgress}%
                        </Button>
                      ) : (
                        <span className="text-[11px] font-semibold text-emerald-700">
                          Sesuai checklist
                        </span>
                      )}
                    </div>
                  ) : null}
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
                          : 'text-sky-700',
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
                    step={1}
                    value={progress}
                    onChange={(e) => setProgress(Number(e.target.value))}
                    disabled={isBusy}
                    aria-label="Persentase progres pekerjaan"
                    className="h-3 w-full cursor-pointer appearance-none rounded-full bg-slate-200 accent-sky-600"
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
                          'min-h-10 rounded-lg border text-sm font-semibold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-sky-500/30 disabled:opacity-50',
                          isActive
                            ? preset === 100
                              ? 'border-emerald-600 bg-emerald-600 text-white shadow-xs'
                              : 'border-sky-700 bg-sky-700 text-white shadow-xs'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-sky-300 hover:bg-sky-50/50',
                        )}
                      >
                        {preset}%
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="progress-notes"
                  className="text-sm font-medium text-slate-900"
                >
                  Catatan Lapangan <span className="text-rose-600">*</span>
                </Label>

                <div className="space-y-1.5">
                  <p className="text-[11px] font-medium text-slate-500">
                    Tag cepat (ketuk untuk menambah):
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {FIELD_NOTE_QUICK_TAGS.map((tag) => {
                      const alreadyIncluded = notes
                        .toLowerCase()
                        .includes(tag.toLowerCase())
                      return (
                        <button
                          key={tag}
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleAppendQuickTag(tag)}
                          className={cn(
                            'rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/30 disabled:opacity-50',
                            alreadyIncluded
                              ? 'border-sky-300 bg-sky-50 text-sky-800'
                              : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-sky-300 hover:bg-sky-50/60',
                          )}
                        >
                          + {tag}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <Textarea
                  id="progress-notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  disabled={isBusy}
                  rows={3}
                  aria-invalid={Boolean(notesError)}
                  aria-describedby={
                    notesError ? 'progress-notes-error' : undefined
                  }
                  placeholder="Ceritakan kondisi unit, hasil uji, atau kendala lapangan..."
                  className={cn(
                    'bg-white',
                    notesError && 'border-rose-300 focus-visible:ring-rose-500/30',
                  )}
                />
                <FieldError id="progress-notes-error" message={notesError} />
              </div>

              <div className="space-y-4">
                <PhotoUploadField
                  id="progress-before-photo"
                  label="Foto Kondisi Awal (Before)"
                  file={beforePhoto}
                  onChange={setBeforePhoto}
                  disabled={isBusy}
                  required={false}
                  requiredBadge="Opsional"
                  emptyTitle="Ambil atau Pilih Foto Kondisi Awal"
                />

                <div className="space-y-2">
                  <PhotoUploadField
                    id="progress-after-photo"
                    label="Foto Hasil Pekerjaan (After)"
                    file={afterPhoto}
                    onChange={setAfterPhoto}
                    disabled={isBusy}
                    required={isCompletionProgress}
                    requiredBadge={
                      isCompletionProgress ? 'Wajib untuk 100%' : 'Opsional'
                    }
                    emptyTitle={
                      isCompletionProgress
                        ? 'Unggah Foto Bukti Penyelesaian (After)'
                        : 'Ambil atau Pilih Foto Hasil Pekerjaan'
                    }
                  />
                  <FieldError
                    id="progress-after-photo-error"
                    message={afterPhotoError}
                  />
                </div>
              </div>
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
                  disabled={isBusy}
                  className="h-12 min-h-12 flex-1 bg-sky-700 text-sm font-semibold text-white hover:bg-sky-800"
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
