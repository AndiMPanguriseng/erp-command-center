import {
  ArrowRight,
  FolderKanban,
  MapPin,
  Plus,
  RefreshCw,
  Search,
  Wrench,
  Zap,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BudgetAbsorptionBar } from '@/components/forms/budget-absorption-bar'
import { RetainerSpkForm } from '@/components/sales/retainer-spk-form'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useProjects } from '@/hooks/use-approval-center'
import { useAuth } from '@/hooks/use-auth'
import { useMapProjects } from '@/hooks/use-command-center'
import { formatCompactCurrency, formatCurrency } from '@/lib/format'
import {
  INVOICE_STATUS_BADGES,
  INVOICE_STATUS_LABELS,
  PIN_COLOR_BADGES,
  PIN_COLOR_LABELS,
  PROJECT_STATUS_BADGES,
  PROJECT_STATUS_LABELS,
  SERVICE_TYPE_BADGES,
  SERVICE_TYPE_LABELS,
} from '@/lib/status'
import { cn } from '@/lib/utils'
import type { ServiceType } from '@/types/contracts'
import type { MapProject } from '@/types/map'
import type {
  InvoiceStatus,
  ProjectStatus,
  ProjectSummary,
} from '@/types/projects'

type SortKey = 'newest' | 'value' | 'status'

const STATUS_ORDER: ProjectStatus[] = [
  'PENDING_APPROVAL',
  'APPROVED',
  'SURVEY',
  'IN_PROGRESS',
  'COMPLETED',
  'CANCELLED',
]

const STATUS_QUICK_PILLS: { value: ProjectStatus | 'ALL'; label: string }[] = [
  { value: 'ALL', label: 'Semua' },
  { value: 'IN_PROGRESS', label: 'Berjalan' },
  { value: 'PENDING_APPROVAL', label: 'Menunggu Approval' },
  { value: 'APPROVED', label: 'Disetujui' },
  { value: 'SURVEY', label: 'Survey' },
  { value: 'COMPLETED', label: 'Selesai' },
]

function HealthBadge({ project }: { project: MapProject | undefined }) {
  if (!project) {
    return null
  }
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold whitespace-nowrap',
        PIN_COLOR_BADGES[project.pinColor],
      )}
    >
      <span
        className={cn(
          'size-1.5 rounded-full',
          project.pinColor === 'GREEN'
            ? 'bg-emerald-500'
            : project.pinColor === 'AMBER'
              ? 'bg-amber-500'
              : 'bg-rose-600',
        )}
      />
      {PIN_COLOR_LABELS[project.pinColor]}
    </span>
  )
}

function ProgressCell({ project }: { project: ProjectSummary }) {
  const checklist = project.checklistSummary
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2 text-[11px]">
        <span className="font-mono font-bold tabular-nums text-brand-cyan">
          {project.progressPercent}%
          {checklist && checklist.total > 0
            ? ` • ${checklist.completed}/${checklist.total}`
            : ''}
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200/80">
        <div
          className="brand-grad h-full rounded-full transition-all"
          style={{ width: `${Math.min(project.progressPercent, 100)}%` }}
        />
      </div>
    </div>
  )
}

function sortProjects(
  projects: ProjectSummary[],
  sort: SortKey,
): ProjectSummary[] {
  const sorted = [...projects]
  if (sort === 'value') {
    return sorted.sort((a, b) => b.contractValue - a.contractValue)
  }
  if (sort === 'status') {
    return sorted.sort(
      (a, b) =>
        STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status),
    )
  }
  return sorted.sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  )
}

