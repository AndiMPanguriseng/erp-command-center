import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

interface DatePreset {
  label: string
  daysFromToday: number
}

const DEFAULT_PRESETS: DatePreset[] = [
  { label: 'Hari ini', daysFromToday: 0 },
  { label: '+7 hr', daysFromToday: 7 },
  { label: '+14 hr', daysFromToday: 14 },
  { label: '+30 hr', daysFromToday: 30 },
]

function addDaysIso(daysFromToday: number, baseDate?: string): string {
  const base =
    baseDate && /^\d{4}-\d{2}-\d{2}$/.test(baseDate)
      ? new Date(`${baseDate}T00:00:00`)
      : new Date()
  const target = new Date(base)
  target.setDate(target.getDate() + daysFromToday)
  const offset = target.getTimezoneOffset()
  return new Date(target.getTime() - offset * 60_000)
    .toISOString()
    .slice(0, 10)
}

export function DatePresetInput({
  id,
  value,
  onChange,
  baseDate,
  presets = DEFAULT_PRESETS,
  disabled = false,
  invalid = false,
  describedBy,
  min,
  className,
}: {
  id?: string
  value: string
  onChange: (nextValue: string) => void
  baseDate?: string
  presets?: DatePreset[]
  disabled?: boolean
  invalid?: boolean
  describedBy?: string
  min?: string
  className?: string
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Input
        id={id}
        type="date"
        value={value}
        min={min}
        disabled={disabled}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        onChange={(event) => onChange(event.target.value)}
        className={cn('h-10 tabular-nums', className)}
      />
      <div className="flex flex-wrap gap-1.5">
        {presets.map((preset) => {
          const computed = addDaysIso(preset.daysFromToday, baseDate)
          const active = value === computed
          return (
            <button
              key={preset.label}
              type="button"
              disabled={disabled}
              onClick={() => onChange(computed)}
              className={cn(
                'rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition-colors disabled:opacity-50',
                active
                  ? 'border-sky-200 bg-sky-100 text-sky-900'
                  : 'border-slate-200/90 bg-white/80 text-ink-secondary hover:border-brand-cyan/40 hover:bg-sky-50/70 hover:text-brand-cyan',
              )}
            >
              {preset.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
