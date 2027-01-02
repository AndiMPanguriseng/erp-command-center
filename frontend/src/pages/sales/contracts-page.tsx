import { FileSignature, Loader2, RefreshCw, Search } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ContractSalesDetail } from '@/components/sales/contract-sales-detail'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useContracts, useProjects } from '@/hooks/use-approval-center'
import { formatCurrency } from '@/lib/format'
import {
  CONTRACT_STATUS_BADGES,
  CONTRACT_STATUS_LABELS,
  SERVICE_TYPE_BADGES,
  SERVICE_TYPE_LABELS,
} from '@/lib/status'
import { cn } from '@/lib/utils'
import type { ContractStatus } from '@/types/contracts'

type StatusFilter = 'ALL' | ContractStatus

const STATUS_TABS: Array<{ value: StatusFilter; label: string }> = [
  { value: 'ALL', label: 'Semua' },
  { value: 'PENDING_APPROVAL', label: 'Menunggu' },
  { value: 'APPROVED', label: 'Disetujui' },
  { value: 'SIGNED', label: 'Signed' },
  { value: 'REJECTED', label: 'Ditolak' },
]

export function ContractsPage() {
  const [searchParams] = useSearchParams()
  const contractsQuery = useContracts()
  const projectsQuery = useProjects()

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL')
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(
    searchParams.get('selected'),
  )
  const [mobileOpen, setMobileOpen] = useState(false)

  const contracts = contractsQuery.data ?? []
  const projects = projectsQuery.data ?? []

  useEffect(() => {
    const fromQuery = searchParams.get('selected')
    if (fromQuery) {
      setSelectedId(fromQuery)
    }
  }, [searchParams])

  const counts = useMemo(() => {
    const result: Record<StatusFilter, number> = {
      ALL: contracts.length,
      DRAFT: 0,
      PENDING_APPROVAL: 0,
      APPROVED: 0,
      SIGNED: 0,
      REJECTED: 0,
    }
    for (const contract of contracts) {
      result[contract.status] += 1
    }
    return result
  }, [contracts])

  const filteredContracts = useMemo(() => {
    const keyword = search.trim().toLowerCase()
    return contracts.filter((contract) => {
      if (statusFilter !== 'ALL' && contract.status !== statusFilter) {
        return false
      }
      if (!keyword) {
        return true
      }
      return (
        contract.contractNumber.toLowerCase().includes(keyword) ||
        contract.client.companyName.toLowerCase().includes(keyword) ||
        contract.quotation.quotationCode.toLowerCase().includes(keyword)
      )
    })
  }, [contracts, statusFilter, search])

  const selectedContract =
    contracts.find((contract) => contract.id === selectedId) ?? null

  const selectContract = (id: string) => {
    setSelectedId(id)
    if (
      typeof window !== 'undefined' &&
      !window.matchMedia('(min-width: 1024px)').matches
    ) {
      setMobileOpen(true)
    }
  }

  if (contractsQuery.isLoading) {
    return (
      <div className="bento-glass flex items-center justify-center gap-2.5 rounded-3xl py-24 text-ink-secondary">
        <Loader2 className="size-5 animate-spin text-brand-cyan" />
        <span className="text-sm font-semibold">Memuat data kontrak...</span>
      </div>
    )
  }

  if (contractsQuery.isError) {
    return (
      <Card className="border-rose-200/90">
        <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
          <p className="text-sm font-bold text-ink-primary">
            Gagal memuat data kontrak
          </p>
          <p className="text-xs text-ink-secondary">
            Terjadi kendala koneksi ke server. Silakan coba lagi.
          </p>
          <Button
            type="button"
            variant="outline"
            className="gap-2"
            onClick={() => void contractsQuery.refetch()}
          >
            <RefreshCw className="size-3.5" />
            Coba Lagi
          </Button>
        </CardContent>
      </Card>
    )
  }

  const detailContent = selectedContract ? (
    <ContractSalesDetail
      key={selectedContract.id}
      contract={selectedContract}
      projects={projects}
    />
  ) : null

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-extrabold tracking-tight text-ink-primary">
          Manajemen Kontrak &amp; Tanda Tangan
        </h1>
        <p className="text-sm text-ink-secondary">
          Pantau approval kontrak, revisi kontrak yang ditolak, unggah dokumen
          bertanda tangan, dan lanjutkan ke pengajuan SPK.
        </p>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs
          value={statusFilter}
          onValueChange={(value) => setStatusFilter(value as StatusFilter)}
        >
          <TabsList className="h-auto flex-wrap gap-1 rounded-full p-1">
            {STATUS_TABS.map((tab) => (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className="h-8 gap-1.5 text-xs font-bold"
              >
                {tab.label}
                <span className="rounded-full bg-slate-900/10 px-1.5 py-0.5 font-mono text-[10px] font-bold tabular-nums">
                  {counts[tab.value]}
                </span>
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-muted" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari kode kontrak, klien, atau quotation..."
            className="h-10 rounded-full border-white/90 bg-white/85 pl-10 text-xs shadow-glass backdrop-blur-md"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_480px]">
        <Card className="min-w-0 py-0">
          <CardContent className="flex max-h-[calc(100vh-14rem)] flex-col gap-2.5 overflow-y-auto p-4">
            {filteredContracts.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-16 text-center">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-sky-50 text-brand-cyan">
                  <FileSignature className="size-5" />
                </span>
                <p className="text-sm font-bold text-ink-primary">
                  Tidak ada kontrak ditemukan
                </p>
                <p className="max-w-xs text-xs text-ink-secondary">
                  Konversi quotation menjadi kontrak melalui halaman Quotation.
                </p>
              </div>
            ) : (
              filteredContracts.map((contract) => {
                const hasSpk = projects.some(
                  (project) => project.contractId === contract.id,
                )
                const isSelected = contract.id === selectedId
                return (
                  <button
                    key={contract.id}
                    type="button"
                    onClick={() => selectContract(contract.id)}
                    className={cn(
                      'flex w-full flex-col gap-2 rounded-2xl border p-4 text-left shadow-xs transition-all',
                      contract.status === 'REJECTED' &&
                        'border-l-4 border-l-sem-danger',
                      contract.status === 'APPROVED' &&
                        'border-l-4 border-l-brand-cyan',
                      contract.status === 'SIGNED' &&
                        'border-l-4 border-l-sem-success',
                      isSelected
                        ? 'border-brand-cyan/60 bg-sky-50/80 shadow-glass ring-1 ring-brand-cyan/25'
                        : 'border-white/90 bg-white/88 hover:border-sky-200 hover:bg-white',
                    )}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-xs font-bold text-brand-cyan">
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
                      <div className="flex items-center gap-1.5">
                        {contract.status === 'SIGNED' && !hasSpk ? (
                          <span className="rounded-full border border-sky-200 bg-sky-100/90 px-2 py-0.5 text-[10px] font-bold text-sky-900">
                            Siap Ajukan SPK
                          </span>
                        ) : null}
                        <span
                          className={cn(
                            'shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-bold',
                            CONTRACT_STATUS_BADGES[contract.status],
                          )}
                        >
                          {CONTRACT_STATUS_LABELS[contract.status]}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 flex-col gap-0.5">
                        <span className="truncate text-sm font-bold text-ink-primary">
                          {contract.client.companyName}
                        </span>
                        <span className="truncate text-xs text-ink-secondary">
                          {contract.quotation.title} • Ref{' '}
                          <span className="font-mono font-semibold">
                            {contract.quotation.quotationCode}
                          </span>
                        </span>
                      </div>
                      <span
                        className={cn(
                          'shrink-0 font-mono text-sm font-extrabold tabular-nums',
                          contract.status === 'SIGNED'
                            ? 'text-sem-success'
                            : 'text-ink-primary',
                        )}
                      >
                        {formatCurrency(contract.totalValue)}
                      </span>
                    </div>
                    {contract.status === 'REJECTED' ? (
                      <p className="truncate rounded-xl border border-rose-200 bg-rose-50/90 px-2.5 py-1.5 text-[11px] font-semibold text-rose-800">
                        Perlu revisi
                        {contract.rejectionReason
                          ? `: ${contract.rejectionReason}`
                          : ''}
                      </p>
                    ) : null}
                  </button>
                )
              })
            )}
          </CardContent>
        </Card>

        <Card className="hidden py-0 lg:sticky lg:top-24 lg:flex lg:h-[calc(100vh-8rem)] lg:self-start">
          {detailContent ?? (
            <div className="flex h-full flex-col items-center justify-center gap-3 p-8 text-center">
              <span className="flex size-14 items-center justify-center rounded-2xl bg-sky-100/90 text-brand-cyan">
                <FileSignature className="size-6" />
              </span>
              <p className="text-sm font-bold text-ink-primary">
                Pilih kontrak untuk ditinjau
              </p>
              <p className="max-w-xs text-xs text-ink-secondary">
                Detail kontrak, rincian RAB/PPN, pratinjau cetak A4, dan unggah
                dokumen bertanda tangan tampil di sini.
              </p>
            </div>
          )}
        </Card>
      </div>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent
          side="right"
          showCloseButton={false}
          className="w-full p-0 sm:max-w-md data-[side=right]:w-full data-[side=right]:sm:max-w-md"
        >
          <SheetHeader className="sr-only">
            <SheetTitle>Detail Kontrak</SheetTitle>
            <SheetDescription>
              Detail kontrak dan aksi unggah dokumen bertanda tangan.
            </SheetDescription>
          </SheetHeader>
          {detailContent}
        </SheetContent>
      </Sheet>
    </div>
  )
}
