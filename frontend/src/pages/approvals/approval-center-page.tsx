import { ClipboardCheck, FileSignature, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { ApprovalHistoryTable } from '@/components/approvals/approval-history-table'
import { ContractApprovalCard } from '@/components/approvals/contract-approval-card'
import { ContractDetailPanel } from '@/components/approvals/contract-detail-panel'
import { SpkApprovalCard } from '@/components/approvals/spk-approval-card'
import { SpkDetailPanel } from '@/components/approvals/spk-detail-panel'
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
import {
  useContracts,
  useProjects,
} from '@/hooks/use-approval-center'
import { useAuth } from '@/hooks/use-auth'
import { cn } from '@/lib/utils'

type TabKey = 'contracts' | 'spk' | 'history'

function DetailPlaceholder() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 p-8 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-500">
        <FileSignature className="size-6" />
      </span>
      <p className="text-sm font-semibold text-slate-900">
        Pilih dokumen untuk ditinjau
      </p>
      <p className="max-w-xs text-xs text-slate-500">
        Detail kontrak atau SPK akan tampil di sini beserta aksi setujui, tolak,
        dan cetak PDF.
      </p>
    </div>
  )
}

export function ApprovalCenterPage() {
  const { user } = useAuth()
  const [tab, setTab] = useState<TabKey>('contracts')
  const [search, setSearch] = useState('')
  const [selectedContractId, setSelectedContractId] = useState<string | null>(
    null,
  )
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(
    null,
  )
  const [mobileOpen, setMobileOpen] = useState(false)

  const pendingContractsQuery = useContracts('PENDING_APPROVAL')
  const pendingProjectsQuery = useProjects('PENDING_APPROVAL')
  const allContractsQuery = useContracts()
  const allProjectsQuery = useProjects()

  const ownerName = user?.fullName ?? 'Owner'

  const pendingContracts = pendingContractsQuery.data ?? []
  const pendingProjects = pendingProjectsQuery.data ?? []

  const keyword = search.trim().toLowerCase()

  const filteredContracts = useMemo(
    () =>
      pendingContracts.filter(
        (contract) =>
          !keyword ||
          contract.contractNumber.toLowerCase().includes(keyword) ||
          contract.client.companyName.toLowerCase().includes(keyword) ||
          contract.quotation.sales.fullName.toLowerCase().includes(keyword),
      ),
    [pendingContracts, keyword],
  )

  const filteredProjects = useMemo(
    () =>
      pendingProjects.filter(
        (project) =>
          !keyword ||
          project.projectCode.toLowerCase().includes(keyword) ||
          project.title.toLowerCase().includes(keyword) ||
          project.client.companyName.toLowerCase().includes(keyword),
      ),
    [pendingProjects, keyword],
  )

  const selectedContract =
    pendingContracts.find((contract) => contract.id === selectedContractId) ??
    null
  const selectedProject =
    pendingProjects.find((project) => project.id === selectedProjectId) ?? null

  const resetSelection = () => {
    setSelectedContractId(null)
    setSelectedProjectId(null)
    setMobileOpen(false)
  }

  const isDesktopViewport = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(min-width: 1024px)').matches

  const handleSelectContract = (id: string) => {
    setSelectedContractId(id)
    setSelectedProjectId(null)
    if (!isDesktopViewport()) {
      setMobileOpen(true)
    }
  }

  const handleSelectProject = (id: string) => {
    setSelectedProjectId(id)
    setSelectedContractId(null)
    if (!isDesktopViewport()) {
      setMobileOpen(true)
    }
  }

  const detailContent =
    tab === 'spk'
      ? selectedProject
        ? (
            <SpkDetailPanel
              project={selectedProject}
              ownerName={ownerName}
              onResolved={resetSelection}
            />
          )
        : null
      : selectedContract
        ? (
            <ContractDetailPanel
              contract={selectedContract}
              ownerName={ownerName}
              onResolved={resetSelection}
            />
          )
        : null

  return (
    <div className="flex flex-col gap-4">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Approval Center
        </h1>
        <p className="text-sm text-slate-500">
          Tinjau dan setujui kontrak serta SPK yang menunggu keputusan Owner.
        </p>
      </header>

      <Tabs
        value={tab}
        onValueChange={(value) => {
          setTab(value as TabKey)
          setSearch('')
          resetSelection()
        }}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <TabsList variant="line">
            <TabsTrigger value="contracts">
              Kontrak
              <span className="ml-1 rounded-full bg-amber-100 px-1.5 text-[10px] font-bold text-amber-700">
                {pendingContracts.length}
              </span>
            </TabsTrigger>
            <TabsTrigger value="spk">
              SPK
              <span className="ml-1 rounded-full bg-indigo-100 px-1.5 text-[10px] font-bold text-indigo-700">
                {pendingProjects.length}
              </span>
            </TabsTrigger>
            <TabsTrigger value="history">Riwayat</TabsTrigger>
          </TabsList>

          {tab !== 'history' ? (
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-slate-400" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Cari kode, klien, atau sales..."
                className="h-9 bg-white pl-8 text-xs"
              />
            </div>
          ) : null}
        </div>

        {tab === 'history' ? (
          <div className="mt-3">
            <ApprovalHistoryTable
              contracts={allContractsQuery.data ?? []}
              projects={allProjectsQuery.data ?? []}
              ownerName={ownerName}
              isLoading={
                allContractsQuery.isLoading || allProjectsQuery.isLoading
              }
            />
          </div>
        ) : (
          <div className="mt-3 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
            <Card className="border border-slate-200 shadow-sm">
              <CardContent className="flex max-h-[calc(100vh-16rem)] flex-col gap-2 overflow-y-auto">
                {tab === 'contracts' ? (
                  pendingContractsQuery.isLoading ? (
                    <div className="flex flex-col gap-2">
                      {[0, 1, 2].map((item) => (
                        <div
                          key={item}
                          className="h-20 w-full animate-pulse rounded-xl bg-slate-100"
                        />
                      ))}
                    </div>
                  ) : filteredContracts.length === 0 ? (
                    <div className="flex flex-col items-center gap-2 py-12 text-center">
                      <span className="flex size-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-500">
                        <ClipboardCheck className="size-5" />
                      </span>
                      <p className="text-sm font-semibold text-slate-900">
                        Tidak ada kontrak menunggu
                      </p>
                      <p className="max-w-xs text-xs text-slate-500">
                        Semua pengajuan kontrak dari Sales sudah diputuskan.
                      </p>
                    </div>
                  ) : (
                    filteredContracts.map((contract) => (
                      <ContractApprovalCard
                        key={contract.id}
                        contract={contract}
                        isSelected={contract.id === selectedContractId}
                        onSelect={() => handleSelectContract(contract.id)}
                      />
                    ))
                  )
                ) : pendingProjectsQuery.isLoading ? (
                  <div className="flex flex-col gap-2">
                    {[0, 1, 2].map((item) => (
                      <div
                        key={item}
                        className="h-20 w-full animate-pulse rounded-xl bg-slate-100"
                      />
                    ))}
                  </div>
                ) : filteredProjects.length === 0 ? (
                  <div className="flex flex-col items-center gap-2 py-12 text-center">
                    <span className="flex size-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-500">
                      <ClipboardCheck className="size-5" />
                    </span>
                    <p className="text-sm font-semibold text-slate-900">
                      Tidak ada SPK menunggu
                    </p>
                    <p className="max-w-xs text-xs text-slate-500">
                      Semua SPK sudah disetujui beserta PIC lapangannya.
                    </p>
                  </div>
                ) : (
                  filteredProjects.map((project) => (
                    <SpkApprovalCard
                      key={project.id}
                      project={project}
                      isSelected={project.id === selectedProjectId}
                      onSelect={() => handleSelectProject(project.id)}
                    />
                  ))
                )}
              </CardContent>
            </Card>

            <Card
              className={cn(
                'hidden border border-slate-200 shadow-sm lg:block',
                'lg:sticky lg:top-20 lg:max-h-[calc(100vh-10rem)]',
              )}
            >
              <CardContent className="h-full min-h-0 p-0">
                {detailContent ?? <DetailPlaceholder />}
              </CardContent>
            </Card>
          </div>
        )}
      </Tabs>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent
          side="right"
          showCloseButton={false}
          className="w-full p-0 sm:max-w-md"
        >
          <SheetHeader className="sr-only">
            <SheetTitle>Detail Persetujuan</SheetTitle>
            <SheetDescription>
              Tinjau dokumen dan pilih tindakan persetujuan.
            </SheetDescription>
          </SheetHeader>
          {detailContent ?? <DetailPlaceholder />}
        </SheetContent>
      </Sheet>
    </div>
  )
}
