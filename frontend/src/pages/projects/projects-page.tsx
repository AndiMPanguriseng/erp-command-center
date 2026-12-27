import {
  ArrowUpRight,
  FolderKanban,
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
import { Card, CardContent } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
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
import { formatCurrency } from '@/lib/format'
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

function HealthBadge({ project }: { project: MapProject | undefined }) {
  if (!project) {
    return <span className="text-xs text-slate-400">—</span>
  }
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap',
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
  return (
    <div className="flex items-center gap-2">
      <div className="h-2 w-20 overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-sky-700"
          style={{ width: `${Math.min(project.progressPercent, 100)}%` }}
        />
      </div>
      <span className="text-[11px] font-semibold tabular-nums text-slate-600">
        {project.progressPercent}%
      </span>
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
  const [payment, setPayment] = useState<InvoiceStatus | 'ALL'>('ALL')
  const [salesId, setSalesId] = useState('ALL')
  const [sort, setSort] = useState<SortKey>('newest')
  const [retainerOpen, setRetainerOpen] = useState(false)

  const isOwner = user?.role === 'OWNER'

  const projectsQuery = useProjects()
  const mapQuery = useMapProjects()

  const projects = projectsQuery.data ?? []
  const mapProjects = mapQuery.data ?? []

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
      const matchPayment =
        payment === 'ALL' || mapProject?.paymentStatus === payment
      const matchSales =
        salesId === 'ALL' || project.client.assignedSalesId === salesId

      return matchKeyword && matchStatus && matchPayment && matchSales
    })

    return sortProjects(rows, sort)
  }, [projects, mapById, keyword, status, payment, salesId, sort])

  const isLoading = projectsQuery.isLoading || mapQuery.isLoading
  const isError = projectsQuery.isError
  const selectClass =
    'h-9 cursor-pointer rounded-lg border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-700 outline-none focus:border-sky-600'

  const resetFilters = () => {
    setSearch('')
    setStatus('ALL')
    setPayment('ALL')
    setSalesId('ALL')
    setSort('newest')
  }

  return (
    <div className="flex flex-col gap-4">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Daftar Proyek &amp; SPK
          </h1>
          <p className="text-sm text-slate-500">
            Pantau seluruh SPK, progres lapangan, unit MEP/HVAC, dan serapan
            biaya proyek.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            className="w-fit gap-2"
            render={<Link to="/map" />}
          >
            <FolderKanban className="size-4" />
            Buka Peta Command Center
          </Button>
          {isOwner ? (
            <Button
              type="button"
              className="w-fit gap-2 bg-sky-700 text-white hover:bg-sky-800"
              onClick={() => setRetainerOpen(true)}
            >
              <Zap className="size-4" />
              Buat SPK Retainer
            </Button>
          ) : null}
        </div>
      </header>

      <Card className="border border-slate-200 shadow-sm">
        <CardContent className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <div className="relative min-w-0 flex-1 sm:min-w-[220px]">
            <Search className="absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari kode SPK, judul, unit, atau nama klien..."
              className="h-9 bg-white pl-8 text-xs"
            />
          </div>

          <select
            aria-label="Filter status proyek"
            value={status}
            onChange={(event) =>
              setStatus(event.target.value as ProjectStatus | 'ALL')
            }
            className={selectClass}
          >
            <option value="ALL">Status: Semua</option>
            {STATUS_ORDER.map((value) => (
              <option key={value} value={value}>
                {PROJECT_STATUS_LABELS[value]}
              </option>
            ))}
          </select>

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
        </CardContent>
      </Card>

      {isError ? (
        <Card className="border border-rose-200 bg-rose-50/60 shadow-none">
          <CardContent className="flex flex-col items-start gap-3 py-4">
            <div>
              <p className="text-sm font-semibold text-rose-700">
                Gagal memuat daftar proyek
              </p>
              <p className="text-xs text-rose-600">
                Terjadi kendala saat menghubungi server. Coba lagi.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                projectsQuery.refetch()
                mapQuery.refetch()
              }}
              className="gap-2 border-rose-300 bg-white text-rose-700 hover:bg-rose-100"
            >
              <RefreshCw className="size-4" />
              Coba lagi
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {isLoading ? (
        <div className="flex flex-col gap-2">
          {[0, 1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-16 w-full animate-pulse rounded-xl bg-slate-100"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Card className="border border-dashed border-slate-200 shadow-none">
          <CardContent className="flex flex-col items-center gap-2 py-12 text-center">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <FolderKanban className="size-5" />
            </span>
            <p className="text-sm font-semibold text-slate-900">
              Tidak ada proyek ditemukan
            </p>
            <p className="max-w-xs text-xs text-slate-500">
              Belum ada entri yang sesuai dengan filter saat ini.
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={resetFilters}
              className="mt-1"
            >
              Reset Filter
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <Card className="hidden border border-slate-200 shadow-sm lg:block">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50">
                    <TableHead className="pl-4 text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                      Kode SPK &amp; Layanan
                    </TableHead>
                    <TableHead className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                      Klien &amp; Unit
                    </TableHead>
                    <TableHead className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                      Sales / PIC
                    </TableHead>
                    <TableHead className="min-w-[180px] text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                      Serapan &amp; Progres
                    </TableHead>
                    <TableHead className="text-right text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                      Nilai Kontrak
                    </TableHead>
                    <TableHead className="text-right text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                      Profit Riil
                    </TableHead>
                    <TableHead className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                      Status
                    </TableHead>
                    <TableHead className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                      Pembayaran
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((project) => {
                    const mapProject = mapById.get(project.id)
                    return (
                      <TableRow key={project.id}>
                        <TableCell className="pl-4 align-top">
                          <Link
                            to={`/projects/${project.id}`}
                            className="font-mono text-xs font-semibold text-sky-700 hover:underline"
                          >
                            {project.projectCode}
                          </Link>
                          <div className="mt-1 flex flex-wrap items-center gap-1">
                            <span
                              className={cn(
                                'rounded-full border px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap',
                                SERVICE_TYPE_BADGES[project.serviceType],
                              )}
                            >
                              {SERVICE_TYPE_LABELS[project.serviceType]}
                            </span>
                            <span className="text-[11px] text-slate-500">
                              {PROJECT_STATUS_LABELS[project.status]}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="align-top">
                          <p className="text-sm font-medium text-slate-900">
                            {project.client.companyName}
                          </p>
                          {project.unitSummary ? (
                            <p className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-sky-800">
                              <Wrench className="size-3 shrink-0 text-sky-600" />
                              <span className="line-clamp-1">
                                {project.unitSummary}
                              </span>
                            </p>
                          ) : null}
                          <p className="text-[11px] text-slate-500">
                            {[project.city, project.province]
                              .filter(Boolean)
                              .join(', ') || '-'}
                          </p>
                        </TableCell>
                        <TableCell className="align-top text-xs text-slate-600">
                          {project.client.assignedSales.fullName}
                          <span className="text-slate-400"> / </span>
                          {project.fieldLead?.fullName ?? 'Belum ada PIC'}
                        </TableCell>
                        <TableCell className="align-top">
                          {mapProject ? (
                            <BudgetAbsorptionBar
                              compact
                              estimatedCost={project.estimatedCost}
                              approvedExpenses={mapProject.approvedExpenses}
                              progressPercent={project.progressPercent}
                              className="max-w-[200px]"
                            />
                          ) : (
                            <ProgressCell project={project} />
                          )}
                        </TableCell>
                        <TableCell className="align-top text-right text-sm font-semibold tabular-nums text-slate-900">
                          {formatCurrency(project.contractValue)}
                        </TableCell>
                        <TableCell
                          className={cn(
                            'align-top text-right text-sm font-semibold tabular-nums',
                            (mapProject?.realNetProfit ?? 0) < 0
                              ? 'text-rose-600'
                              : 'text-emerald-600',
                          )}
                        >
                          {mapProject
                            ? formatCurrency(mapProject.realNetProfit)
                            : '—'}
                        </TableCell>
                        <TableCell className="align-top">
                          <HealthBadge project={mapProject} />
                        </TableCell>
                        <TableCell className="align-top">
                          {mapProject ? (
                            <span
                              className={cn(
                                'inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap',
                                INVOICE_STATUS_BADGES[
                                  mapProject.paymentStatus
                                ],
                              )}
                            >
                              {INVOICE_STATUS_LABELS[mapProject.paymentStatus]}
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400">—</span>
                          )}
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <div className="flex flex-col gap-3 lg:hidden">
            {filtered.map((project) => {
              const mapProject = mapById.get(project.id)
              return (
                <Link
                  key={project.id}
                  to={`/projects/${project.id}`}
                  className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-colors hover:border-sky-300"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="font-mono text-[11px] font-semibold text-sky-700">
                          {project.projectCode}
                        </p>
                        <span
                          className={cn(
                            'rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                            SERVICE_TYPE_BADGES[project.serviceType],
                          )}
                        >
                          {SERVICE_TYPE_LABELS[project.serviceType]}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-sm font-semibold text-slate-900">
                        {project.client.companyName}
                      </p>
                      <p className="truncate text-[11px] text-slate-500">
                        {project.title}
                      </p>
                      {project.unitSummary ? (
                        <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-sky-800">
                          <Wrench className="size-3 shrink-0 text-sky-600" />
                          <span className="truncate">{project.unitSummary}</span>
                        </p>
                      ) : null}
                    </div>
                    <span
                      className={cn(
                        'shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold',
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
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-slate-500">
                        Progres
                      </span>
                      <ProgressCell project={project} />
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2 rounded-lg bg-slate-50 p-2.5">
                    <div>
                      <p className="text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
                        Nilai Kontrak
                      </p>
                      <p className="text-xs font-bold tabular-nums text-slate-900">
                        {formatCurrency(project.contractValue)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
                        Profit Riil
                      </p>
                      <p
                        className={cn(
                          'text-xs font-bold tabular-nums',
                          (mapProject?.realNetProfit ?? 0) < 0
                            ? 'text-rose-600'
                            : 'text-emerald-600',
                        )}
                      >
                        {mapProject
                          ? formatCurrency(mapProject.realNetProfit)
                          : '—'}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <HealthBadge project={mapProject} />
                    <span className="flex items-center gap-1 text-[11px] font-semibold text-sky-700">
                      Detail <ArrowUpRight className="size-3.5" />
                    </span>
                  </div>
                </Link>
              )
            })}
          </div>

          <p className="text-[11px] font-semibold text-slate-500">
            Menampilkan {filtered.length} dari {projects.length} proyek.
          </p>
        </>
      )}

      {isOwner ? (
        <Dialog open={retainerOpen} onOpenChange={setRetainerOpen}>
          <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-base font-semibold text-slate-900">
                <Zap className="size-4 text-sky-700" />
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
