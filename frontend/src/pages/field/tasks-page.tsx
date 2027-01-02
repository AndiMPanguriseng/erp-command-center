import {
  Briefcase,
  CalendarClock,
  Check,
  CheckSquare,
  ChevronRight,
  ClipboardCheck,
  Loader2,
  MapPin,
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
import { Button } from '@/components/ui/button'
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

function sanitizePhoneNumber(
  rawPhone: string | null | undefined,
): string | null {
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
  const { data: tasks, isPending, isFetching, refetch } = useFieldTasks()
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

  const renderActiveTaskCard = (task: FieldTask) => {
    const mapsUrl = buildGoogleMapsUrl(task)
    const sanitizedPhone = sanitizePhoneNumber(task.clientPhone)
    const deadlineMeta = getDeadlineMeta(task.deadline)
    const pct = clampProgress(task.progressPercent)
    const isPm = task.serviceType === 'PREVENTIVE_MAINTENANCE'

    return (
      <article
        key={task.id}
        className="mobile-glass flex flex-col gap-3 rounded-3xl p-4"
      >
        {/* Top Code & Service Badge Row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className="rounded-full bg-slate-100 px-2.5 py-1 font-mono text-xs font-bold text-ink-primary">
              {task.projectCode}
            </span>
            {deadlineMeta ? (
              <span
                className={cn(
                  'rounded-full px-2 py-0.5 text-[10px] font-extrabold tabular-nums',
                  deadlineMeta.tone === 'danger'
                    ? 'bg-rose-100 text-rose-900'
                    : deadlineMeta.tone === 'warning'
                      ? 'bg-amber-100 text-amber-900'
                      : 'bg-slate-100 text-ink-secondary',
                )}
              >
                {deadlineMeta.label}
              </span>
            ) : null}
          </div>
          <span
            className={cn(
              'rounded-full px-2.5 py-1 text-[11px] font-bold',
              isPm
                ? 'bg-emerald-100 text-emerald-900'
                : 'bg-sky-100 text-sky-900',
            )}
          >
            {isPm ? 'PM Retainer' : SERVICE_TYPE_LABELS[task.serviceType]}
          </span>
        </div>

        {/* Title, Client & Unit Info */}
        <div>
          <h2 className="text-base leading-snug font-extrabold text-ink-primary">
            {task.title}
          </h2>
          <p className="mt-0.5 text-xs font-semibold text-ink-secondary">
            {task.clientName}
          </p>
          {task.unitSummary ? (
            <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-ink-secondary">
              <Wrench className="size-3.5 shrink-0 text-brand-cyan" />
              <span className="line-clamp-2">{task.unitSummary}</span>
            </p>
          ) : null}
          {task.locationAddress ? (
            <p className="mt-1 flex items-start gap-1.5 text-[11px] text-ink-muted">
              <MapPin className="mt-0.5 size-3.5 shrink-0 text-ink-muted" />
              <span className="line-clamp-1">{task.locationAddress}</span>
            </p>
          ) : null}
        </div>

        {/* Physical Progress & Checklist Strip */}
        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-ink-secondary">
              Progres Fisik
            </span>
            <span className="font-mono font-bold text-brand-cyan tabular-nums">
              {pct}%
              {task.checklistSummary.total > 0
                ? ` • ${task.checklistSummary.completed}/${task.checklistSummary.total} Checklist`
                : ''}
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className={cn(
                'h-full rounded-full transition-all',
                pct >= 100 ? 'bg-sem-success' : 'brand-grad',
              )}
              style={{ width: `${pct}%` }}
            />
          </div>
          {task.deadline ? (
            <div className="mt-1.5 flex items-center justify-between text-[11px] text-ink-muted">
              <span className="inline-flex items-center gap-1 tabular-nums">
                <CalendarClock className="size-3 shrink-0" />
                Tenggat: {formatDate(task.deadline)}
              </span>
              <span
                className={cn(
                  'rounded-full border px-2 py-0.5 text-[10px] font-bold',
                  PROJECT_STATUS_BADGES[task.status],
                )}
              >
                {PROJECT_STATUS_LABELS[task.status]}
              </span>
            </div>
          ) : null}
        </div>

        {/* 2 Large 48px Thumb-Friendly Quick Action Pills */}
        <div className="grid grid-cols-2 gap-2.5 pt-1">
          {mapsUrl ? (
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-12 items-center justify-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3 text-xs font-bold text-sky-900 transition-colors hover:bg-sky-100 active:scale-[0.98]"
            >
              <MapPin className="size-4 shrink-0 text-brand-cyan" />
              <span className="truncate">Buka Google Maps</span>
            </a>
          ) : (
            <button
              type="button"
              disabled
              className="flex h-12 items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-3 text-xs font-bold text-ink-muted opacity-70"
            >
              <MapPin className="size-4 shrink-0" />
              <span className="truncate">Lokasi N/A</span>
            </button>
          )}

          {sanitizedPhone ? (
            <a
              href={`tel:${sanitizedPhone}`}
              title={`Hubungi ${task.clientContactPerson} (${sanitizedPhone})`}
              className="flex h-12 items-center justify-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 text-xs font-bold text-emerald-900 transition-colors hover:bg-emerald-100 active:scale-[0.98]"
            >
              <Phone className="size-4 shrink-0 text-sem-success" />
              <span className="truncate">Hubungi PIC</span>
            </a>
          ) : (
            <button
              type="button"
              disabled
              className="flex h-12 items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-3 text-xs font-bold text-ink-muted opacity-70"
            >
              <Phone className="size-4 shrink-0" />
              <span className="truncate">Kontak N/A</span>
            </button>
          )}
        </div>

        {/* Primary 48px Gradient Pill CTA */}
        <button
          type="button"
          onClick={() => handleSelectTask(task)}
          className="brand-grad flex h-12 w-full items-center justify-center gap-2 rounded-full text-sm font-bold text-white shadow-cta transition-all hover:opacity-95 focus-visible:ring-2 focus-visible:ring-sky-400/60 focus-visible:outline-none active:scale-[0.99]"
        >
          <ClipboardCheck className="size-[18px] shrink-0" />
          <span>Update Progres &amp; Checklist</span>
        </button>
      </article>
    )
  }

  const renderCompletedTaskCard = (task: FieldTask) => {
    const isPm = task.serviceType === 'PREVENTIVE_MAINTENANCE'
    return (
      <button
        key={task.id}
        type="button"
        onClick={() => handleSelectTask(task)}
        className="mobile-glass flex w-full items-center justify-between gap-3 rounded-3xl p-4 text-left transition-all hover:border-sky-300 active:scale-[0.99]"
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] font-bold text-ink-secondary">
              {task.projectCode}
            </span>
            <span
              className={cn(
                'rounded-full px-2 py-0.5 text-[10px] font-bold',
                isPm
                  ? 'bg-emerald-100 text-emerald-900'
                  : 'bg-sky-100 text-sky-900',
              )}
            >
              {isPm ? 'PM Retainer' : SERVICE_TYPE_LABELS[task.serviceType]}
            </span>
            <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-900 tabular-nums">
              {clampProgress(task.progressPercent)}%
            </span>
          </div>
          <p className="mt-1 truncate text-sm font-bold text-ink-primary">
            {task.title}
          </p>
          <p className="truncate text-[11px] font-medium text-ink-muted">
            {task.clientName}
          </p>
        </div>
        <ChevronRight className="size-5 shrink-0 text-ink-muted" />
      </button>
    )
  }

  if (isPending) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="mobile-glass flex flex-col items-center gap-3 rounded-3xl px-8 py-6">
          <Loader2 className="size-7 animate-spin text-brand-cyan" />
          <p className="text-xs font-semibold text-ink-secondary">
            Memuat tugas lapangan...
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <DailyDispatchSummary
        tasks={tasks ?? []}
        onSelectTask={handleSelectTask}
      />

      {!tasks || tasks.length === 0 ? (
        <div className="mobile-glass flex flex-col items-center justify-center rounded-3xl px-6 py-10 text-center">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-sky-50 text-brand-cyan">
            <Briefcase className="size-6" />
          </div>
          <h3 className="mt-3 text-sm font-extrabold text-ink-primary">
            Belum ada SPK aktif
          </h3>
          <p className="mt-1 text-xs font-medium text-ink-secondary">
            SPK yang ditugaskan kepada Anda akan muncul di sini.
          </p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-4 inline-flex h-11 items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-4 text-xs font-bold text-sky-900 hover:bg-sky-100"
          >
            <RefreshCw
              className={cn('size-3.5', isFetching && 'animate-spin')}
            />
            Muat Ulang
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {activeTasks.length > 0 ? (
            <section className="space-y-3">
              <div className="flex items-center justify-between gap-2 px-1">
                <div>
                  <h2 className="text-xs font-extrabold tracking-wider text-ink-secondary uppercase">
                    SPK Aktif ({activeTasks.length})
                  </h2>
                  <p className="text-[11px] font-medium text-ink-muted">
                    Diurutkan dari tenggat terdekat
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void refetch()}
                  aria-label="Segarkan daftar SPK"
                  className="mobile-glass inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-bold text-ink-secondary transition-colors hover:text-brand-cyan"
                >
                  <RefreshCw
                    className={cn('size-3.5', isFetching && 'animate-spin')}
                  />
                  <span>Segarkan</span>
                </button>
              </div>
              <div className="flex flex-col gap-3.5">
                {activeTasks.map((task) => renderActiveTaskCard(task))}
              </div>
            </section>
          ) : null}

          {completedTasks.length > 0 ? (
            <section className="space-y-2.5">
              <div className="flex items-center justify-between px-1">
                <h2 className="text-xs font-extrabold tracking-wider text-ink-secondary uppercase">
                  SPK Selesai ({completedTasks.length})
                </h2>
              </div>
              <div className="flex flex-col gap-2.5">
                {completedTasks.map((task) => renderCompletedTaskCard(task))}
              </div>
            </section>
          ) : null}
        </div>
      )}

      {/* Frosted Glass Bottom Sheet: Update Progres & Checklist */}
      <Sheet open={openLog} onOpenChange={handleSheetOpenChange}>
        <SheetContent
          side="bottom"
          className="mx-auto flex max-h-[92dvh] w-full max-w-md flex-col gap-0 overflow-hidden rounded-t-3xl border-t border-white/95 bg-white/95 p-0 backdrop-blur-2xl"
        >
          <SheetHeader className="shrink-0 border-b border-slate-200/70 bg-white/80 px-4 pt-4 pb-3 pr-12">
            <p className="font-mono text-[11px] font-bold tracking-wide text-brand-cyan">
              {selectedTask
                ? `${selectedTask.projectCode} • UPDATE PROGRES`
                : 'UPDATE PROGRES'}
            </p>
            <SheetTitle className="text-base font-extrabold text-ink-primary">
              Checklist &amp; Foto Lapangan
            </SheetTitle>
            <SheetDescription className="truncate text-xs font-medium text-ink-secondary">
              {selectedTask
                ? `${selectedTask.title} — ${selectedTask.clientName}`
                : 'Perbarui checklist teknis, progres, dan foto before/after.'}
            </SheetDescription>
          </SheetHeader>

          <form
            onSubmit={handleSubmitLog}
            className="flex min-h-0 flex-1 flex-col"
            noValidate
          >
            <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
              {selectedTask ? (
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/90 p-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-ink-primary">
                      {selectedTask.clientName}
                    </p>
                    <p className="truncate text-[11px] font-medium text-ink-muted">
                      {selectedTask.unitSummary ||
                        selectedTask.locationAddress ||
                        'Lokasi belum ditentukan'}
                    </p>
                  </div>
                  <Link
                    to={`/field/expenses?projectId=${encodeURIComponent(selectedTask.projectId)}`}
                    onClick={() => handleSheetOpenChange(false)}
                    className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3 text-xs font-bold text-sky-900 transition-colors hover:bg-sky-100"
                  >
                    <ReceiptText className="size-3.5 text-brand-cyan" />
                    <span>Klaim Biaya</span>
                  </Link>
                </div>
              ) : null}

              {/* Interactive MEP Checklist (48px tap targets) */}
              {totalChecklistCount > 0 ? (
                <div className="space-y-2.5 rounded-2xl border border-slate-200/80 bg-white/90 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <CheckSquare className="size-4 text-brand-cyan" />
                      <span className="text-xs font-extrabold text-ink-primary">
                        Checklist Teknis MEP/HVAC
                      </span>
                    </div>
                    <span className="rounded-full bg-sky-100 px-2.5 py-0.5 font-mono text-[11px] font-bold text-sky-900 tabular-nums">
                      {checkedChecklistCount}/{totalChecklistCount}
                    </span>
                  </div>

                  <div className="space-y-2">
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
                            'flex min-h-[48px] w-full items-center gap-3 rounded-2xl border px-3 py-2 text-left transition-colors focus-visible:ring-2 focus-visible:ring-sky-400/50 focus-visible:outline-none disabled:opacity-50',
                            isChecked
                              ? 'border-sky-200 bg-sky-50/85'
                              : 'border-slate-200 bg-white hover:bg-slate-50',
                          )}
                        >
                          <span
                            aria-hidden="true"
                            className={cn(
                              'flex size-5 shrink-0 items-center justify-center rounded-md border transition-colors',
                              isChecked
                                ? 'brand-grad border-transparent text-white'
                                : 'border-slate-300 bg-white text-transparent',
                            )}
                          >
                            <Check className="size-3.5 stroke-[2.75]" />
                          </span>
                          <div className="min-w-0 flex-1">
                            {item.unitTag ? (
                              <span className="mb-0.5 inline-block rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-bold text-ink-secondary">
                                {item.unitTag}
                              </span>
                            ) : null}
                            <p
                              className={cn(
                                'text-xs leading-snug',
                                isChecked
                                  ? 'font-bold text-ink-primary'
                                  : 'font-medium text-ink-secondary',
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
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-900">
                        <Sparkles className="size-3.5 shrink-0 text-sem-success" />
                        Saran Progres:{' '}
                        <span className="font-mono tabular-nums">
                          {suggestedProgress}%
                        </span>{' '}
                        (dari checklist)
                      </span>
                      {suggestedProgress !== progress ? (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => setProgress(suggestedProgress)}
                          className="brand-grad inline-flex h-8 items-center rounded-full px-3 text-[11px] font-bold text-white shadow-cta transition-opacity hover:opacity-95 disabled:opacity-50"
                        >
                          Pakai {suggestedProgress}%
                        </button>
                      ) : (
                        <span className="text-[11px] font-bold text-sem-success">
                          Sesuai checklist
                        </span>
                      )}
                    </div>
                  ) : null}
                </div>
              ) : null}

              {/* Progress Slider & Quick Presets */}
              <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3.5">
                <div className="flex items-baseline justify-between gap-2">
                  <Label
                    htmlFor="progress-slider"
                    className="text-xs font-extrabold text-ink-primary"
                  >
                    Progres Fisik
                  </Label>
                  <div className="flex items-baseline gap-2">
                    {selectedTask ? (
                      <span className="font-mono text-[11px] font-medium text-ink-muted tabular-nums">
                        Sebelumnya {selectedTask.progressPercent}%
                      </span>
                    ) : null}
                    <span
                      className={cn(
                        'font-mono text-2xl font-extrabold tracking-tight tabular-nums',
                        isCompletionProgress
                          ? 'text-sem-success'
                          : 'text-brand-cyan',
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
                    className="h-2.5 w-full cursor-pointer accent-brand-cyan"
                  />
                  <div className="flex justify-between font-mono text-[10px] font-semibold text-ink-muted tabular-nums">
                    <span>0%</span>
                    <span>25%</span>
                    <span>50%</span>
                    <span>75%</span>
                    <span>100%</span>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2 pt-0.5">
                  {PROGRESS_PRESETS.map((preset) => {
                    const isActive = progress === preset
                    return (
                      <button
                        key={preset}
                        type="button"
                        disabled={isBusy}
                        onClick={() => setProgress(preset)}
                        className={cn(
                          'h-10 rounded-full border font-mono text-xs font-bold tabular-nums transition-all focus-visible:ring-2 focus-visible:ring-sky-400/50 focus-visible:outline-none disabled:opacity-50',
                          isActive
                            ? preset === 100
                              ? 'border-transparent bg-sem-success text-white shadow-xs'
                              : 'brand-grad border-transparent text-white shadow-cta'
                            : 'border-slate-200 bg-white text-ink-secondary hover:border-sky-300 hover:bg-sky-50/60',
                        )}
                      >
                        {preset}%
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Field Notes & Quick Tags */}
              <div className="space-y-2">
                <Label
                  htmlFor="progress-notes"
                  className="text-xs font-bold text-ink-secondary"
                >
                  Catatan Lapangan <span className="text-sem-danger">*</span>
                </Label>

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
                          'rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors disabled:opacity-50',
                          alreadyIncluded
                            ? 'border-sky-300 bg-sky-100 text-sky-900'
                            : 'border-slate-200 bg-white text-ink-secondary hover:border-sky-300 hover:bg-sky-50/70',
                        )}
                      >
                        + {tag}
                      </button>
                    )
                  })}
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
                    'rounded-2xl border-slate-200 bg-white text-xs text-ink-primary',
                    notesError &&
                      'border-rose-300 focus-visible:ring-rose-500/30',
                  )}
                />
                <FieldError id="progress-notes-error" message={notesError} />
              </div>

              {/* Side-by-side Before / After Camera Upload Cards */}
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2.5">
                  <PhotoUploadField
                    id="progress-before-photo"
                    label="Foto Before"
                    file={beforePhoto}
                    onChange={setBeforePhoto}
                    disabled={isBusy}
                    required={false}
                    requiredBadge="Opsional"
                    emptyTitle="Foto Before (Opsional)"
                    compact
                  />

                  <PhotoUploadField
                    id="progress-after-photo"
                    label="Foto After"
                    file={afterPhoto}
                    onChange={setAfterPhoto}
                    disabled={isBusy}
                    required={isCompletionProgress}
                    requiredBadge={
                      isCompletionProgress ? 'Wajib 100%' : 'Opsional'
                    }
                    emptyTitle={
                      isCompletionProgress
                        ? 'Foto After (Wajib 100%)'
                        : 'Foto After'
                    }
                    compact
                  />
                </div>
                <FieldError
                  id="progress-after-photo-error"
                  message={afterPhotoError}
                />
              </div>
            </div>

            {/* Sticky Bottom Bar with 48px Touch Targets */}
            <div className="shrink-0 border-t border-slate-200/80 bg-white/90 px-4 py-3 backdrop-blur-xl">
              <div className="flex items-center gap-2.5">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleSheetOpenChange(false)}
                  disabled={isBusy}
                  className="h-12 min-h-12 shrink-0 rounded-full border-slate-200 bg-white px-5 text-xs font-bold text-ink-secondary"
                >
                  Batal
                </Button>
                <button
                  type="submit"
                  disabled={isBusy}
                  className="brand-grad flex h-12 min-h-12 flex-1 items-center justify-center rounded-full text-sm font-bold text-white shadow-cta transition-all hover:opacity-95 disabled:opacity-60"
                >
                  {isUploading
                    ? 'Mengunggah Foto...'
                    : createLog.isPending
                      ? 'Menyimpan...'
                      : 'Simpan & Kirim Update'}
                </button>
              </div>
            </div>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  )
}
