import { ClipboardCheck, FileSignature, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { ApprovalHistoryTable } from '@/components/approvals/approval-history-table'
import { ContractApprovalCard } from '@/components/approvals/contract-approval-card'
import { ContractDetailPanel } from '@/components/approvals/contract-detail-panel'
import { SpkApprovalCard } from '@/components/approvals/spk-approval-card'
import { SpkDetailPanel } from '@/components/approvals/spk-detail-panel'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useContracts, useProjects } from '@/hooks/use-approval-center'
import { useAuth } from '@/hooks/use-auth'
import { formatCurrency } from '@/lib/format'
import { cn } from '@/lib/utils'

type TabKey = 'contracts' | 'spk' | 'history'

function DetailPlaceholder() {
  return (
    <div className="flex h-full min-h-[360px] flex-col items-center justify-center gap-3 p-10 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-sky-100/90 text-brand-cyan">
        <FileSignature className="size-6" />
      </span>
      <p className="text-sm font-bold text-ink-primary">
        Pilih dokumen untuk ditinjau
      </p>
      <p className="max-w-xs text-xs leading-relaxed text-ink-secondary">
        Detail kontrak atau SPK akan tampil di sini beserta rincian RAB,
        checklist teknis MEP/HVAC, pratinjau cetak A4, dan aksi persetujuan.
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

  const pendingContracts = useMemo(
    () => pendingContractsQuery.data ?? [],
    [pendingContractsQuery.data],
  )
  const pendingProjects = useMemo(
    () => pendingProjectsQuery.data ?? [],
    [pendingProjectsQuery.data],
  )

  const totalPendingValue = useMemo(
    () =>
      pendingContracts.reduce((sum, item) => sum + item.totalValue, 0) +
      pendingProjects.reduce((sum, item) => sum + item.contractValue, 0),
    [pendingContracts, pendingProjects],
  )

  const keyword = search.trim().toLowerCase()

  const filteredContracts = useMemo(
    () =>
      pendingContracts.filter(
        (contract) =>
          !keyword ||
          contract.contractNumber.toLowerCase().includes(keyword) ||
          contract.client.companyName.toLowerCase().includes(keyword) ||
          contract.quotation.sales.fullName.toLowerCase().includes(keyword) ||
          contract.quotation.title.toLowerCase().includes(keyword),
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
    filteredContracts[0] ??
    null
  const selectedProject =
    pendingProjects.find((project) => project.id === selectedProjectId) ??
    filteredProjects[0] ??
    null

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
    <div className="flex flex-col gap-5">
      {/* Header Row */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-extrabold tracking-tight text-ink-primary">
              Approval Center
            </h1>
            <span className="rounded-full border border-sky-200 bg-sky-100/90 px-3 py-0.5 text-xs font-bold text-sky-900">
              {pendingContracts.length + pendingProjects.length} Antrean
            </span>
          </div>
          <p className="text-xs font-medium text-ink-secondary">
            Gerbang keputusan Owner untuk Kontrak (Gerbang 1) dan SPK Lapangan
            (Gerbang 2).
          </p>
        </div>

        <div className="bento-glass flex items-center gap-2 rounded-full px-4 py-2">
          <span className="text-xs font-semibold text-ink-secondary">
            Total Nilai Tertahan:
          </span>
          <span className="font-mono text-sm font-extrabold tabular-nums text-brand-cyan">
            {formatCurrency(totalPendingValue)}
          </span>
        </div>
      </header>

      {/* Frosted Segmented Pill Tabs + Search Pill */}
      <Tabs
        value={tab}
        onValueChange={(value) => {
          setTab(value as TabKey)
          setSearch('')
          resetSelection()
        }}
        className="gap-5"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <TabsList className="bento-glass h-auto w-fit max-w-full flex-wrap justify-start gap-1 rounded-full p-1.5">
            <TabsTrigger
              value="contracts"
              className="h-9 rounded-full px-4 text-xs font-bold"
            >
              Kontrak Menunggu ({pendingContracts.length})
            </TabsTrigger>
            <TabsTrigger
              value="spk"
              className="h-9 rounded-full px-4 text-xs font-bold"
            >
              SPK Menunggu ({pendingProjects.length})
            </TabsTrigger>
            <TabsTrigger
              value="history"
              className="h-9 rounded-full px-4 text-xs font-bold"
            >
              Riwayat Keputusan
            </TabsTrigger>
          </TabsList>

          {tab !== 'history' ? (
            <div className="bento-glass flex h-10 w-full items-center gap-2 rounded-full px-4 sm:w-72">
              <Search className="size-4 shrink-0 text-ink-muted" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Cari kode, klien, atau sales..."
                className="w-full border-0 bg-transparent p-0 text-xs font-medium text-ink-primary placeholder:text-ink-muted focus:ring-0 focus:outline-none"
              />
            </div>
          ) : null}
        </div>

        {tab === 'history' ? (
          <ApprovalHistoryTable
            contracts={allContractsQuery.data ?? []}
            projects={allProjectsQuery.data ?? []}
            ownerName={ownerName}
            isLoading={
              allContractsQuery.isLoading || allProjectsQuery.isLoading
            }
          />
        ) : (
          <section className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
            {/* Left Queue (5 cols) */}
            <div className="flex flex-col gap-3 lg:col-span-5 lg:max-h-[calc(100vh-14.5rem)] lg:overflow-y-auto lg:pr-1">
              {tab === 'contracts' ? (
                pendingContractsQuery.isLoading ? (
                  <div className="flex flex-col gap-3">
                    {[0, 1, 2].map((item) => (
                      <div
                        key={item}
                        className="bento-glass h-32 w-full animate-pulse rounded-3xl"
                      />
                    ))}
                  </div>
                ) : filteredContracts.length === 0 ? (
                  <div className="bento-glass flex flex-col items-center gap-2.5 rounded-3xl px-6 py-12 text-center">
                    <span className="flex size-12 items-center justify-center rounded-2xl bg-emerald-100/90 text-sem-success">
                      <ClipboardCheck className="size-5" />
                    </span>
                    <p className="text-sm font-bold text-ink-primary">
                      Tidak ada kontrak menunggu
                    </p>
                    <p className="max-w-xs text-xs text-ink-secondary">
                      Semua pengajuan kontrak dari Sales sudah diputuskan.
                    </p>
                  </div>
                ) : (
                  filteredContracts.map((contract) => (
                    <ContractApprovalCard
                      key={contract.id}
                      contract={contract}
                      isSelected={selectedContract?.id === contract.id}
                      onSelect={() => handleSelectContract(contract.id)}
                    />
                  ))
                )
              ) : pendingProjectsQuery.isLoading ? (
                <div className="flex flex-col gap-3">
                  {[0, 1, 2].map((item) => (
                    <div
                      key={item}
                      className="bento-glass h-32 w-full animate-pulse rounded-3xl"
                    />
                  ))}
                </div>
              ) : filteredProjects.length === 0 ? (
                <div className="bento-glass flex flex-col items-center gap-2.5 rounded-3xl px-6 py-12 text-center">
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-emerald-100/90 text-sem-success">
                    <ClipboardCheck className="size-5" />
                  </span>
                  <p className="text-sm font-bold text-ink-primary">
                    Tidak ada SPK menunggu
                  </p>
                  <p className="max-w-xs text-xs text-ink-secondary">
                    Semua pengajuan SPK dari Sales sudah diputuskan.
                  </p>
                </div>
              ) : (
                filteredProjects.map((project) => (
                  <SpkApprovalCard
                    key={project.id}
                    project={project}
                    isSelected={selectedProject?.id === project.id}
                    onSelect={() => handleSelectProject(project.id)}
                  />
                ))
              )}
            </div>

            {/* Right Inspection Glass Panel (7 cols) */}
            <div
              className={cn(
                'bento-glass hidden overflow-hidden rounded-3xl lg:col-span-7 lg:flex lg:flex-col',
                'lg:sticky lg:top-20 lg:max-h-[calc(100vh-8rem)]',
              )}
            >
              {detailContent ?? <DetailPlaceholder />}
            </div>
          </section>
        )}
      </Tabs>

      {/* Mobile Inspection Drawer */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent
          side="right"
          showCloseButton
          className="w-full p-0 sm:max-w-lg"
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