export function ProjectsPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<ProjectStatus | 'ALL'>('ALL')
  const [serviceType, setServiceType] = useState<ServiceType | 'ALL'>('ALL')
  const [payment, setPayment] = useState<InvoiceStatus | 'ALL'>('ALL')
  const [salesId, setSalesId] = useState('ALL')
  const [sort, setSort] = useState<SortKey>('newest')
  const [retainerOpen, setRetainerOpen] = useState(false)

  const isOwner = user?.role === 'OWNER'

  const projectsQuery = useProjects()
  const mapQuery = useMapProjects()

  const projects = useMemo(() => projectsQuery.data ?? [], [projectsQuery.data])
  const mapProjects = useMemo(() => mapQuery.data ?? [], [mapQuery.data])

  const mapById = useMemo(
    () => new Map(mapProjects.map((project) => [project.id, project])),
    [mapProjects],
  )

  const salesOptions = useMemo(
    () =>
      Array.from(
        new Map(
          mapProjects.map((project) => [project.salesId, project.salesName]),
        ),
      ).sort((a, b) => a[1].localeCompare(b[1])),
    [mapProjects],
  )

  const keyword = search.trim().toLowerCase()

  const filtered = useMemo(() => {
    const rows = projects.filter((project) => {
      const mapProject = mapById.get(project.id)
      const matchKeyword =
        !keyword ||
        project.projectCode.toLowerCase().includes(keyword) ||
        project.title.toLowerCase().includes(keyword) ||
        project.client.companyName.toLowerCase().includes(keyword) ||
        (project.unitSummary?.toLowerCase().includes(keyword) ?? false)
      const matchStatus = status === 'ALL' || project.status === status
      const matchServiceType =
        serviceType === 'ALL' || project.serviceType === serviceType
      const matchPayment =
        payment === 'ALL' || mapProject?.paymentStatus === payment
      const matchSales =
        salesId === 'ALL' || project.client.assignedSalesId === salesId

      return (
        matchKeyword &&
        matchStatus &&
        matchServiceType &&
        matchPayment &&
        matchSales
      )
    })

    return sortProjects(rows, sort)
  }, [projects, mapById, keyword, status, serviceType, payment, salesId, sort])

  const isLoading = projectsQuery.isLoading || mapQuery.isLoading
  const isError = projectsQuery.isError
  const hasActiveFilter =
    Boolean(keyword) ||
    status !== 'ALL' ||
    serviceType !== 'ALL' ||
    payment !== 'ALL' ||
    salesId !== 'ALL' ||
    sort !== 'newest'

  const selectClass =
    'h-9 cursor-pointer rounded-full border border-slate-200/90 bg-white/90 px-3.5 text-xs font-semibold text-ink-primary outline-none transition-colors focus:border-brand-cyan'

  const resetFilters = () => {
    setSearch('')
    setStatus('ALL')
    setServiceType('ALL')
    setPayment('ALL')
    setSalesId('ALL')
    setSort('newest')
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Header Row */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-extrabold tracking-tight text-ink-primary">
              Daftar Proyek &amp; SPK
            </h1>
            <span className="rounded-full border border-sky-200 bg-sky-100/90 px-3 py-0.5 font-mono text-xs font-bold text-sky-900 tabular-nums">
              {projects.length} Proyek
            </span>
          </div>
          <p className="text-xs font-medium text-ink-secondary">
            Pantau seluruh SPK, progres fisik lapangan, unit MEP/HVAC, dan
            serapan anggaran proyek.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="outline"
            className="h-10 gap-2 rounded-full bg-white/90 px-4 text-xs font-bold"
            render={<Link to="/map" />}
          >
            <MapPin className="size-4 text-brand-cyan" />
            Command Center Map
          </Button>
          {isOwner ? (
            <Button
              type="button"
              className="brand-grad shadow-cta h-10 gap-1.5 rounded-full px-5 text-xs font-bold text-white"
              onClick={() => setRetainerOpen(true)}
            >
              <Plus className="size-4" />
              Repeat Order Retainer
            </Button>
          ) : null}
        </div>
      </header>

      {/* Frosted Filter Bar Card */}
      <section className="bento-glass flex flex-col gap-3 rounded-3xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex h-9 w-full items-center gap-2 rounded-full border border-slate-200/90 bg-white/90 px-3.5 sm:w-64">
              <Search className="size-4 shrink-0 text-ink-muted" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Cari kode SPK, proyek, klien..."
                className="w-full border-0 bg-transparent p-0 text-xs font-medium text-ink-primary placeholder:text-ink-muted focus:ring-0 focus:outline-none"
              />
            </div>

            {STATUS_QUICK_PILLS.map((pill) => {
              const active = status === pill.value
              return (
                <button
                  key={pill.value}
                  type="button"
                  onClick={() => setStatus(pill.value)}
                  className={cn(
                    'rounded-full px-3.5 py-1.5 text-xs transition-all',
                    active
                      ? 'brand-grad shadow-cta font-bold text-white'
                      : 'border border-slate-200/90 bg-white/90 font-semibold text-ink-secondary hover:border-sky-200 hover:bg-sky-50/80 hover:text-brand-cyan',
                  )}
                >
                  {pill.label}
                </button>
              )
            })}
          </div>

          <select
            aria-label="Filter tipe layanan"
            value={serviceType}
            onChange={(event) =>
              setServiceType(event.target.value as ServiceType | 'ALL')
            }
            className={selectClass}
          >
            <option value="ALL">Semua Tipe Layanan</option>
            {(Object.keys(SERVICE_TYPE_LABELS) as ServiceType[]).map(
              (value) => (
                <option key={value} value={value}>
                  {SERVICE_TYPE_LABELS[value]}
                </option>
              ),
            )}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter pembayaran"
              value={payment}
              onChange={(event) =>
                setPayment(event.target.value as InvoiceStatus | 'ALL')
              }
              className={selectClass}
            >
              <option value="ALL">Pembayaran: Semua</option>
              {(Object.keys(INVOICE_STATUS_LABELS) as InvoiceStatus[]).map(
                (value) => (
                  <option key={value} value={value}>
                    {INVOICE_STATUS_LABELS[value]}
                  </option>
                ),
              )}
            </select>

            <select
              aria-label="Filter sales"
              value={salesId}
              onChange={(event) => setSalesId(event.target.value)}
              className={selectClass}
            >
              <option value="ALL">Sales: Semua</option>
              {salesOptions.map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>

            <select
              aria-label="Urutkan proyek"
              value={sort}
              onChange={(event) => setSort(event.target.value as SortKey)}
              className={selectClass}
            >
              <option value="newest">Urutkan: Terbaru</option>
              <option value="value">Nominal Tertinggi</option>
              <option value="status">Status</option>
            </select>
          </div>

          {hasActiveFilter ? (
            <button
              type="button"
              onClick={resetFilters}
              className="rounded-full px-3 py-1 text-xs font-bold text-brand-cyan hover:bg-sky-50"
            >
              Reset Filter
            </button>
          ) : null}
        </div>
      </section>

      {isError ? (
        <section className="bento-glass flex flex-col items-start gap-3 rounded-3xl border-rose-200/90 bg-rose-50/75 p-5">
          <div>
            <p className="text-sm font-bold text-rose-800">
              Gagal memuat daftar proyek
            </p>
            <p className="text-xs text-rose-700">
              Terjadi kendala saat menghubungi server. Coba lagi.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              void projectsQuery.refetch()
              void mapQuery.refetch()
            }}
            className="gap-2 rounded-full border-rose-300 bg-white text-xs font-bold text-rose-800 hover:bg-rose-100"
          >
            <RefreshCw className="size-3.5" />
            Coba lagi
          </Button>
        </section>
      ) : null}

      {isLoading ? (
        <div className="flex flex-col gap-3">
          {[0, 1, 2, 3].map((item) => (
            <div
              key={item}
              className="bento-glass h-20 w-full animate-pulse rounded-3xl"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <section className="bento-glass flex flex-col items-center gap-3 rounded-3xl px-6 py-14 text-center">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-sky-100/90 text-brand-cyan">
            <FolderKanban className="size-6" />
          </span>
          <p className="text-base font-bold text-ink-primary">
            Tidak ada proyek ditemukan
          </p>
          <p className="max-w-xs text-xs text-ink-secondary">
            Belum ada entri SPK atau proyek yang sesuai dengan filter saat ini.
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={resetFilters}
            className="mt-1 rounded-full bg-white/90 text-xs font-bold"
          >
            Reset Filter
          </Button>
        </section>
      ) : (
        <>
          {/* Main Bento Glass Table (Desktop) */}
          <section className="bento-glass hidden overflow-x-auto rounded-3xl p-5 lg:block">
            <Table className="text-xs">
              <TableHeader>
                <TableRow className="border-slate-200/80 hover:bg-transparent">
                  <TableHead className="pl-2">Kode &amp; Proyek</TableHead>
                  <TableHead>Klien &amp; Kota</TableHead>
                  <TableHead>PIC Lapangan</TableHead>
                  <TableHead className="min-w-[200px]">
                    Serapan Budget &amp; Progres
                  </TableHead>
                  <TableHead className="text-right">
                    Nilai &amp; Profit Riil
                  </TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="pr-2 text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-slate-200/70">
                {filtered.map((project) => {
                  const mapProject = mapById.get(project.id)
                  const checklist = project.checklistSummary
                  const profitValue = mapProject?.realNetProfit ?? null

                  return (
                    <TableRow
                      key={project.id}
                      className="border-slate-200/70 hover:bg-white/65"
                    >
                      <TableCell className="py-3.5 pl-2 align-top whitespace-normal">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Link
                            to={`/projects/${project.id}`}
                            className="font-mono text-xs font-bold text-brand-cyan hover:underline"
                          >
                            {project.projectCode}
                          </Link>
                          <span
                            className={cn(
                              'rounded-full border px-2 py-0.5 text-[10px] font-bold whitespace-nowrap',
                              SERVICE_TYPE_BADGES[project.serviceType],
                            )}
                          >
                            {SERVICE_TYPE_LABELS[project.serviceType]}
                          </span>
                        </div>
                        <p className="mt-1 font-bold text-ink-primary">
                          {project.title}
                        </p>
                        {project.unitSummary ? (
                          <p className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-ink-muted">
                            <Wrench className="size-3 shrink-0 text-brand-cyan/70" />
                            <span className="line-clamp-1">
                              {project.unitSummary}
                            </span>
                          </p>
                        ) : null}
                      </TableCell>

                      <TableCell className="py-3.5 align-top whitespace-normal">
                        <p className="font-semibold text-ink-primary">
                          {project.client.companyName}
                        </p>
                        <p className="mt-0.5 text-[11px] text-ink-muted">
                          {[project.city, project.province]
                            .filter(Boolean)
                            .join(', ') || '-'}
                        </p>
                      </TableCell>

                      <TableCell className="py-3.5 align-top whitespace-normal">
                        <p className="font-semibold text-ink-primary">
                          {project.fieldLead?.fullName ?? (
                            <span className="text-amber-700">Belum ada PIC</span>
                          )}
                        </p>
                        <p className="mt-0.5 text-[11px] text-ink-muted">
                          Sales: {project.client.assignedSales.fullName}
                        </p>
                      </TableCell>

                      <TableCell className="py-3.5 align-top whitespace-normal">
                        {mapProject ? (
                          <div className="flex max-w-[220px] flex-col gap-1">
                            <BudgetAbsorptionBar
                              compact
                              estimatedCost={project.estimatedCost}
                              approvedExpenses={mapProject.approvedExpenses}
                              progressPercent={project.progressPercent}
                            />
                            {checklist && checklist.total > 0 ? (
                              <span className="font-mono text-[10px] font-semibold tabular-nums text-ink-muted">
                                Checklist MEP: {checklist.completed}/
                                {checklist.total}
                              </span>
                            ) : null}
                          </div>
                        ) : (
                          <div className="max-w-[180px]">
                            <ProgressCell project={project} />
                          </div>
                        )}
                      </TableCell>

                      <TableCell className="py-3.5 text-right align-top">
                        <p className="font-mono font-bold tabular-nums text-ink-primary">
                          {formatCurrency(project.contractValue)}
                        </p>
                        {profitValue !== null ? (
                          <p
                            className={cn(
                              'mt-0.5 font-mono text-[11px] font-bold tabular-nums',
                              profitValue < 0
                                ? 'text-sem-danger'
                                : 'text-sem-success',
                            )}
                          >
                            Profit {formatCompactCurrency(profitValue)}
                          </p>
                        ) : (
                          <p className="mt-0.5 font-mono text-[11px] text-ink-muted">
                            —
                          </p>
                        )}
                      </TableCell>

                      <TableCell className="py-3.5 align-top">
                        <div className="flex flex-col items-start gap-1.5">
                          <span
                            className={cn(
                              'inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold whitespace-nowrap',
                              PROJECT_STATUS_BADGES[project.status],
                            )}
                          >
                            {PROJECT_STATUS_LABELS[project.status]}
                          </span>
                          <HealthBadge project={mapProject} />
                          {mapProject ? (
                            <span
                              className={cn(
                                'inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold whitespace-nowrap',
                                INVOICE_STATUS_BADGES[mapProject.paymentStatus],
                              )}
                            >
                              {INVOICE_STATUS_LABELS[mapProject.paymentStatus]}
                            </span>
                          ) : null}
                        </div>
                      </TableCell>

                      <TableCell className="py-3.5 pr-2 text-right align-top">
                        <Link
                          to={`/projects/${project.id}`}
                          className="inline-flex items-center gap-1 rounded-full bg-sky-50/90 px-3 py-1.5 text-xs font-bold text-brand-cyan transition-colors hover:bg-sky-100"
                        >
                          Detail
                          <ArrowRight className="size-3.5" />
                        </Link>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </section>

          {/* Mobile / Tablet Bento Cards */}
          <div className="flex flex-col gap-3 lg:hidden">
            {filtered.map((project) => {
              const mapProject = mapById.get(project.id)
              return (
                <Link
                  key={project.id}
                  to={`/projects/${project.id}`}
                  className="bento-glass flex flex-col gap-3.5 rounded-3xl p-4 transition-all hover:bg-white/90"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-xs font-bold text-brand-cyan">
                          {project.projectCode}
                        </span>
                        <span
                          className={cn(
                            'rounded-full border px-2 py-0.5 text-[10px] font-bold',
                            SERVICE_TYPE_BADGES[project.serviceType],
                          )}
                        >
                          {SERVICE_TYPE_LABELS[project.serviceType]}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-sm font-extrabold text-ink-primary">
                        {project.title}
                      </p>
                      <p className="truncate text-xs font-medium text-ink-secondary">
                        {project.client.companyName}
                        {project.city ? ` • ${project.city}` : ''}
                      </p>
                      {project.unitSummary ? (
                        <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-ink-muted">
                          <Wrench className="size-3 shrink-0 text-brand-cyan/70" />
                          <span className="truncate">{project.unitSummary}</span>
                        </p>
                      ) : null}
                    </div>
                    <span
                      className={cn(
                        'shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-bold',
                        PROJECT_STATUS_BADGES[project.status],
                      )}
                    >
                      {PROJECT_STATUS_LABELS[project.status]}
                    </span>
                  </div>

                  {mapProject ? (
                    <BudgetAbsorptionBar
                      compact
                      estimatedCost={project.estimatedCost}
                      approvedExpenses={mapProject.approvedExpenses}
                      progressPercent={project.progressPercent}
                    />
                  ) : (
                    <ProgressCell project={project} />
                  )}

                  <div className="grid grid-cols-2 gap-2.5 rounded-2xl border border-slate-200/80 bg-white/80 p-3">
                    <div>
                      <p className="text-[10px] font-bold tracking-wider text-ink-muted uppercase">
                        Nilai Kontrak
                      </p>
                      <p className="mt-0.5 font-mono text-xs font-extrabold tabular-nums text-ink-primary">
                        {formatCurrency(project.contractValue)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold tracking-wider text-ink-muted uppercase">
                        Profit Riil
                      </p>
                      <p
                        className={cn(
                          'mt-0.5 font-mono text-xs font-extrabold tabular-nums',
                          (mapProject?.realNetProfit ?? 0) < 0
                            ? 'text-sem-danger'
                            : 'text-sem-success',
                        )}
                      >
                        {mapProject
                          ? formatCurrency(mapProject.realNetProfit)
                          : '—'}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <HealthBadge project={mapProject} />
                      {mapProject ? (
                        <span
                          className={cn(
                            'rounded-full border px-2.5 py-0.5 text-[10px] font-bold',
                            INVOICE_STATUS_BADGES[mapProject.paymentStatus],
                          )}
                        >
                          {INVOICE_STATUS_LABELS[mapProject.paymentStatus]}
                        </span>
                      ) : null}
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-brand-cyan">
                      Detail <ArrowRight className="size-3.5" />
                    </span>
                  </div>
                </Link>
              )
            })}
          </div>

          <p className="text-xs font-semibold text-ink-muted">
            Menampilkan{' '}
            <span className="font-mono font-bold text-ink-primary tabular-nums">
              {filtered.length}
            </span>{' '}
            dari{' '}
            <span className="font-mono font-bold text-ink-primary tabular-nums">
              {projects.length}
            </span>{' '}
            proyek.
          </p>
        </>
      )}

      {isOwner ? (
        <Dialog open={retainerOpen} onOpenChange={setRetainerOpen}>
          <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-base font-bold text-ink-primary">
                <Zap className="size-4 text-brand-cyan" />
                Buat SPK Retainer Langsung
              </DialogTitle>
              <DialogDescription className="text-xs">
                Terbitkan SPK repeat order untuk klien retainer dan tugaskan
                PIC Lapangan sekaligus. SPK akan langsung berstatus APPROVED.
              </DialogDescription>
            </DialogHeader>
            {retainerOpen ? (
              <RetainerSpkForm
                mode="owner"
                onSuccess={(project) => {
                  setRetainerOpen(false)
                  void projectsQuery.refetch()
                  void mapQuery.refetch()
                  navigate(`/projects/${project.id}`)
                }}
                onCancel={() => setRetainerOpen(false)}
              />
            ) : null}
          </DialogContent>
        </Dialog>
      ) : null}
    </div>
  )
}
