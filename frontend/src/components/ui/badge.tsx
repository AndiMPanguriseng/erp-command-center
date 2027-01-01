import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const badgeVariants = cva(
  "group/badge inline-flex h-5.5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-full border border-transparent px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap transition-all focus-visible:border-brand-cyan focus-visible:ring-[3px] focus-visible:ring-sky-400/30 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 aria-invalid:border-destructive aria-invalid:ring-destructive/20 [&>svg]:pointer-events-none [&>svg]:size-3!",
  {
    variants: {
      variant: {
        default:
          "border-sky-200/80 bg-sky-100/90 text-sky-900 [a]:hover:bg-sky-200/70",
        secondary:
          "border-slate-200/80 bg-slate-100/90 text-ink-secondary [a]:hover:bg-slate-200/70",
        destructive:
          "border-rose-200/80 bg-rose-100 text-rose-800 focus-visible:ring-rose-200 [a]:hover:bg-rose-200/70",
        outline:
          "border-slate-200/90 bg-white/80 text-ink-primary [a]:hover:bg-sky-50 [a]:hover:text-brand-cyan",
        ghost: "text-ink-secondary hover:bg-sky-50 hover:text-brand-cyan",
        link: "text-brand-cyan underline-offset-4 hover:underline",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  render,
  ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ variant }), className),
      },
      props
    ),
    render,
    state: {
      slot: "badge",
      variant,
    },
  })
}

export { Badge, badgeVariants }
