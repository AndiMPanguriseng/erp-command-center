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
      <div className="flex items-center justify-center gap-2 py-24 text-slate-500">
        <Loader2 className="size-5 animate-spin" />
        <span className="text-sm">Memuat data kontrak...</span>
      </div>
    )
  }

  if (contractsQuery.isError) {
    return (
      <Card className="border border-rose-200 bg-white">
        <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
          <p className="text-sm font-semibold text-slate-900">
            Gagal memuat data kontrak
          </p>
          <p className="text-xs text-slate-500">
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
    <div className="flex flex-col gap-4">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Alur Kontrak &amp; Tanda Tangan
        </h1>
        <p className="text-sm text-slate-500">
          Pantau approval kontrak, revisi kontrak yang ditolak, unggah dokumen
          bertanda tangan, dan lanjutkan ke pengajuan SPK.
        </p>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs
          value={statusFilter}
          onValueChange={(value) => setStatusFilter(value as StatusFilter)}
        >
          <TabsList variant="line" className="flex-wrap">
            {STATUS_TABS.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value}>
                {tab.label}
                <span className="ml-1 rounded-full bg-slate-100 px-1.5 text-[10px] font-bold text-slate-600">
                  {counts[tab.value]}
                </span>
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari kode kontrak, klien, atau quotation..."
            className="h-9 bg-white pl-8 text-xs"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_460px]">
        <Card className="min-w-0 border border-slate-200 shadow-sm">
          <CardContent className="flex max-h-[calc(100vh-14rem)] flex-col gap-2 overflow-y-auto">
            {filteredContracts.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-14 text-center">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                  <FileSignature className="size-5" />
                </span>
                <p className="text-sm font-semibold text-slate-900">
                  Tidak ada kontrak ditemukan
                </p>
                <p className="max-w-xs text-xs text-slate-500">
                  Konversi quotation menjadi kontrak melalui halaman Quotation.
                </p>
              </div>
            ) : (
              filteredContracts.map((contract) => {
                const hasSpk = projects.some(
                  (project) => project.contractId === contract.id,
                )
                return (
                  <button
                    key={contract.id}
                    type="button"
                    onClick={() => selectContract(contract.id)}
                    className={cn(
                      'flex w-full flex-col gap-1.5 rounded-xl border p-3 text-left transition-colors',
                      contract.id === selectedId
                        ? 'border-sky-400 bg-sky-50/70'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50',
                    )}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-xs font-semibold text-sky-700">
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
                      <div className="flex items-center gap-1.5">
                        {contract.status === 'SIGNED' && !hasSpk ? (
                          <span className="rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-sky-800">
                            Siap Ajukan SPK
                          </span>
                        ) : null}
                        <span
                          className={cn(
                            'shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
                            CONTRACT_STATUS_BADGES[contract.status],
                          )}
                        >
                          {CONTRACT_STATUS_LABELS[contract.status]}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 flex-col">
                        <span className="truncate text-sm font-semibold text-slate-900">
                          {contract.client.companyName}
                        </span>
                        <span className="truncate text-xs text-slate-500">
                          {contract.quotation.title} • Ref{' '}
                          {contract.quotation.quotationCode}
                        </span>
                      </div>
                      <span className="shrink-0 text-xs font-semibold tabular-nums text-slate-900">
                        {formatCurrency(contract.totalValue)}
                      </span>
                    </div>
                    {contract.status === 'REJECTED' ? (
                      <p className="truncate rounded-md border border-rose-200 bg-rose-50 px-2 py-1 text-[11px] font-medium text-rose-700">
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

        <Card className="hidden border border-slate-200 shadow-sm lg:flex lg:sticky lg:top-20 lg:h-[calc(100vh-10rem)] lg:self-start">
          {detailContent ?? (
            <div className="flex h-full flex-col items-center justify-center gap-3 p-8 text-center">
              <span className="flex size-14 items-center justify-center rounded-2xl bg-sky-50 text-sky-700">
                <FileSignature className="size-6" />
              </span>
              <p className="text-sm font-semibold text-slate-900">
                Pilih kontrak untuk ditinjau
              </p>
              <p className="max-w-xs text-xs text-slate-500">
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
