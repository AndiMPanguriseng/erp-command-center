import type { ChangeEvent } from 'react'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

interface CurrencyInputProps {
  id?: string
  value: number | null | undefined
  onValueChange: (value: number | null) => void
  placeholder?: string
  disabled?: boolean
  invalid?: boolean
  describedBy?: string
  className?: string
  autoFocus?: boolean
}

const numberFormatter = new Intl.NumberFormat('id-ID')

function formatDigits(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return ''
  }
  const rounded = Math.max(0, Math.round(value))
  return rounded === 0 ? '0' : numberFormatter.format(rounded)
}

export function CurrencyInput({
  id,
  value,
  onValueChange,
  placeholder = '0',
  disabled = false,
  invalid = false,
  describedBy,
  className,
  autoFocus,
}: CurrencyInputProps) {
  const displayValue = formatDigits(value)

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const rawDigits = event.target.value.replace(/\D/g, '')
    if (!rawDigits) {
      onValueChange(null)
      return
    }
    const parsed = Number.parseInt(rawDigits, 10)
    if (!Number.isFinite(parsed)) {
      onValueChange(null)
      return
    }
    onValueChange(parsed)
  }

  return (
    <div className="relative flex items-center">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-3.5 font-mono text-xs font-bold text-ink-muted select-none"
      >
        Rp
      </span>
      <Input
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        autoFocus={autoFocus}
        disabled={disabled}
        value={displayValue}
        onChange={handleChange}
        placeholder={placeholder}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        className={cn(
          'h-10 rounded-xl pl-10 text-right font-mono font-bold tabular-nums',
          className,
        )}
      />
    </div>
  )
}
