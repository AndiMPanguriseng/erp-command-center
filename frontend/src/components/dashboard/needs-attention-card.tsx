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
      tone: 'bg-amber-50 text-amber-600',
    },
    {
      title: 'Tinjau SPK',
      description: 'SPK menunggu persetujuan & PIC lapangan',
      count: pendingProjects,
      icon: ClipboardCheck,
      to: '/approvals',
      tone: 'bg-indigo-50 text-indigo-600',
    },
    {
      title: 'Cek Anggaran',
      description: 'Klaim biaya lapangan menunggu verifikasi',
      count: pendingExpenses,
      icon: ReceiptText,
      to: '/projects',
      tone: 'bg-rose-50 text-rose-600',
    },
  ]

  return (
    <Card className="border border-slate-200 shadow-sm">
      <CardHeader>
        <CardTitle className="text-base font-semibold text-slate-900">
          Perlu Perhatian Anda
        </CardTitle>
        <CardDescription className="text-xs">
          Antrean keputusan yang menunggu tindakan Owner.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        {items.map((item) => (
          <Link
            key={item.title}
            to={item.to}
            className="group flex items-center gap-3 rounded-lg border border-slate-200 px-3 py-2.5 transition-colors hover:border-indigo-200 hover:bg-indigo-50/40"
          >
            <span
              className={cn(
                'flex size-9 shrink-0 items-center justify-center rounded-lg',
                item.tone,
              )}
            >
              <item.icon className="size-4" />
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-sm font-semibold text-slate-900">
                {item.title}
              </span>
              <span className="truncate text-[11px] text-slate-500">
                {item.description}
              </span>
            </span>
            <span className="flex items-center gap-2">
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-bold tabular-nums text-slate-700">
                {isLoading ? '–' : item.count}
              </span>
              <ArrowRight className="size-3.5 text-slate-400 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        ))}
      </CardContent>
    </Card>
  )
}
