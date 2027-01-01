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
    <ol className="bento-glass grid grid-cols-3 gap-2 rounded-2xl p-2">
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
                'flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left transition-all',
                isActive
                  ? 'bg-white shadow-glass ring-1 ring-sky-400/40'
                  : isDone
                    ? 'hover:bg-white/75'
                    : 'opacity-60',
              )}
            >
              <span
                className={cn(
                  'flex size-6 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold tabular-nums',
                  isActive
                    ? 'brand-grad text-white shadow-cta'
                    : isDone
                      ? 'bg-sem-success text-white'
                      : 'bg-slate-200/90 text-ink-secondary',
                )}
              >
                {isDone ? <Check className="size-3.5" /> : index + 1}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-xs font-bold text-ink-primary">
                  {step.title}
                </span>
                {step.subtitle ? (
                  <span className="hidden truncate text-[10px] text-ink-muted sm:block">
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
