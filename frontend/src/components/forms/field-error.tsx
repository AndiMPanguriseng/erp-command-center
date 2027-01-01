import { AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

export function FieldError({
  id,
  message,
  className,
}: {
  id?: string
  message?: string | null
  className?: string
}) {
  if (!message) {
    return null
  }

  return (
    <p
      id={id}
      role="alert"
      className={cn(
        'flex items-center gap-1.5 text-xs font-semibold text-sem-danger',
        className,
      )}
    >
      <AlertCircle className="size-3.5 shrink-0" />
      <span>{message}</span>
    </p>
  )
}
