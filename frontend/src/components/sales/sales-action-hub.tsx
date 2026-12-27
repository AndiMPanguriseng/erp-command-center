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
      className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
    >
      <div className="flex flex-col gap-3 border-b border-slate-100 pb-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-0.5">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 text-[10px] font-bold tracking-wide text-sky-800 uppercase">
              <Target className="size-3" />
              Action Hub Prioritas
            </span>
            <span className="text-[11px] font-medium text-slate-500">
              {totalPriorityItems} item siap tindak lanjut
            </span>
          </div>
          <h2 className="text-base font-semibold text-slate-900">
            Zona Prioritas Penjualan &amp; Konversi
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
          <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <TrendingUp className="size-4" />
            </span>
            <div className="flex flex-col">
              <span className="text-[10px] font-semibold tracking-wide text-slate-500 uppercase">
                Win-Rate
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-base font-bold tabular-nums text-slate-900">
                  {hubData.winRate}%
                </span>
                <span className="text-[10px] text-slate-500 tabular-nums">
                  ({hubData.wonCount}/{hubData.closedCount})
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 rounded-xl border border-sky-200 bg-sky-50/70 px-3 py-2">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-sky-700 text-white">
              <Target className="size-4" />
            </span>
            <div className="flex flex-col">
              <span className="text-[10px] font-semibold tracking-wide text-sky-800 uppercase">
                Pipeline Aktif
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-base font-bold tabular-nums text-sky-900">
                  {formatCompactCurrency(hubData.activePipelineValue)}
                </span>
                <span className="text-[10px] text-sky-700 tabular-nums">
                  {hubData.activeCount} QT
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
        {/* 1. Quotation Hampir Expired */}
        <Card className="border border-amber-200/80 bg-amber-50/30 shadow-none">
          <CardContent className="flex h-full flex-col gap-2.5 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex size-7 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
                  <Clock className="size-4" />
                </span>
                <div>
                  <h3 className="text-xs font-semibold text-slate-900">
                    Quotation Hampir Expired
                  </h3>
                  <p className="text-[10px] text-slate-500">
                    SENT / NEGOTIATION berlaku ≤ 7 hari
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-bold tabular-nums text-amber-800 ring-1 ring-amber-200">
                {hubData.expiringQuotations.length}
              </span>
            </div>

            {hubData.expiringQuotations.length === 0 ? (
              <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-amber-200/80 bg-white/70 px-3 py-5 text-center text-[11px] text-slate-500">
                Tidak ada quotation mendekati masa berlaku dalam 7 hari ke depan.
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
                        className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white p-2.5"
                      >
                        <div className="flex min-w-0 flex-col gap-0.5">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-[11px] font-semibold text-sky-700">
                              {quotation.quotationCode}
                            </span>
                            <span
                              className={cn(
                                'inline-flex items-center gap-0.5 rounded-full border px-1.5 py-0.5 text-[10px] font-semibold',
                                isExpired
                                  ? 'border-rose-200 bg-rose-50 text-rose-700'
                                  : 'border-amber-200 bg-amber-50 text-amber-800',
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
                          <p className="truncate text-xs font-semibold text-slate-900">
                            {quotation.client.companyName}
                          </p>
                          <p className="truncate text-[11px] text-slate-500 tabular-nums">
                            {formatCompactCurrency(quotation.totalAmount)} • s/d{' '}
                            {formatDate(quotation.validUntil)}
                          </p>
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          size="xs"
                          className="shrink-0 gap-1 border-slate-200 bg-white text-sky-700 hover:bg-sky-50"
                          render={<Link to={`/sales/quotations/${quotation.id}`} />}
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
        <Card className="border border-sky-200/80 bg-sky-50/30 shadow-none">
          <CardContent className="flex h-full flex-col gap-2.5 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex size-7 items-center justify-center rounded-lg bg-sky-100 text-sky-700">
                  <FileSignature className="size-4" />
                </span>
                <div>
                  <h3 className="text-xs font-semibold text-slate-900">
                    Kontrak Siap Upload TTD
                  </h3>
                  <p className="text-[10px] text-slate-500">
                    Disetujui Owner — cetak &amp; unggah tanda tangan
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-bold tabular-nums text-sky-800 ring-1 ring-sky-200">
                {hubData.readyToSignContracts.length}
              </span>
            </div>

            {hubData.readyToSignContracts.length === 0 ? (
              <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-sky-200/80 bg-white/70 px-3 py-5 text-center text-[11px] text-slate-500">
                Belum ada kontrak berstatus APPROVED yang menunggu unggah TTD.
              </div>
            ) : (
              <div className="flex flex-1 flex-col gap-2">
                {hubData.readyToSignContracts.slice(0, 3).map((contract) => (
                  <div
                    key={contract.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white p-2.5"
                  >
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[11px] font-semibold text-sky-700">
                          {contract.contractNumber}
                        </span>
                        {contract.quotation.serviceType ? (
                          <span
                            className={cn(
                              'rounded-full border px-1.5 py-0.5 text-[9px] font-semibold',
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
                      <p className="truncate text-xs font-semibold text-slate-900">
                        {contract.client.companyName}
                      </p>
                      <p className="truncate text-[11px] text-slate-500 tabular-nums">
                        {formatCompactCurrency(contract.totalValue)} •{' '}
                        {contract.quotation.title}
                      </p>
                    </div>
                    <Button
                      type="button"
                      size="xs"
                      className="shrink-0 gap-1 bg-sky-700 text-white hover:bg-sky-800"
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
                    className="text-right text-[11px] font-semibold text-sky-700 hover:underline"
                  >
                    Lihat semua ({hubData.readyToSignContracts.length}) kontrak →
                  </Link>
                ) : null}
              </div>
            )}
          </CardContent>
        </Card>

        {/* 3. Klien Retainer Siap Repeat Order PM */}
        <Card className="border border-teal-200/80 bg-teal-50/30 shadow-none">
          <CardContent className="flex h-full flex-col gap-2.5 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex size-7 items-center justify-center rounded-lg bg-teal-100 text-teal-800">
                  <Repeat className="size-4" />
                </span>
                <div>
                  <h3 className="text-xs font-semibold text-slate-900">
                    Klien Retainer Siap Repeat Order PM
                  </h3>
                  <p className="text-[10px] text-slate-500">
                    Ajukan SPK PM berkala 1-klik tanpa kontrak baru
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-bold tabular-nums text-teal-800 ring-1 ring-teal-200">
                {hubData.retainerClients.length}
              </span>
            </div>

            {hubData.retainerClients.length === 0 ? (
              <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-teal-200/80 bg-white/70 px-3 py-5 text-center text-[11px] text-slate-500">
                Belum ada klien bertipe RETAINER yang terdaftar.
              </div>
            ) : (
              <div className="flex flex-1 flex-col gap-2">
                {hubData.retainerClients.slice(0, 3).map((client) => (
                  <div
                    key={client.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white p-2.5"
                  >
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <p className="truncate text-xs font-semibold text-slate-900">
                        {client.companyName}
                      </p>
                      <p className="truncate text-[11px] text-slate-500">
                        PIC: {client.contactPerson} • {client._count.projects}{' '}
                        SPK tercatat
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="xs"
                      className="shrink-0 gap-1 border-teal-200 bg-teal-50 text-teal-800 hover:bg-teal-100"
                      render={
                        <Link to={`/sales/projects?clientId=${client.id}`} />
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
                    className="text-right text-[11px] font-semibold text-teal-800 hover:underline"
                  >
                    Lihat semua ({hubData.retainerClients.length}) klien retainer →
                  </Link>
                ) : null}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </section>
  )
}
