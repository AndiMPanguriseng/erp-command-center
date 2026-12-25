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
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={id} className="text-sm font-medium text-slate-900">
          {label}
          {required ? <span className="ml-0.5 text-rose-600">*</span> : null}
        </Label>
        {requiredBadge ? (
          <span
            className={cn(
              'rounded-full px-2 py-0.5 text-[11px] font-semibold',
              required
                ? 'bg-rose-50 text-rose-700'
                : 'bg-slate-100 text-slate-600',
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
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
          {previewUrl ? (
            <img
              src={previewUrl}
              alt={`Pratinjau ${label}`}
              className="h-44 w-full bg-slate-100 object-cover"
            />
          ) : (
            <div className="flex h-32 flex-col items-center justify-center gap-1.5 bg-slate-100 text-slate-500">
              <FileImage className="size-8" />
              <span className="text-xs font-medium">File siap diunggah</span>
            </div>
          )}

          <div className="space-y-2.5 p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="min-w-0 flex-1 truncate text-xs font-medium text-slate-900">
                {file.name}
              </p>
              <span className="shrink-0 text-[11px] tabular-nums text-slate-500">
                {formatFileSize(file.size)}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={handleOpenPicker}
                disabled={disabled}
                className="min-h-10 w-full bg-white"
              >
                <RefreshCw className="mr-1.5 size-4" />
                Ganti Foto
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={handleRemove}
                disabled={disabled}
                className="min-h-10 w-full"
              >
                <Trash2 className="mr-1.5 size-4" />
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
            'flex min-h-28 w-full flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed px-4 py-5 text-center transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-indigo-500/30 disabled:cursor-not-allowed disabled:opacity-50',
            errorMessage
              ? 'border-rose-300 bg-rose-50/50 text-rose-700 hover:bg-rose-50'
              : 'border-slate-300 bg-slate-50 text-slate-600 hover:border-indigo-400 hover:bg-indigo-50/40',
          )}
        >
          <div
            className={cn(
              'flex size-10 items-center justify-center rounded-full',
              errorMessage
                ? 'bg-rose-100 text-rose-600'
                : 'bg-indigo-100 text-indigo-600',
            )}
          >
            <Camera className="size-5" />
          </div>
          <span className="text-sm font-semibold text-slate-900">
            {emptyTitle}
          </span>
          <span className="text-xs text-slate-500">{emptySubtitle}</span>
        </button>
      )}

      {errorMessage ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-medium text-rose-700"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0 text-rose-600" />
          <span>{errorMessage}</span>
        </div>
      ) : null}
    </div>
  )
}
