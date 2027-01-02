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
    <Card className="py-0">
      <CardContent className="flex items-start justify-between gap-3 p-5">
        <div className="flex min-w-0 flex-col gap-1">
          <span className="text-[11px] font-bold tracking-wider text-ink-muted uppercase">
            {label}
          </span>
          <span className="font-mono text-2xl font-bold text-ink-primary tabular-nums">
            {value}
          </span>
          <span className="truncate text-xs font-medium text-ink-secondary">
            {hint}
          </span>
        </div>
        <span
          className={cn(
            'flex size-11 shrink-0 items-center justify-center rounded-2xl',
            tone,
          )}
        >
          <Icon className="size-5" />
        </span>
      </CardContent>
    </Card>
  )
}

function KanbanColumn({
  title,
  count,
  countBadgeClass,
  totalAmount,
  totalAmountClass,
  accentClass,
  dropStatus,
  children,
  onDropQuotation,
}: {
  title: string
  count: number
  countBadgeClass: string
  totalAmount: number
  totalAmountClass?: string
  accentClass: string
  dropStatus?: UpdatableQuotationStatus
  children: ReactNode
  onDropQuotation?: (
    quotationId: string,
    status: UpdatableQuotationStatus,
  ) => void
}) {
  const [over, setOver] = useState(false)

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    if (!onDropQuotation || !dropStatus) {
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
        if (!onDropQuotation || !dropStatus) {
          return
        }
        event.preventDefault()
        const quotationId = event.dataTransfer.getData('text/plain')
        if (quotationId) {
          onDropQuotation(quotationId, dropStatus)
        }
      }}
      data-status={dropStatus}
      className={cn(
        'flex min-h-[280px] flex-col gap-3 rounded-3xl border p-3.5 shadow-glass backdrop-blur-md transition-all',
        over
          ? 'border-brand-cyan bg-sky-50/75 ring-2 ring-sky-400/35'
          : 'border-white/85 bg-white/55 ring-1 ring-slate-300/35',
      )}
    >
      <div className="flex items-center justify-between gap-2 px-1">
        <div className="flex min-w-0 items-center gap-2">
          <span className={cn('size-2.5 shrink-0 rounded-full', accentClass)} />
          <h3 className="truncate text-sm font-bold text-ink-primary">
            {title}
          </h3>
          <span
            className={cn(
              'rounded-full px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums',
              countBadgeClass,
            )}
          >
            {count}
          </span>
        </div>
        <span
          className={cn(
            'shrink-0 font-mono text-[11px] font-semibold tabular-nums',
            totalAmountClass ?? 'text-ink-muted',
          )}
        >
          {formatCompactCurrency(totalAmount)}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2.5">{children}</div>
    </div>
  )
}

