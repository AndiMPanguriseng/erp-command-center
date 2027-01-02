import { AlertCircle, Camera, FileImage, RefreshCw, Trash2 } from 'lucide-react'
import { type ChangeEvent, useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { MAX_UPLOAD_SIZE } from '@/lib/upload'
import { cn } from '@/lib/utils'

interface PhotoUploadFieldProps {
  id: string
  label: string
  file: File | null
  onChange: (file: File | null) => void
  disabled?: boolean
  required?: boolean
  requiredBadge?: string
  errorMessage?: string | null
  emptyTitle?: string
  emptySubtitle?: string
  compact?: boolean
}

function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`
}

export function PhotoUploadField({
  id,
  label,
  file,
  onChange,
  disabled = false,
  required = false,
  requiredBadge,
  errorMessage,
  emptyTitle = 'Pilih atau Ambil Foto',
  emptySubtitle = 'JPG, PNG, WEBP • Maks. 10 MB',
  compact = false,
}: PhotoUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null)

  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  useEffect(() => {
    if (!file || !file.type.startsWith('image/')) {
      setPreviewUrl(null)
      return
    }

    const objectUrl = URL.createObjectURL(file)
    setPreviewUrl(objectUrl)

    return () => {
      URL.revokeObjectURL(objectUrl)
    }
  }, [file])

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0] ?? null
    if (!selected) {
      return
    }
    if (selected.size > MAX_UPLOAD_SIZE) {
      toast.error('Ukuran file maksimal 10 MB.')
      event.target.value = ''
      return
    }
    onChange(selected)
  }

  const handleOpenPicker = () => {
    if (disabled) {
      return
    }
    inputRef.current?.click()
  }

  const handleRemove = () => {
    if (disabled) {
      return
    }
    if (inputRef.current) {
      inputRef.current.value = ''
    }
    onChange(null)
  }

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <Label
          htmlFor={id}
          className={cn(
            'font-bold text-ink-secondary',
            compact ? 'text-[11px]' : 'text-xs',
          )}
        >
          {label}
          {required ? <span className="ml-0.5 text-sem-danger">*</span> : null}
        </Label>
        {requiredBadge ? (
          <span
            className={cn(
              'rounded-full px-2 py-0.5 text-[10px] font-extrabold',
              required
                ? 'bg-rose-100 text-rose-900'
                : 'bg-slate-100 text-ink-muted',
            )}
          >
            {requiredBadge}
          </span>
        ) : null}
      </div>

      <input
        ref={inputRef}
        id={id}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        disabled={disabled}
        className="sr-only"
      />

      {file ? (
        <div className="overflow-hidden rounded-2xl border border-sky-200/80 bg-white/95 shadow-xs">
          {previewUrl ? (
            <img
              src={previewUrl}
              alt={`Pratinjau ${label}`}
              className={cn(
                'w-full bg-slate-100 object-cover',
                compact ? 'h-24' : 'h-40',
              )}
            />
          ) : (
            <div
              className={cn(
                'flex flex-col items-center justify-center gap-1 bg-slate-100 text-ink-muted',
                compact ? 'h-24' : 'h-32',
              )}
            >
              <FileImage className="size-7" />
              <span className="text-[11px] font-semibold">
                File siap diunggah
              </span>
            </div>
          )}

          <div className={cn('space-y-2', compact ? 'p-2' : 'p-3')}>
            <div className="flex items-center justify-between gap-2">
              <p className="min-w-0 flex-1 truncate text-[11px] font-semibold text-ink-primary">
                {file.name}
              </p>
              <span className="shrink-0 font-mono text-[10px] font-medium text-ink-muted tabular-nums">
                {formatFileSize(file.size)}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <Button
                type="button"
                variant="outline"
                onClick={handleOpenPicker}
                disabled={disabled}
                className={cn(
                  'w-full rounded-full border-sky-200 bg-sky-50/70 text-xs font-bold text-sky-900 hover:bg-sky-100',
                  compact ? 'h-9 px-2 text-[11px]' : 'h-10',
                )}
              >
                <RefreshCw className="mr-1 size-3.5" />
                Ganti
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleRemove}
                disabled={disabled}
                className={cn(
                  'w-full rounded-full border-rose-200 bg-rose-50/80 text-xs font-bold text-rose-800 hover:bg-rose-100',
                  compact ? 'h-9 px-2 text-[11px]' : 'h-10',
                )}
              >
                <Trash2 className="mr-1 size-3.5" />
                Hapus
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={handleOpenPicker}
          disabled={disabled}
          className={cn(
            'flex w-full flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed text-center transition-all focus-visible:ring-2 focus-visible:ring-sky-400/50 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50',
            compact ? 'min-h-[104px] px-2.5 py-3' : 'min-h-28 px-4 py-4',
            errorMessage
              ? 'border-rose-300 bg-rose-50/70 text-rose-800 hover:bg-rose-50'
              : 'border-sky-300 bg-sky-50/70 text-sky-900 hover:border-brand-cyan hover:bg-sky-50',
          )}
        >
          <div
            className={cn(
              'flex items-center justify-center rounded-full',
              compact ? 'size-9' : 'size-10',
              errorMessage
                ? 'bg-rose-100 text-sem-danger'
                : 'bg-white text-brand-cyan shadow-xs',
            )}
          >
            <Camera className={compact ? 'size-4' : 'size-5'} />
          </div>
          <span
            className={cn(
              'leading-tight font-bold',
              compact ? 'text-[11px]' : 'text-xs',
              errorMessage ? 'text-rose-900' : 'text-sky-900',
            )}
          >
            {emptyTitle}
          </span>
          {!compact ? (
            <span className="text-[11px] font-medium text-ink-muted">
              {emptySubtitle}
            </span>
          ) : null}
        </button>
      )}

      {errorMessage ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0 text-sem-danger" />
          <span>{errorMessage}</span>
        </div>
      ) : null}
    </div>
  )
}
