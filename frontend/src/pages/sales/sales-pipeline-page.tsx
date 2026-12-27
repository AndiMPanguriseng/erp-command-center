import {
  ArrowUpRight,
  Briefcase,
  FileText,
  Loader2,
  PhoneCall,
  Plus,
  RefreshCw,
  TrendingUp,
  Upload,
  Users,
  Zap,
} from 'lucide-react'
import { useMemo, useState, type DragEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { SalesActionHub } from '@/components/sales/sales-action-hub'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { useContracts, useProjects } from '@/hooks/use-approval-center'
import {
  useClients,
  useQuotations,
  useUpdateQuotationStatus,
} from '@/hooks/use-sales'
import { getApiErrorMessage } from '@/lib/api'
import {
  formatCompactCurrency,
  formatCurrency,
  formatDate,
} from '@/lib/format'
import {
  CLIENT_TYPE_BADGES,
  CLIENT_TYPE_LABELS,
  CONTRACT_STATUS_BADGES,
  CONTRACT_STATUS_LABELS,
  QUOTATION_STATUS_BADGES,
  QUOTATION_STATUS_LABELS,
  SERVICE_TYPE_BADGES,
  SERVICE_TYPE_LABELS,
} from '@/lib/status'
import { cn } from '@/lib/utils'
import type { Quotation, UpdatableQuotationStatus } from '@/types/sales'

function KpiCard({
  label,
  value,
  hint,
  icon: Icon,
  tone,
}: {
  label: string
  value: string
  hint: string
  icon: typeof Users
  tone: string
}) {
  return (
    <Card className="border border-slate-200 shadow-sm">
      <CardContent className="flex items-start justify-between gap-3 py-4">
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
            {label}
          </span>
          <span className="text-2xl font-bold tabular-nums text-slate-900">
            {value}
          </span>
          <span className="truncate text-[11px] text-slate-500">{hint}</span>
        </div>
        <span
          className={cn(
            'flex size-9 shrink-0 items-center justify-center rounded-lg',
            tone,
          )}
        >
          <Icon className="size-4.5" />
        </span>
      </CardContent>
    </Card>
  )
}

function KanbanColumn({
  title,
  count,
  accentClass,
  children,
  onDropQuotation,
}: {
  title: string
  count: number
  accentClass: string
  children: ReactNode
  onDropQuotation?: (
    quotationId: string,
    status: UpdatableQuotationStatus,
  ) => void
}) {
  const [over, setOver] = useState(false)

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    if (!onDropQuotation) {
      return
    }
    event.preventDefault()
    setOver(true)
  }

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={() => setOver(false)}
      onDrop={(event) => {
        setOver(false)
        if (!onDropQuotation) {
          return
        }
        event.preventDefault()
        const quotationId = event.dataTransfer.getData('text/plain')
        const target = event.currentTarget.dataset.status as
          | UpdatableQuotationStatus
          | undefined
        if (quotationId && target) {
          onDropQuotation(quotationId, target)
        }
      }}
      data-status={
        title === 'Quotation Terkirim'
          ? 'SENT'
          : title === 'Negosiasi'
            ? 'NEGOTIATION'
            : undefined
      }
      className={cn(
        'flex min-h-[260px] flex-col gap-2.5 rounded-xl border bg-slate-50/70 p-3 transition-colors',
        over
          ? 'border-sky-500 bg-sky-50/70'
          : 'border-slate-200 bg-slate-50/70',
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className={cn('size-2 rounded-full', accentClass)} />
          <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
        </div>
        <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold tabular-nums text-slate-600 ring-1 ring-slate-200">
          {count}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2">{children}</div>
    </div>
  )
}

function QuotationKanbanCard({
  quotation,
  draggable,
}: {
  quotation: Quotation
  draggable?: boolean
}) {
  return (
    <div
      draggable={draggable}
      onDragStart={(event) => {
        event.dataTransfer.setData('text/plain', quotation.id)
        event.dataTransfer.effectAllowed = 'move'
      }}
      className={cn(
        'flex flex-col gap-1.5 rounded-xl border border-slate-200 bg-white p-3 shadow-sm transition-colors hover:border-sky-300',
        draggable && 'cursor-grab active:cursor-grabbing',
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <Link
          to={`/sales/quotations/${quotation.id}`}
          className="font-mono text-[11px] font-semibold text-sky-700 hover:underline"
        >
          {quotation.quotationCode}
        </Link>
        <span
          className={cn(
            'rounded-full border px-2 py-0.5 text-[10px] font-semibold',
            QUOTATION_STATUS_BADGES[quotation.status],
          )}
        >
          {QUOTATION_STATUS_LABELS[quotation.status]}
        </span>
      </div>
      <p className="text-sm font-semibold text-slate-900">
        {quotation.client.companyName}
      </p>
      <p className="line-clamp-2 text-xs text-slate-500">{quotation.title}</p>
      <div className="flex items-center justify-between gap-2 pt-0.5">
        <span
          className={cn(
            'rounded-full border px-1.5 py-0.5 text-[9px] font-semibold',
            SERVICE_TYPE_BADGES[quotation.serviceType],
          )}
        >
          {SERVICE_TYPE_LABELS[quotation.serviceType]}
        </span>
        <span className="text-[10px] text-slate-400">
          {formatDate(quotation.createdAt)}
        </span>
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-1.5">
        <span className="text-xs font-semibold tabular-nums text-slate-900">
          {formatCurrency(quotation.totalAmount)}
        </span>
        <Link
          to={`/sales/quotations/${quotation.id}`}
          className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-sky-700 hover:underline"
        >
          Detail
          <ArrowUpRight className="size-3" />
        </Link>
      </div>
    </div>
  )
}

export function SalesPipelinePage() {
  const clientsQuery = useClients()
  const quotationsQuery = useQuotations()
  const contractsQuery = useContracts()
  const projectsQuery = useProjects()
  const updateStatusMutation = useUpdateQuotationStatus()

  const clients = clientsQuery.data ?? []
  const quotations = quotationsQuery.data ?? []
  const contracts = contractsQuery.data ?? []
  const projects = projectsQuery.data ?? []

  const isLoading =
    clientsQuery.isLoading ||
    quotationsQuery.isLoading ||
    contractsQuery.isLoading

  const hasError =
    clientsQuery.isError ||
    quotationsQuery.isError ||
    contractsQuery.isError

  const stats = useMemo(() => {
    const now = new Date()
    const leads = clients.filter((client) => client.type === 'NEW_LEAD')
    const sent = quotations.filter((item) => item.status === 'SENT')
    const negotiation = quotations.filter(
      (item) => item.status === 'NEGOTIATION',
    )
    const wonThisMonth = quotations.filter((item) => {
      if (item.status !== 'WON') {
        return false
      }
      const date = new Date(item.updatedAt)
      return (
        date.getMonth() === now.getMonth() &&
        date.getFullYear() === now.getFullYear()
      )
    })
    const activePipeline = quotations.filter(
      (item) =>
        item.status === 'DRAFT' ||
        item.status === 'SENT' ||
        item.status === 'NEGOTIATION',
    )
    const pipelineValue = activePipeline.reduce(
      (total, item) => total + item.totalAmount,
      0,
    )
    const wonValue = wonThisMonth.reduce(
      (total, item) => total + item.totalAmount,
      0,
    )
    const wonAll = quotations.filter((item) => item.status === 'WON')
    const wonAllValue = wonAll.reduce(
      (total, item) => total + item.totalAmount,
      0,
    )
    const stageShare =
      pipelineValue + wonAllValue > 0
        ? Math.round((wonAllValue / (pipelineValue + wonAllValue)) * 100)
        : 0

    return {
      leads,
      sent,
      negotiation,
      wonThisMonth,
      activePipeline,
      pipelineValue,
      wonValue,
      wonAll,
      wonAllValue,
      stageShare,
    }
  }, [clients, quotations])

  const nextActions = useMemo(() => {
    const items: Array<{
      id: string
      icon: typeof Upload
      title: string
      description: string
      label: string
      to: string
    }> = []

    contracts
      .filter((contract) => contract.status === 'APPROVED')
      .slice(0, 2)
      .forEach((contract) => {
        items.push({
          id: `approve-${contract.id}`,
          icon: Upload,
          title: `Unggah Kontrak TTD — ${contract.client.companyName}`,
          description: `Kontrak ${contract.contractNumber} sudah disetujui Owner`,
          label: 'Unggah TTD',
          to: `/sales/contracts?selected=${contract.id}`,
        })
      })

    contracts
      .filter(
        (contract) =>
          contract.status === 'SIGNED' &&
          !projects.some((project) => project.contractId === contract.id),
      )
      .slice(0, 2)
      .forEach((contract) => {
        items.push({
          id: `spk-${contract.id}`,
          icon: Briefcase,
          title: `Ajukan SPK — ${contract.client.companyName}`,
          description: `Kontrak ${contract.contractNumber} sudah ditandatangani (SIGNED)`,
          label: 'Ajukan SPK',
          to: `/sales/projects?contractId=${contract.id}`,
        })
      })

    stats.sent.slice(0, 2).forEach((quotation) => {
      items.push({
        id: `follow-${quotation.id}`,
        icon: PhoneCall,
        title: `Follow Up Quotation — ${quotation.client.companyName}`,
        description: `${quotation.quotationCode} terkirim (${formatCompactCurrency(quotation.totalAmount)})`,
        label: 'Lihat Quotation',
        to: `/sales/quotations/${quotation.id}`,
      })
    })

    return items.slice(0, 5)
  }, [contracts, projects, stats.sent])

  const handleDropQuotation = (
    quotationId: string,
    targetStatus: UpdatableQuotationStatus,
  ) => {
    const quotation = quotations.find((item) => item.id === quotationId)
    if (!quotation || quotation.status === targetStatus) {
      return
    }
    updateStatusMutation.mutate(
      { id: quotationId, payload: { status: targetStatus } },
      {
        onSuccess: () => {
          toast.success(
            `${quotation.quotationCode} dipindahkan ke ${QUOTATION_STATUS_LABELS[targetStatus]}`,
          )
        },
        onError: (error) => toast.error(getApiErrorMessage(error)),
      },
    )
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 py-24 text-slate-500">
        <Loader2 className="size-5 animate-spin" />
        <span className="text-sm">Memuat pipeline penjualan...</span>
      </div>
    )
  }

  if (hasError) {
    return (
      <Card className="border border-rose-200 bg-white">
        <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
          <p className="text-sm font-semibold text-slate-900">
            Gagal memuat data pipeline
          </p>
          <p className="text-xs text-slate-500">
            Terjadi kendala koneksi ke server. Silakan coba lagi.
          </p>
          <Button
            type="button"
            variant="outline"
            className="gap-2"
            onClick={() => {
              void Promise.all([
                clientsQuery.refetch(),
                quotationsQuery.refetch(),
                contractsQuery.refetch(),
              ])
            }}
          >
            <RefreshCw className="size-3.5" />
            Coba Lagi
          </Button>
        </CardContent>
      </Card>
    )
  }

  const wonContracts = contracts.filter(
    (contract) => contract.quotation.status === 'WON',
  )

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Dashboard &amp; Pipeline Penjualan
          </h1>
          <p className="text-sm text-slate-500">
            Pantau peluang penjualan MEP/HVAC dari lead baru hingga deal
            dimenangkan.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            className="gap-2 border-slate-200"
            render={<Link to="/sales/repeat-order" />}
          >
            <Zap className="size-4 text-teal-700" />
            Repeat Order Cepat
          </Button>
          <Button
            type="button"
            className="gap-2 bg-sky-700 text-white hover:bg-sky-800"
            render={<Link to="/sales/quotations/new" />}
          >
            <Plus className="size-4" />
            Buat Quotation &amp; RAB
          </Button>
        </div>
      </header>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Lead Baru"
          value={String(stats.leads.length)}
          hint="Klien bertipe NEW_LEAD"
          icon={Users}
          tone="bg-sky-50 text-sky-700"
        />
        <KpiCard
          label="Quotation Terkirim"
          value={String(stats.sent.length)}
          hint={`${stats.negotiation.length} dalam negosiasi`}
          icon={FileText}
          tone="bg-amber-50 text-amber-600"
        />
        <KpiCard
          label="Deal Won Bulan Ini"
          value={String(stats.wonThisMonth.length)}
          hint={`▲ ${formatCompactCurrency(stats.wonValue)}`}
          icon={TrendingUp}
          tone="bg-emerald-50 text-emerald-600"
        />
        <KpiCard
          label="Nilai Pipeline Aktif"
          value={formatCompactCurrency(stats.pipelineValue)}
          hint={`${stats.activePipeline.length} quotation berjalan`}
          icon={Briefcase}
          tone="bg-sky-50 text-sky-700"
        />
      </section>

      <SalesActionHub
        quotations={quotations}
        contracts={contracts}
        clients={clients}
      />

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Card className="border border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-slate-900">
              Ringkasan Pipeline
            </CardTitle>
            <CardDescription className="text-xs">
              Perbandingan nilai deal won dengan pipeline aktif saat ini.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex items-end justify-between gap-3">
              <div className="flex flex-col">
                <span className="text-3xl font-bold tabular-nums text-sky-700">
                  {stats.stageShare}%
                </span>
                <span className="text-[11px] font-semibold text-slate-500">
                  Deal Won dari total peluang
                </span>
              </div>
              <div className="text-right text-xs">
                <p className="font-semibold tabular-nums text-slate-900">
                  {formatCurrency(stats.wonAllValue)}
                </p>
                <p className="text-slate-500">
                  dari {formatCurrency(stats.wonAllValue + stats.pipelineValue)}
                </p>
              </div>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-sky-700"
                style={{ width: `${stats.stageShare}%` }}
              />
            </div>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5">
                <p className="text-slate-500">Terkirim</p>
                <p className="font-semibold tabular-nums text-slate-900">
                  {stats.sent.length}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5">
                <p className="text-slate-500">Negosiasi</p>
                <p className="font-semibold tabular-nums text-slate-900">
                  {stats.negotiation.length}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5">
                <p className="text-slate-500">Deal Won</p>
                <p className="font-semibold tabular-nums text-slate-900">
                  {stats.wonAll.length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-slate-900">
              Tindakan Selanjutnya
            </CardTitle>
            <CardDescription className="text-xs">
              {nextActions.length > 0
                ? `${nextActions.length} prioritas menunggu tindak lanjut`
                : 'Tidak ada tindakan mendesak saat ini'}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {nextActions.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">
                Semua kontrak dan quotation sudah ditindaklanjuti.
              </p>
            ) : (
              nextActions.map((action) => {
                const Icon = action.icon
                return (
                  <div
                    key={action.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-2.5"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-700">
                        <Icon className="size-4" />
                      </span>
                      <div className="flex min-w-0 flex-col">
                        <p className="truncate text-xs font-semibold text-slate-900">
                          {action.title}
                        </p>
                        <p className="truncate text-[11px] text-slate-500">
                          {action.description}
                        </p>
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="xs"
                      className="shrink-0 gap-1"
                      render={<Link to={action.to} />}
                    >
                      {action.label}
                      <ArrowUpRight className="size-3" />
                    </Button>
                  </div>
                )
              })
            )}
          </CardContent>
        </Card>
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex flex-col gap-0.5">
          <h2 className="text-base font-semibold text-slate-900">
            Kanban Pipeline Penjualan
          </h2>
          <p className="text-xs text-slate-500">
            Seret kartu quotation antar kolom Terkirim dan Negosiasi untuk
            memperbarui tahap.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
          <KanbanColumn
            title="Lead"
            count={stats.leads.length}
            accentClass="bg-sky-500"
          >
            {stats.leads.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400">
                Belum ada lead baru
              </p>
            ) : (
              stats.leads.map((client) => (
                <Link
                  key={client.id}
                  to="/sales/clients"
                  className="flex flex-col gap-1.5 rounded-xl border border-slate-200 bg-white p-3 shadow-sm transition-colors hover:border-sky-300"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        'rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                        CLIENT_TYPE_BADGES[client.type],
                      )}
                    >
                      {CLIENT_TYPE_LABELS[client.type]}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {formatDate(client.createdAt)}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-slate-900">
                    {client.companyName}
                  </p>
                  <p className="text-xs text-slate-500">
                    {client.contactPerson} • {client.phone}
                  </p>
                </Link>
              ))
            )}
          </KanbanColumn>

          <KanbanColumn
            title="Quotation Terkirim"
            count={stats.sent.length}
            accentClass="bg-amber-500"
            onDropQuotation={handleDropQuotation}
          >
            {stats.sent.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400">
                Tidak ada quotation terkirim
              </p>
            ) : (
              stats.sent.map((quotation) => (
                <QuotationKanbanCard
                  key={quotation.id}
                  quotation={quotation}
                  draggable
                />
              ))
            )}
          </KanbanColumn>

          <KanbanColumn
            title="Negosiasi"
            count={stats.negotiation.length}
            accentClass="bg-sky-600"
            onDropQuotation={handleDropQuotation}
          >
            {stats.negotiation.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400">
                Tidak ada quotation negosiasi
              </p>
            ) : (
              stats.negotiation.map((quotation) => (
                <QuotationKanbanCard
                  key={quotation.id}
                  quotation={quotation}
                  draggable
                />
              ))
            )}
          </KanbanColumn>

          <KanbanColumn
            title="Deal Won"
            count={wonContracts.length}
            accentClass="bg-emerald-500"
          >
            {wonContracts.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400">
                Belum ada kontrak dari deal won
              </p>
            ) : (
              wonContracts.map((contract) => (
                <Link
                  key={contract.id}
                  to={`/sales/contracts?selected=${contract.id}`}
                  className="flex flex-col gap-1.5 rounded-xl border border-emerald-200 bg-white p-3 shadow-sm transition-colors hover:border-emerald-400"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold text-sky-700">
                      {contract.contractNumber}
                    </span>
                    <span
                      className={cn(
                        'rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                        CONTRACT_STATUS_BADGES[contract.status],
                      )}
                    >
                      {CONTRACT_STATUS_LABELS[contract.status]}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-slate-900">
                    {contract.client.companyName}
                  </p>
                  <p className="line-clamp-2 text-xs text-slate-500">
                    {contract.quotation.title}
                  </p>
                  <span className="text-xs font-semibold tabular-nums text-slate-900">
                    {formatCurrency(contract.totalValue)}
                  </span>
                </Link>
              ))
            )}
          </KanbanColumn>
        </div>
      </section>
    </div>
  )
}
