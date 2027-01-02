import {
  ArrowRight,
  ClipboardCheck,
  FileSignature,
  ReceiptText,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { cn } from '@/lib/utils'

export function NeedsAttentionCard({
  pendingContracts,
  pendingProjects,
  pendingExpenses,
  isLoading,
}: {
  pendingContracts: number
  pendingProjects: number
  pendingExpenses: number
  isLoading: boolean
}) {
  const items = [
    {
      title: 'Tinjau Kontrak',
      description: 'Kontrak menunggu persetujuan Owner',
      count: pendingContracts,
      icon: FileSignature,
      to: '/approvals',
      tone: 'border-amber-200 bg-amber-100/90 text-amber-900',
    },
    {
      title: 'Tinjau SPK',
      description: 'SPK menunggu persetujuan & PIC lapangan',
      count: pendingProjects,
      icon: ClipboardCheck,
      to: '/approvals',
      tone: 'border-sky-200 bg-sky-100/90 text-brand-cyan',
    },
    {
      title: 'Cek Anggaran',
      description: 'Klaim biaya lapangan menunggu verifikasi',
      count: pendingExpenses,
      icon: ReceiptText,
      to: '/projects',
      tone: 'border-rose-200 bg-rose-100/90 text-sem-danger',
    },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>Perlu Perhatian Anda</CardTitle>
        <CardDescription className="text-ink-muted">
          Antrean keputusan yang menunggu tindakan Owner.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-2.5">
        {items.map((item) => (
          <Link
            key={item.title}
            to={item.to}
            className="group flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white/75 px-3.5 py-3 transition-colors hover:border-brand-cyan/50 hover:bg-sky-50/40"
          >
            <span
              className={cn(
                'flex size-9 shrink-0 items-center justify-center rounded-xl border',
                item.tone,
              )}
            >
              <item.icon className="size-4" />
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-sm font-bold text-ink-primary group-hover:text-brand-cyan">
                {item.title}
              </span>
              <span className="truncate text-[11px] text-ink-muted">
                {item.description}
              </span>
            </span>
            <span className="flex items-center gap-2">
              <span className="rounded-full border border-slate-200/80 bg-white px-2.5 py-0.5 font-mono text-xs font-bold text-ink-primary tabular-nums">
                {isLoading ? '–' : item.count}
              </span>
              <ArrowRight className="size-3.5 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-brand-cyan" />
            </span>
          </Link>
        ))}
      </CardContent>
    </Card>
  )
}