function QuotationKanbanCard({
  quotation,
  draggable,
  highlightBorder,
}: {
  quotation: Quotation
  draggable?: boolean
  highlightBorder?: string
}) {
  return (
    <div
      draggable={draggable}
      onDragStart={(event) => {
        event.dataTransfer.setData('text/plain', quotation.id)
        event.dataTransfer.effectAllowed = 'move'
      }}
      className={cn(
        'flex flex-col gap-2.5 rounded-2xl border bg-white/92 p-3.5 shadow-xs transition-all hover:border-sky-300 hover:shadow-md',
        highlightBorder ?? 'border-white',
        draggable && 'cursor-grab active:cursor-grabbing',
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <Link
          to={`/sales/quotations/${quotation.id}`}
          className="font-mono text-[11px] font-bold text-ink-secondary hover:text-brand-cyan hover:underline"
        >
          {quotation.quotationCode}
        </Link>
        <span
          className={cn(
            'rounded-full border px-2 py-0.5 text-[10px] font-bold',
            SERVICE_TYPE_BADGES[quotation.serviceType],
          )}
        >
          {SERVICE_TYPE_LABELS[quotation.serviceType]}
        </span>
      </div>

      <div>
        <p className="text-sm leading-snug font-bold text-ink-primary">
          {quotation.client.companyName}
        </p>
        <p className="mt-0.5 line-clamp-2 text-xs text-ink-secondary">
          {quotation.title}
        </p>
      </div>

      <div className="flex items-end justify-between gap-2 border-t border-slate-100 pt-2">
        <div className="min-w-0">
          <p className="font-mono text-sm font-bold text-ink-primary tabular-nums">
            {formatCurrency(quotation.totalAmount)}
          </p>
          <p className="text-[10px] font-semibold text-ink-muted">
            {quotation.taxRate > 0 ? `+ PPN ${quotation.taxRate}%` : formatDate(quotation.createdAt)}
          </p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <span
            className={cn(
              'rounded-full border px-2 py-0.5 text-[10px] font-bold',
              QUOTATION_STATUS_BADGES[quotation.status],
            )}
          >
            {QUOTATION_STATUS_LABELS[quotation.status]}
          </span>
          <Link
            to={`/sales/quotations/${quotation.id}`}
            className="inline-flex items-center gap-0.5 text-[10px] font-bold text-brand-cyan hover:underline"
          >
            Detail
            <ArrowUpRight className="size-3" />
          </Link>
        </div>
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
    const draft = quotations.filter((item) => item.status === 'DRAFT')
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
    const draftValue = draft.reduce((total, item) => total + item.totalAmount, 0)
    const sentValue = sent.reduce((total, item) => total + item.totalAmount, 0)
    const negotiationValue = negotiation.reduce(
      (total, item) => total + item.totalAmount,
      0,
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
      draft,
      draftValue,
      sent,
      sentValue,
      negotiation,
      negotiationValue,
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
      <div className="bento-glass flex items-center justify-center gap-2.5 rounded-3xl py-24 text-ink-secondary">
        <Loader2 className="size-5 animate-spin text-brand-cyan" />
        <span className="text-sm font-semibold">
          Memuat pipeline penjualan...
        </span>
      </div>
    )
  }

  if (hasError) {
    return (
      <Card className="border-rose-200/90">
        <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
          <p className="text-sm font-bold text-ink-primary">
            Gagal memuat data pipeline
          </p>
          <p className="text-xs text-ink-secondary">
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
  const wonContractQuotationIds = new Set(
    wonContracts.map((contract) => contract.quotationId),
  )
  const wonQuotationsWithoutContract = stats.wonAll.filter(
    (quotation) => !wonContractQuotationIds.has(quotation.id),
  )
  const wonColumnCount =
    wonContracts.length + wonQuotationsWithoutContract.length
  const wonColumnTotal =
    wonContracts.reduce((sum, item) => sum + item.totalValue, 0) +
    wonQuotationsWithoutContract.reduce((sum, item) => sum + item.totalAmount, 0)

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-extrabold tracking-tight text-ink-primary">
            Sales Pipeline &amp; Action Hub
          </h1>
          <p className="text-sm text-ink-secondary">
            Pantau peluang penjualan MEP/HVAC dari draft penawaran hingga deal
            dimenangkan.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            className="gap-2"
            render={<Link to="/sales/repeat-order" />}
          >
            <Zap className="size-4 text-sem-success" />
            Repeat Order Cepat
          </Button>
          <Button
            type="button"
            className="gap-2"
            render={<Link to="/sales/quotations/new" />}
          >
            <Plus className="size-4" />
            Buat Quotation &amp; RAB
          </Button>
        </div>
      </header>

      <SalesActionHub
        quotations={quotations}
        contracts={contracts}
        clients={clients}
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Lead Baru"
          value={String(stats.leads.length)}
          hint="Klien bertipe NEW_LEAD"
          icon={Users}
          tone="bg-sky-100/90 text-sky-800"
        />
        <KpiCard
          label="Quotation Terkirim"
          value={String(stats.sent.length)}
          hint={`${stats.negotiation.length} dalam negosiasi`}
          icon={FileText}
          tone="bg-amber-100/90 text-amber-800"
        />
        <KpiCard
          label="Deal Won Bulan Ini"
          value={String(stats.wonThisMonth.length)}
          hint={`▲ ${formatCompactCurrency(stats.wonValue)}`}
          icon={TrendingUp}
          tone="bg-emerald-100/90 text-emerald-800"
        />
        <KpiCard
          label="Nilai Pipeline Aktif"
          value={formatCompactCurrency(stats.pipelineValue)}
          hint={`${stats.activePipeline.length} quotation berjalan`}
          icon={Briefcase}
          tone="bg-blue-100/90 text-blue-800"
        />
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex flex-col gap-0.5">
          <h2 className="text-base font-bold tracking-tight text-ink-primary">
            Kanban Pipeline Quotation
          </h2>
          <p className="text-xs text-ink-secondary">
            Seret kartu quotation antar kolom Draft, Terkirim, dan Negosiasi
            untuk memperbarui tahap penawaran.
          </p>
        </div>

        <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 xl:grid-cols-4">
          <KanbanColumn
            title="Draft"
            count={stats.draft.length}
            countBadgeClass="bg-slate-200/80 text-slate-800"
            totalAmount={stats.draftValue}
            accentClass="bg-slate-400"
            dropStatus="DRAFT"
            onDropQuotation={handleDropQuotation}
          >
            {stats.draft.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-slate-200/80 bg-white/50 py-8 text-center text-xs text-ink-muted">
                Belum ada quotation draft
              </p>
            ) : (
              stats.draft.map((quotation) => (
                <QuotationKanbanCard
                  key={quotation.id}
                  quotation={quotation}
                  draggable
                />
              ))
            )}
          </KanbanColumn>

          <KanbanColumn
            title="Terkirim / Sent"
            count={stats.sent.length}
            countBadgeClass="bg-sky-100 text-sky-900"
            totalAmount={stats.sentValue}
            accentClass="bg-brand-cyan"
            dropStatus="SENT"
            onDropQuotation={handleDropQuotation}
          >
            {stats.sent.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-slate-200/80 bg-white/50 py-8 text-center text-xs text-ink-muted">
                Tidak ada quotation terkirim
              </p>
            ) : (
              stats.sent.map((quotation) => (
                <QuotationKanbanCard
                  key={quotation.id}
                  quotation={quotation}
                  draggable
                  highlightBorder="border-sky-100/90"
                />
              ))
            )}
          </KanbanColumn>

          <KanbanColumn
            title="Negosiasi"
            count={stats.negotiation.length}
            countBadgeClass="bg-amber-100 text-amber-900"
            totalAmount={stats.negotiationValue}
            accentClass="bg-sem-warning"
            dropStatus="NEGOTIATION"
            onDropQuotation={handleDropQuotation}
          >
            {stats.negotiation.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-slate-200/80 bg-white/50 py-8 text-center text-xs text-ink-muted">
                Tidak ada quotation negosiasi
              </p>
            ) : (
              stats.negotiation.map((quotation) => (
                <QuotationKanbanCard
                  key={quotation.id}
                  quotation={quotation}
                  draggable
                  highlightBorder="border-amber-200/80"
                />
              ))
            )}
          </KanbanColumn>

          <KanbanColumn
            title="Won / Deal"
            count={wonColumnCount}
            countBadgeClass="bg-emerald-100 text-emerald-900"
            totalAmount={wonColumnTotal}
            totalAmountClass="text-sem-success"
            accentClass="bg-sem-success"
          >
            {wonColumnCount === 0 ? (
              <p className="rounded-2xl border border-dashed border-emerald-200/80 bg-white/50 py-8 text-center text-xs text-ink-muted">
                Belum ada deal won
              </p>
            ) : (
              <>
                {wonContracts.map((contract) => (
                  <Link
                    key={contract.id}
                    to={`/sales/contracts?selected=${contract.id}`}
                    className="flex flex-col gap-2.5 rounded-2xl border border-emerald-200/80 bg-white/95 p-3.5 shadow-xs transition-all hover:border-emerald-400 hover:shadow-md"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-bold text-ink-secondary">
                        {contract.contractNumber}
                      </span>
                      <span
                        className={cn(
                          'rounded-full border px-2 py-0.5 text-[10px] font-bold',
                          CONTRACT_STATUS_BADGES[contract.status],
                        )}
                      >
                        {CONTRACT_STATUS_LABELS[contract.status]}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm leading-snug font-bold text-ink-primary">
                        {contract.client.companyName}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-xs text-ink-secondary">
                        {contract.quotation.title}
                      </p>
                    </div>
                    <div className="flex items-end justify-between border-t border-slate-100 pt-2">
                      <div>
                        <p className="font-mono text-sm font-bold text-sem-success tabular-nums">
                          {formatCurrency(contract.totalValue)}
                        </p>
                        <p className="text-[10px] font-semibold text-ink-muted">
                          Termasuk PPN
                        </p>
                      </div>
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-900">
                        Kontrak
                      </span>
                    </div>
                  </Link>
                ))}
                {wonQuotationsWithoutContract.map((quotation) => (
                  <QuotationKanbanCard
                    key={quotation.id}
                    quotation={quotation}
                    highlightBorder="border-emerald-200/80"
                  />
                ))}
              </>
            )}
          </KanbanColumn>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Ringkasan Konversi Pipeline</CardTitle>
            <CardDescription>
              Perbandingan nilai deal won dengan pipeline aktif saat ini.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex items-end justify-between gap-3">
              <div className="flex flex-col">
                <span className="font-mono text-3xl font-extrabold text-brand-cyan tabular-nums">
                  {stats.stageShare}%
                </span>
                <span className="text-xs font-semibold text-ink-muted">
                  Deal Won dari total peluang
                </span>
              </div>
              <div className="text-right text-xs">
                <p className="font-mono font-bold text-ink-primary tabular-nums">
                  {formatCurrency(stats.wonAllValue)}
                </p>
                <p className="font-mono text-ink-muted tabular-nums">
                  dari {formatCurrency(stats.wonAllValue + stats.pipelineValue)}
                </p>
              </div>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200/70">
              <div
                className="brand-grad h-full rounded-full transition-all"
                style={{ width: `${stats.stageShare}%` }}
              />
            </div>
            <div className="grid grid-cols-3 gap-2.5 text-xs">
              <div className="rounded-2xl border border-white bg-white/85 p-3 shadow-xs">
                <p className="text-[11px] font-semibold text-ink-muted">
                  Terkirim
                </p>
                <p className="mt-0.5 font-mono text-base font-bold text-ink-primary tabular-nums">
                  {stats.sent.length}
                </p>
              </div>
              <div className="rounded-2xl border border-white bg-white/85 p-3 shadow-xs">
                <p className="text-[11px] font-semibold text-ink-muted">
                  Negosiasi
                </p>
                <p className="mt-0.5 font-mono text-base font-bold text-ink-primary tabular-nums">
                  {stats.negotiation.length}
                </p>
              </div>
              <div className="rounded-2xl border border-emerald-200/70 bg-emerald-50/70 p-3 shadow-xs">
                <p className="text-[11px] font-semibold text-emerald-800">
                  Deal Won
                </p>
                <p className="mt-0.5 font-mono text-base font-bold text-sem-success tabular-nums">
                  {stats.wonAll.length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Tindakan Selanjutnya</CardTitle>
            <CardDescription>
              {nextActions.length > 0
                ? `${nextActions.length} prioritas menunggu tindak lanjut`
                : 'Tidak ada tindakan mendesak saat ini'}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2.5">
            {nextActions.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-slate-200 bg-white/60 py-8 text-center text-xs text-ink-muted">
                Semua kontrak dan quotation sudah ditindaklanjuti.
              </p>
            ) : (
              nextActions.map((action) => {
                const Icon = action.icon
                return (
                  <div
                    key={action.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-white bg-white/85 p-3 shadow-xs transition-colors hover:border-sky-200"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-sky-100/90 text-brand-cyan">
                        <Icon className="size-4" />
                      </span>
                      <div className="flex min-w-0 flex-col">
                        <p className="truncate text-xs font-bold text-ink-primary">
                          {action.title}
                        </p>
                        <p className="truncate text-[11px] text-ink-secondary">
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
    </div>
  )
}
