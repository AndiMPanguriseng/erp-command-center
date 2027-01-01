import * as React from "react"
import { cn } from "cn"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-20 w-full rounded-xl border border-slate-200/90 bg-white/80 px-3.5 py-2.5 text-sm text-ink-primary shadow-2xs transition-colors outline-none placeholder:text-ink-muted focus-visible:border-brand-cyan focus-visible:bg-white focus-visible:ring-3 focus-visible:ring-sky-400/25 disabled:cursor-not-allowed disabled:bg-slate-100/70 disabled:opacity-50 aria-invalid:border-sem-danger aria-invalid:ring-3 aria-invalid:ring-rose-500/20",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
