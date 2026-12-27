import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface WizardStep {
  title: string
  subtitle?: string
}

export function WizardStepHeader({
  steps,
  currentStep,
  onStepSelect,
}: {
  steps: WizardStep[]
  currentStep: number
  onStepSelect?: (index: number) => void
}) {
  return (
    <ol className="grid grid-cols-3 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2">
      {steps.map((step, index) => {
        const isDone = index < currentStep
        const isActive = index === currentStep
        const clickable = Boolean(onStepSelect) && index <= currentStep

        return (
          <li key={step.title}>
            <button
              type="button"
              disabled={!clickable}
              onClick={() => clickable && onStepSelect?.(index)}
              className={cn(
                'flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left transition-colors',
                isActive
                  ? 'bg-white shadow-sm ring-1 ring-sky-500/40'
                  : isDone
                    ? 'hover:bg-white/70'
                    : 'opacity-65',
              )}
            >
              <span
                className={cn(
                  'flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums',
                  isActive
                    ? 'bg-sky-700 text-white'
                    : isDone
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-200 text-slate-600',
                )}
              >
                {isDone ? <Check className="size-3.5" /> : index + 1}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-xs font-semibold text-slate-900">
                  {step.title}
                </span>
                {step.subtitle ? (
                  <span className="hidden truncate text-[10px] text-slate-500 sm:block">
                    {step.subtitle}
                  </span>
                ) : null}
              </span>
            </button>
          </li>
        )
      })}
    </ol>
  )
}
