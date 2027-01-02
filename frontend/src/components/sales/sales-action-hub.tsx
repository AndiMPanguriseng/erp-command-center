import {
  AlertTriangle,
  ArrowUpRight,
  Clock,
  FileSignature,
  Repeat,
  Target,
  TrendingUp,
} from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { formatCompactCurrency, formatDate } from '@/lib/format'
import { SERVICE_TYPE_BADGES, SERVICE_TYPE_LABELS } from '@/lib/status'
import { cn } from '@/lib/utils'
import type { Contract } from '@/types/contracts'
import type { Client, Quotation } from '@/types/sales'

interface ExpiringQuotationItem {
  quotation: Quotation
  daysLeft: number
}

function getDaysUntil(isoDate: string, nowStartMs: number): number {
  const parsed = new Date(isoDate)
  if (Number.isNaN(parsed.getTime())) {
    return Number.POSITIVE_INFINITY
  }
  const targetStart = new Date(
    parsed.getFullYear(),
    parsed.getMonth(),
    parsed.getDate(),
  ).getTime()
  return Math.round((targetStart - nowStartMs) / 86_400_000)
}

export function SalesActionHub({
  quotations,
  contracts,
  clients,
}: {
  quotations: Quotation[]
  contracts: Contract[]
  clients: Client[]
}) {
  const hubData = useMemo(() => {
    const now = new Date()
    const nowStartMs = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
    ).getTime()

    const expiringQuotations: ExpiringQuotationItem[] = quotations
      .filter(
        (item) =>
          (item.status === 'SENT' || item.status === 'NEGOTIATION') &&
          Boolean(item.validUntil),
      )
      .map((quotation) => ({
        quotation,
        daysLeft: getDaysUntil(quotation.validUntil as string, nowStartMs),
      }))
      .filter((entry) => entry.daysLeft <= 7)
      .sort((a, b) => a.daysLeft - b.daysLeft)

    const readyToSignContracts = contracts
      .filter((contract) => contract.status === 'APPROVED')
      .sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      )

    const retainerClients = clients
      .filter((client) => client.type === 'RETAINER')
      .sort((a, b) => b._count.projects - a._count.projects)

    const wonCount = quotations.filter((item) => item.status === 'WON').length
    const lostCount = quotations.filter((item) => item.status === 'LOST').length
    const closedCount = wonCount + lostCount
    const winRate =
      closedCount > 0 ? Math.round((wonCount / closedCount) * 100) : 0

    const activeQuotations = quotations.filter(
      (item) =>
        item.status === 'DRAFT' ||
        item.status === 'SENT' ||
        item.status === 'NEGOTIATION',
    )
    const activePipelineValue = activeQuotations.reduce(
      (sum, item) => sum + item.totalAmount,
      0,
    )

    return {
      expiringQuotations,
      readyToSignContracts,
      retainerClients,
      wonCount,
      lostCount,
      closedCount,
      winRate,
      activeCount: activeQuotations.length,
      activePipelineValue,
    }
  }, [quotations, contracts, clients])

  const totalPriorityItems =
    hubData.expiringQuotations.length +
    hubData.readyToSignContracts.length +
    hubData.retainerClients.length

  return (
    <section
      aria-label="Sales Action Hub"
      className="flex flex-col gap-4"
    >
      {/* Zone 1: 4 Compact Frosted Bento Alert Tiles */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Link
          to="/sales/quotations"
          className="bento-glass group flex items-center gap-3.5 rounded-2xl p-4 transition-all hover:border-amber-300/90 hover:shadow-rail"
        >
          <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-amber-100/90 text-amber-800 transition-transform group-hover:scale-105">
            <Clock className="size-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-ink-secondary">
              Quotation Hampir Expired
            </p>
            <p className="mt-0.5 truncate text-sm font-extrabold text-ink-primary">
              <span className="font-mono tabular-nums">
                {hubData.expiringQuotations.length}
              </span>{' '}
              penawaran ≤ 7 hari
            </p>
          </div>
        </Link>

        <Link
          to="/sales/contracts"
          className="bento-glass group flex items-center gap-3.5 rounded-2xl p-4 transition-all hover:border-sky-300/90 hover:shadow-rail"
        >
          <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-sky-100/90 text-sky-800 transition-transform group-hover:scale-105">
            <FileSignature className="size-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-ink-secondary">
              Kontrak Siap TTD Klien
            </p>
            <p className="mt-0.5 truncate text-sm font-extrabold text-ink-primary">
              <span className="font-mono tabular-nums">
                {hubData.readyToSignContracts.length}
              </span>{' '}
              kontrak APPROVED
            </p>
          </div>
        </Link>

        <Link
          to="/sales/repeat-order"
          className="bento-glass group flex items-center gap-3.5 rounded-2xl p-4 transition-all hover:border-emerald-300/90 hover:shadow-rail"
        >
          <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-100/90 text-emerald-800 transition-transform group-hover:scale-105">
            <Repeat className="size-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-ink-secondary">
              Klien Retainer Siap PM
            </p>
            <p className="mt-0.5 truncate text-sm font-extrabold text-ink-primary">
              <span className="font-mono tabular-nums">
                {hubData.retainerClients.length}
              </span>{' '}
              klien retainer aktif
            </p>
          </div>
        </Link>

        <Link
          to="/sales/quotations"
          className="bento-glass group flex items-center gap-3.5 rounded-2xl p-4 transition-all hover:border-blue-300/90 hover:shadow-rail"
        >
          <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-blue-100/90 text-blue-800 transition-transform group-hover:scale-105">
            <TrendingUp className="size-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-ink-secondary">
              Win-Rate &amp; Pipeline Aktif
            </p>
            <p className="mt-0.5 flex items-baseline gap-1.5 truncate font-mono text-sm font-extrabold text-ink-primary tabular-nums">
              <span>{hubData.winRate}%</span>
              <span className="text-xs font-bold text-sem-success">
                {formatCompactCurrency(hubData.activePipelineValue)}
              </span>
            </p>
          </div>
        </Link>
      </div>

      {/* Priority Action Queues Bento Container */}
      <div className="bento-glass flex flex-col gap-3.5 rounded-3xl p-5">
        <div className="flex flex-col gap-2 border-b border-slate-200/70 pb-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full border border-sky-200/90 bg-sky-100/90 px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-sky-900 uppercase">
                <Target className="size-3" />
                Action Hub Prioritas
              </span>
              <span className="font-mono text-[11px] font-semibold text-ink-muted tabular-nums">
                {totalPriorityItems} item siap tindak lanjut
              </span>
            </div>
            <h2 className="text-base font-bold tracking-tight text-ink-primary">
              Zona Prioritas Penjualan &amp; Konversi
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white/85 px-3 py-1 font-medium text-ink-secondary">
              Won/Closed:
              <strong className="font-mono font-bold text-ink-primary tabular-nums">
                {hubData.wonCount}/{hubData.closedCount}
              </strong>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200/80 bg-sky-50/90 px-3 py-1 font-medium text-sky-900">
              Aktif:
              <strong className="font-mono font-bold tabular-nums">
                {hubData.activeCount} QT
              </strong>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-3">
          {/* 1. Quotation Hampir Expired */}
          <Card className="glass-mini rounded-2xl border-amber-200/80 bg-amber-50/35 py-0 shadow-none">
            <CardContent className="flex h-full flex-col gap-2.5 p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-8 items-center justify-center rounded-xl bg-amber-100/90 text-amber-800">
                    <Clock className="size-4" />
                  </span>
                  <div>
                    <h3 className="text-xs font-bold text-ink-primary">
                      Quotation Hampir Expired
                    </h3>
                    <p className="text-[11px] text-ink-muted">
                      SENT / NEGOTIATION berlaku ≤ 7 hari
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 font-mono text-[11px] font-bold text-amber-900 tabular-nums">
                  {hubData.expiringQuotations.length}
                </span>
              </div>

              {hubData.expiringQuotations.length === 0 ? (
                <div className="flex flex-1 items-center justify-center rounded-2xl border border-dashed border-amber-200/90 bg-white/75 px-3 py-5 text-center text-xs text-ink-muted">
                  Tidak ada quotation mendekati masa berlaku dalam 7 hari ke
                  depan.
                </div>
              ) : (
                <div className="flex flex-1 flex-col gap-2">
                  {hubData.expiringQuotations
                    .slice(0, 3)
                    .map(({ quotation, daysLeft }) => {
                      const isExpired = daysLeft < 0
                      const isToday = daysLeft === 0
                      return (
                        <div
                          key={quotation.id}
                          className="flex items-center justify-between gap-2 rounded-2xl border border-white bg-white/90 p-3 shadow-xs transition-all hover:border-amber-200"
                        >
                          <div className="flex min-w-0 flex-col gap-0.5">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-mono text-[11px] font-bold text-brand-cyan">
                                {quotation.quotationCode}
                              </span>
                              <span
                                className={cn(
                                  'inline-flex items-center gap-0.5 rounded-full border px-2 py-0.5 text-[10px] font-bold',
                                  isExpired
                                    ? 'border-rose-200 bg-rose-100 text-rose-800'
                                    : 'border-amber-200 bg-amber-100 text-amber-900',
                                )}
                              >
                                {isExpired ? (
                                  <>
                                    <AlertTriangle className="size-2.5" />
                                    Lewat {Math.abs(daysLeft)} hr
                                  </>
                                ) : isToday ? (
                                  'Berakhir hari ini'
                                ) : (
                                  `Sisa ${daysLeft} hr`
                                )}
                              </span>
                            </div>
                            <p className="truncate text-xs font-bold text-ink-primary">
                              {quotation.client.companyName}
                            </p>
                            <p className="truncate font-mono text-[11px] text-ink-muted tabular-nums">
                              {formatCompactCurrency(quotation.totalAmount)} •
                              s/d {formatDate(quotation.validUntil)}
                            </p>
                          </div>
                          <Button
                            type="button"
                            variant="outline"
                            size="xs"
                            className="shrink-0 gap-1"
                            render={
                              <Link to={`/sales/quotations/${quotation.id}`} />
                            }
                          >
                            Detail
                            <ArrowUpRight className="size-3" />
                          </Button>
                        </div>
                      )
                    })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* 2. Kontrak Siap Upload TTD */}
          <Card className="glass-mini rounded-2xl border-sky-200/80 bg-sky-50/35 py-0 shadow-none">
            <CardContent className="flex h-full flex-col gap-2.5 p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-8 items-center justify-center rounded-xl bg-sky-100/90 text-sky-800">
                    <FileSignature className="size-4" />
                  </span>
                  <div>
                    <h3 className="text-xs font-bold text-ink-primary">
                      Kontrak Siap Upload TTD
                    </h3>
                    <p className="text-[11px] text-ink-muted">
                      Disetujui Owner — cetak &amp; unggah tanda tangan
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-sky-100 px-2.5 py-0.5 font-mono text-[11px] font-bold text-sky-900 tabular-nums">
                  {hubData.readyToSignContracts.length}
                </span>
              </div>

              {hubData.readyToSignContracts.length === 0 ? (
                <div className="flex flex-1 items-center justify-center rounded-2xl border border-dashed border-sky-200/90 bg-white/75 px-3 py-5 text-center text-xs text-ink-muted">
                  Belum ada kontrak berstatus APPROVED yang menunggu unggah TTD.
                </div>
              ) : (
                <div className="flex flex-1 flex-col gap-2">
                  {hubData.readyToSignContracts.slice(0, 3).map((contract) => (
                    <div
                      key={contract.id}
                      className="flex items-center justify-between gap-2 rounded-2xl border border-white bg-white/90 p-3 shadow-xs transition-all hover:border-sky-200"
                    >
                      <div className="flex min-w-0 flex-col gap-0.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-[11px] font-bold text-brand-cyan">
                            {contract.contractNumber}
                          </span>
                          {contract.quotation.serviceType ? (
                            <span
                              className={cn(
                                'rounded-full border px-2 py-0.5 text-[9px] font-bold',
                                SERVICE_TYPE_BADGES[
                                  contract.quotation.serviceType
                                ],
                              )}
                            >
                              {
                                SERVICE_TYPE_LABELS[
                                  contract.quotation.serviceType
                                ]
                              }
                            </span>
                          ) : null}
                        </div>
                        <p className="truncate text-xs font-bold text-ink-primary">
                          {contract.client.companyName}
                        </p>
                        <p className="truncate text-[11px] text-ink-muted">
                          <span className="font-mono font-semibold tabular-nums">
                            {formatCompactCurrency(contract.totalValue)}
                          </span>{' '}
                          • {contract.quotation.title}
                        </p>
                      </div>
                      <Button
                        type="button"
                        size="xs"
                        className="shrink-0 gap-1"
                        render={
                          <Link
                            to={`/sales/contracts?selected=${contract.id}`}
                          />
                        }
                      >
                        Upload TTD
                        <ArrowUpRight className="size-3" />
                      </Button>
                    </div>
                  ))}
                  {hubData.readyToSignContracts.length > 3 ? (
                    <Link
                      to="/sales/contracts"
                      className="text-right text-[11px] font-bold text-brand-cyan hover:underline"
                    >
                      Lihat semua ({hubData.readyToSignContracts.length})
                      kontrak →
                    </Link>
                  ) : null}
                </div>
              )}
            </CardContent>
          </Card>

          {/* 3. Klien Retainer Siap Repeat Order PM */}
          <Card className="glass-mini rounded-2xl border-emerald-200/80 bg-emerald-50/35 py-0 shadow-none">
            <CardContent className="flex h-full flex-col gap-2.5 p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-8 items-center justify-center rounded-xl bg-emerald-100/90 text-emerald-800">
                    <Repeat className="size-4" />
                  </span>
                  <div>
                    <h3 className="text-xs font-bold text-ink-primary">
                      Klien Retainer Siap Repeat Order PM
                    </h3>
                    <p className="text-[11px] text-ink-muted">
                      Ajukan SPK PM berkala 1-klik tanpa kontrak baru
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-mono text-[11px] font-bold text-emerald-900 tabular-nums">
                  {hubData.retainerClients.length}
                </span>
              </div>

              {hubData.retainerClients.length === 0 ? (
                <div className="flex flex-1 items-center justify-center rounded-2xl border border-dashed border-emerald-200/90 bg-white/75 px-3 py-5 text-center text-xs text-ink-muted">
                  Belum ada klien bertipe RETAINER yang terdaftar.
                </div>
              ) : (
                <div className="flex flex-1 flex-col gap-2">
                  {hubData.retainerClients.slice(0, 3).map((client) => (
                    <div
                      key={client.id}
                      className="flex items-center justify-between gap-2 rounded-2xl border border-white bg-white/90 p-3 shadow-xs transition-all hover:border-emerald-200"
                    >
                      <div className="flex min-w-0 flex-col gap-0.5">
                        <p className="truncate text-xs font-bold text-ink-primary">
                          {client.companyName}
                        </p>
                        <p className="truncate text-[11px] text-ink-muted">
                          PIC: {client.contactPerson} •{' '}
                          <span className="font-mono font-semibold tabular-nums">
                            {client._count.projects}
                          </span>{' '}
                          SPK tercatat
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        className="shrink-0 gap-1 border-emerald-200 bg-emerald-50/90 text-emerald-800 hover:bg-emerald-100 hover:text-emerald-900"
                        render={
                          <Link
                            to={`/sales/repeat-order?clientId=${client.id}`}
                          />
                        }
                      >
                        Repeat PM
                        <ArrowUpRight className="size-3" />
                      </Button>
                    </div>
                  ))}
                  {hubData.retainerClients.length > 3 ? (
                    <Link
                      to="/sales/repeat-order"
                      className="text-right text-[11px] font-bold text-sem-success hover:underline"
                    >
                      Lihat semua ({hubData.retainerClients.length}) klien
                      retainer →
                    </Link>
                  ) : null}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  )
}
