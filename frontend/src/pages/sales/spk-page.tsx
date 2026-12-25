import {
  Briefcase,
  CalendarDays,
  CircleAlert,
  Loader2,
  MapPin,
  RefreshCw,
  RotateCcw,
  Send,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { LocationPickerMap } from '@/components/sales/location-picker-map'
import { RetainerSpkForm } from '@/components/sales/retainer-spk-form'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { useContracts, useProjects } from '@/hooks/use-approval-center'
import { useCreateProject, useResubmitSpk } from '@/hooks/use-sales'
import { getApiErrorMessage } from '@/lib/api'
import { formatCurrency, formatDate } from '@/lib/format'
import {
  CONTRACT_STATUS_BADGES,
  CONTRACT_STATUS_LABELS,
  PROJECT_STATUS_BADGES,
  PROJECT_STATUS_LABELS,
} from '@/lib/status'
import { cn } from '@/lib/utils'
import type { ProjectSummary } from '@/types/projects'
import type { CreateProjectPayload, ResubmitSpkPayload } from '@/types/sales'

const DEFAULT_LATITUDE = '-5.147700'
const DEFAULT_LONGITUDE = '119.432700'
const DEFAULT_PROVINCE = 'Sulawesi Selatan'
const DEFAULT_CITY = 'Kota Makassar'

type SpkSource = 'contract' | 'retainer'

function getProjectRejectionReason(project: ProjectSummary): string | null {
  return (
    (project as ProjectSummary & { rejectionReason?: string | null })
      .rejectionReason ?? null
  )
}

function isRevisableRejectedSpk(project: ProjectSummary): boolean {
  return project.status === 'CANCELLED' && project.fieldLeadId === null
}

function toDateInputValue(isoDate: string | null): string {
  if (!isoDate) {
    return ''
  }
  return isoDate.slice(0, 10)
}

export function SpkPage() {
  const [searchParams] = useSearchParams()
  const contractsQuery = useContracts()
  const projectsQuery = useProjects()
  const createProjectMutation = useCreateProject()
  const resubmitSpkMutation = useResubmitSpk()

  const contracts = contractsQuery.data ?? []
  const projects = projectsQuery.data ?? []

  const [formOpen, setFormOpen] = useState(
    Boolean(searchParams.get('contractId') || searchParams.get('clientId')),
  )
  const [source, setSource] = useState<SpkSource>(
    searchParams.get('clientId') ? 'retainer' : 'contract',
  )
  const [contractId, setContractId] = useState(
    searchParams.get('contractId') ?? '',
  )
  const [initialRetainerClientId, setInitialRetainerClientId] = useState(
    searchParams.get('clientId') ?? '',
  )

  const [title, setTitle] = useState('')
  const [estimatedCost, setEstimatedCost] = useState('')
  const [locationAddress, setLocationAddress] = useState('')
  const [province, setProvince] = useState(DEFAULT_PROVINCE)
  const [city, setCity] = useState(DEFAULT_CITY)
  const [latitude, setLatitude] = useState(DEFAULT_LATITUDE)
  const [longitude, setLongitude] = useState(DEFAULT_LONGITUDE)
  const [startDate, setStartDate] = useState('')
  const [deadline, setDeadline] = useState('')
  const [formError, setFormError] = useState<string | null>(null)

  const [revisingProject, setRevisingProject] = useState<ProjectSummary | null>(
    null,
  )
  const [revTitle, setRevTitle] = useState('')
  const [revContractValue, setRevContractValue] = useState('')
  const [revEstimatedCost, setRevEstimatedCost] = useState('')
  const [revLocationAddress, setRevLocationAddress] = useState('')
  const [revProvince, setRevProvince] = useState(DEFAULT_PROVINCE)
  const [revCity, setRevCity] = useState(DEFAULT_CITY)
  const [revLatitude, setRevLatitude] = useState(DEFAULT_LATITUDE)
  const [revLongitude, setRevLongitude] = useState(DEFAULT_LONGITUDE)
  const [revStartDate, setRevStartDate] = useState('')
  const [revDeadline, setRevDeadline] = useState('')
  const [revError, setRevError] = useState<string | null>(null)

  const signedContracts = useMemo(
    () =>
      contracts.filter(
        (contract) =>
          contract.status === 'SIGNED' &&
          !projects.some((project) => project.contractId === contract.id),
      ),
    [contracts, projects],
  )

  useEffect(() => {
    if (!contractId && signedContracts.length > 0 && source === 'contract') {
      setContractId(signedContracts[0].id)
    }
  }, [contractId, signedContracts, source])

  const contractItems = useMemo(() => {
    const items: Record<string, string> = {}
    for (const contract of signedContracts) {
      items[contract.id] =
        `${contract.contractNumber} — ${contract.client.companyName} (${formatCurrency(contract.totalValue)})`
    }
    return items
  }, [signedContracts])

  const selectedContract = signedContracts.find(
    (contract) => contract.id === contractId,
  )

  const handleSelectContract = (value: string) => {
    setContractId(value)
    setFormError(null)
    const contract = signedContracts.find((item) => item.id === value)
    if (contract) {
      setTitle(contract.quotation.title)
    }
  }

  const resetContractForm = () => {
    setTitle('')
    setEstimatedCost('')
    setLocationAddress('')
    setProvince(DEFAULT_PROVINCE)
    setCity(DEFAULT_CITY)
    setLatitude(DEFAULT_LATITUDE)
    setLongitude(DEFAULT_LONGITUDE)
    setStartDate('')
    setDeadline('')
    setFormError(null)
  }

  const handleSubmitFromContract = () => {
    if (!contractId) {
      setFormError('Pilih kontrak berstatus SIGNED terlebih dahulu.')
      return
    }
    if (!title.trim()) {
      setFormError('Judul proyek wajib diisi.')
      return
    }

    const parsedEstimate =
      estimatedCost.trim() === '' ? undefined : Number(estimatedCost)
    if (
      parsedEstimate !== undefined &&
      (!Number.isFinite(parsedEstimate) || parsedEstimate < 0)
    ) {
      setFormError('Estimasi biaya operasional tidak boleh negatif.')
      return
    }

    if (startDate && deadline && deadline < startDate) {
      setFormError('Target deadline tidak boleh lebih awal dari tanggal mulai.')
      return
    }

    const payload: CreateProjectPayload = {
      contractId,
      title: title.trim(),
      estimatedCost: parsedEstimate,
      locationAddress: locationAddress.trim() || undefined,
      province: province.trim() || undefined,
      city: city.trim() || undefined,
      startDate: startDate || undefined,
      deadline: deadline || undefined,
    }

    const latNumber = Number(latitude)
    const lngNumber = Number(longitude)
    if (Number.isFinite(latNumber) && latitude.trim() !== '') {
      payload.latitude = latNumber
    }
    if (Number.isFinite(lngNumber) && longitude.trim() !== '') {
      payload.longitude = lngNumber
    }

    setFormError(null)
    createProjectMutation.mutate(payload, {
      onSuccess: (project) => {
        toast.success(`SPK ${project.projectCode} diajukan ke Owner`)
        resetContractForm()
        setFormOpen(false)
        setContractId('')
      },
      onError: (error) => setFormError(getApiErrorMessage(error)),
    })
  }

  const openReviseDialog = (project: ProjectSummary) => {
    setRevisingProject(project)
    setRevTitle(project.title)
    setRevContractValue(String(project.contractValue))
    setRevEstimatedCost(
      project.estimatedCost > 0 ? String(project.estimatedCost) : '',
    )
    setRevLocationAddress(project.locationAddress ?? '')
    setRevProvince(project.province ?? DEFAULT_PROVINCE)
    setRevCity(project.city ?? DEFAULT_CITY)
    setRevLatitude(
      project.latitude !== null
        ? project.latitude.toFixed(6)
        : DEFAULT_LATITUDE,
    )
    setRevLongitude(
      project.longitude !== null
        ? project.longitude.toFixed(6)
        : DEFAULT_LONGITUDE,
    )
    setRevStartDate(toDateInputValue(project.startDate))
    setRevDeadline(toDateInputValue(project.deadline))
    setRevError(null)
  }

  const handleSubmitResubmitSpk = () => {
    if (!revisingProject) {
      return
    }
    if (!revTitle.trim()) {
      setRevError('Judul proyek / SPK wajib diisi.')
      return
    }

    const isRetainerProject = revisingProject.contractId === null
    let parsedContractValue: number | undefined
    if (isRetainerProject) {
      const value = Number(revContractValue)
      if (!Number.isFinite(value) || value <= 0) {
        setRevError('Nilai kontrak wajib diisi dan lebih dari 0.')
        return
      }
      parsedContractValue = value
    }

    const parsedEstimate =
      revEstimatedCost.trim() === '' ? undefined : Number(revEstimatedCost)
    if (
      parsedEstimate !== undefined &&
      (!Number.isFinite(parsedEstimate) || parsedEstimate < 0)
    ) {
      setRevError('Estimasi biaya operasional tidak boleh negatif.')
      return
    }

    if (revStartDate && revDeadline && revDeadline < revStartDate) {
      setRevError('Target deadline tidak boleh lebih awal dari tanggal mulai.')
      return
    }

    const payload: ResubmitSpkPayload = {
      title: revTitle.trim(),
      estimatedCost: parsedEstimate,
      locationAddress: revLocationAddress.trim() || undefined,
      province: revProvince.trim() || undefined,
      city: revCity.trim() || undefined,
      startDate: revStartDate || undefined,
      deadline: revDeadline || undefined,
    }

    if (isRetainerProject && parsedContractValue !== undefined) {
      payload.contractValue = parsedContractValue
    }

    const latNumber = Number(revLatitude)
    const lngNumber = Number(revLongitude)
    if (revLatitude.trim() !== '' && Number.isFinite(latNumber)) {
      payload.latitude = latNumber
    }
    if (revLongitude.trim() !== '' && Number.isFinite(lngNumber)) {
      payload.longitude = lngNumber
    }

    setRevError(null)
    resubmitSpkMutation.mutate(
      { id: revisingProject.id, payload },
      {
        onSuccess: (updated) => {
          toast.success(
            `SPK ${updated.projectCode} berhasil direvisi dan diajukan ulang ke Owner`,
          )
          setRevisingProject(null)
        },
        onError: (error) => {
          const message = getApiErrorMessage(
            error,
            'Gagal mengajukan ulang SPK.',
          )
          setRevError(message)
          toast.error(message)
        },
      },
    )
  }

  const sortedProjects = useMemo(
    () =>
      [...projects].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      ),
    [projects],
  )

  const rejectedProjectsCount = useMemo(
    () => sortedProjects.filter(isRevisableRejectedSpk).length,
    [sortedProjects],
  )

  const isLoading = contractsQuery.isLoading || projectsQuery.isLoading

  if (isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 py-24 text-slate-500">
        <Loader2 className="size-5 animate-spin" />
        <span className="text-sm">Memuat data SPK...</span>
      </div>
    )
  }

  if (contractsQuery.isError || projectsQuery.isError) {
    return (
      <Card className="border border-rose-200 bg-white">
        <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
          <p className="text-sm font-semibold text-slate-900">
            Gagal memuat data SPK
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
                contractsQuery.refetch(),
                projectsQuery.refetch(),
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

  const mapLatitude =
    latitude.trim() !== '' && Number.isFinite(Number(latitude))
      ? Number(latitude)
      : Number(DEFAULT_LATITUDE)
  const mapLongitude =
    longitude.trim() !== '' && Number.isFinite(Number(longitude))
      ? Number(longitude)
      : Number(DEFAULT_LONGITUDE)

  const revMapLatitude =
    revLatitude.trim() !== '' && Number.isFinite(Number(revLatitude))
      ? Number(revLatitude)
      : Number(DEFAULT_LATITUDE)
  const revMapLongitude =
    revLongitude.trim() !== '' && Number.isFinite(Number(revLongitude))
      ? Number(revLongitude)
      : Number(DEFAULT_LONGITUDE)

  const revisingRejectionReason = revisingProject
    ? getProjectRejectionReason(revisingProject)
    : null

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Ajukan SPK &amp; Daftar SPK Saya
          </h1>
          <p className="text-sm text-slate-500">
            Ajukan SPK dari kontrak SIGNED atau klien retainer, lalu pantau
            approval Owner dan revisi SPK yang ditolak.
          </p>
        </div>
        <Button
          type="button"
          className="w-fit gap-2 bg-indigo-600 hover:bg-indigo-700"
          onClick={() => {
            setFormError(null)
            setFormOpen(true)
          }}
        >
          <Briefcase className="size-4" />
          Buat Pengajuan SPK
        </Button>
      </header>

      {rejectedProjectsCount > 0 ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
          <CircleAlert className="mt-0.5 size-4 shrink-0 text-rose-600" />
          <div className="flex flex-col gap-0.5">
            <span className="font-semibold">
              {rejectedProjectsCount} SPK ditolak oleh Owner dan perlu direvisi
            </span>
            <span className="text-rose-700">
              Periksa alasan penolakan pada baris SPK di bawah, lalu klik{' '}
              <strong>Revisi &amp; Ajukan Ulang</strong> untuk mengirim kembali
              ke antrean approval Owner.
            </span>
          </div>
        </div>
      ) : null}

      <Card className="min-w-0 border border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base font-semibold text-slate-900">
            Daftar SPK Saya ({projects.length})
          </CardTitle>
          <CardDescription className="text-xs">
            Pantau progres approval dan status lapangan setiap SPK.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {sortedProjects.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-14 text-center">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <Briefcase className="size-5" />
              </span>
              <p className="text-sm font-semibold text-slate-900">
                Belum ada SPK
              </p>
              <p className="max-w-xs text-xs text-slate-500">
                Ajukan SPK melalui tombol Buat Pengajuan SPK.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Kode SPK</TableHead>
                    <TableHead>Klien</TableHead>
                    <TableHead>Progres</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Nilai</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedProjects.map((project) => {
                    const revisable = isRevisableRejectedSpk(project)
                    const rejectionReason = getProjectRejectionReason(project)
                    return (
                      <TableRow
                        key={project.id}
                        className={revisable ? 'bg-rose-50/40' : undefined}
                      >
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="font-mono text-xs font-semibold text-indigo-600">
                              {project.projectCode}
                            </span>
                            <span className="text-[11px] text-slate-500">
                              {formatDate(project.createdAt)}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex max-w-[240px] flex-col gap-0.5">
                            <span className="truncate text-xs font-semibold text-slate-900">
                              {project.client.companyName}
                            </span>
                            <span className="truncate text-[11px] text-slate-500">
                              {project.title}
                            </span>
                            {revisable ? (
                              <div className="mt-1 flex items-start gap-1 rounded-md border border-rose-200 bg-rose-50 px-2 py-1 text-[11px] text-rose-700">
                                <CircleAlert className="mt-0.5 size-3 shrink-0" />
                                <span className="line-clamp-2">
                                  {rejectionReason
                                    ? `Ditolak: "${rejectionReason}"`
                                    : 'Ditolak Owner — perlu revisi sebelum diajukan ulang.'}
                                </span>
                              </div>
                            ) : null}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div className="h-2 w-14 overflow-hidden rounded-full bg-slate-100">
                              <div
                                className="h-full rounded-full bg-indigo-600"
                                style={{
                                  width: `${Math.min(project.progressPercent, 100)}%`,
                                }}
                              />
                            </div>
                            <span className="text-[11px] font-semibold tabular-nums text-slate-600">
                              {project.progressPercent}%
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          {revisable ? (
                            <span className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap text-rose-700">
                              Ditolak Owner
                            </span>
                          ) : (
                            <span
                              className={cn(
                                'rounded-full border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap',
                                PROJECT_STATUS_BADGES[project.status],
                              )}
                            >
                              {PROJECT_STATUS_LABELS[project.status]}
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="text-right text-xs font-semibold whitespace-nowrap tabular-nums text-slate-900">
                          {formatCurrency(project.contractValue)}
                        </TableCell>
                        <TableCell className="text-right">
                          {revisable ? (
                            <Button
                              type="button"
                              size="xs"
                              className="gap-1.5 bg-rose-600 text-white hover:bg-rose-700"
                              onClick={() => openReviseDialog(project)}
                            >
                              <RotateCcw className="size-3" />
                              Revisi &amp; Ajukan Ulang
                            </Button>
                          ) : (
                            <span className="text-[11px] text-slate-400">
                              —
                            </span>
                          )}
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open)
          if (!open) {
            setFormError(null)
          }
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <Briefcase className="size-4 text-indigo-600" />
              Formulir Pengajuan SPK ke Owner
            </DialogTitle>
            <DialogDescription className="text-xs">
              Status awal SPK adalah PENDING_APPROVAL hingga Owner memilih PIC
              lapangan.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-4">
            <Tabs
              value={source}
              onValueChange={(value) => {
                setSource(value as SpkSource)
                setFormError(null)
              }}
            >
              <TabsList>
                <TabsTrigger value="contract">Dari Kontrak SIGNED</TabsTrigger>
                <TabsTrigger value="retainer">Klien RETAINER</TabsTrigger>
              </TabsList>
            </Tabs>

            {source === 'retainer' ? (
              <RetainerSpkForm
                mode="sales"
                initialClientId={initialRetainerClientId || undefined}
                onSuccess={() => {
                  setFormOpen(false)
                  setInitialRetainerClientId('')
                }}
                onCancel={() => setFormOpen(false)}
              />
            ) : (
              <>
                <div className="flex flex-col gap-2">
                  <Label className="text-xs font-semibold">
                    Pilih Kontrak (Status SIGNED){' '}
                    <span className="text-rose-600">*</span>
                  </Label>
                  <Select
                    items={contractItems}
                    value={contractId || null}
                    onValueChange={(value) =>
                      handleSelectContract(
                        typeof value === 'string' ? value : '',
                      )
                    }
                  >
                    <SelectTrigger className="w-full bg-white">
                      <SelectValue placeholder="Pilih kontrak berstatus SIGNED" />
                    </SelectTrigger>
                    <SelectContent>
                      {signedContracts.map((contract) => (
                        <SelectItem key={contract.id} value={contract.id}>
                          {contract.contractNumber} —{' '}
                          {contract.client.companyName} (
                          {formatCurrency(contract.totalValue)})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {signedContracts.length === 0 ? (
                    <p className="text-[11px] font-semibold text-amber-600">
                      Belum ada kontrak SIGNED yang siap diajukan. Unggah
                      dokumen bertanda tangan di halaman Kontrak terlebih
                      dahulu.
                    </p>
                  ) : null}

                  {selectedContract ? (
                    <div className="grid grid-cols-2 gap-2 rounded-lg border border-indigo-200 bg-indigo-50 p-3 text-xs">
                      <div>
                        <span className="block text-[10px] font-semibold text-indigo-500 uppercase">
                          Klien
                        </span>
                        <span className="font-semibold text-slate-900">
                          {selectedContract.client.companyName}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] font-semibold text-indigo-500 uppercase">
                          Nilai Kontrak
                        </span>
                        <span className="font-semibold tabular-nums text-slate-900">
                          {formatCurrency(selectedContract.totalValue)}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] font-semibold text-indigo-500 uppercase">
                          Status Kontrak
                        </span>
                        <span
                          className={cn(
                            'inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                            CONTRACT_STATUS_BADGES[selectedContract.status],
                          )}
                        >
                          {CONTRACT_STATUS_LABELS[selectedContract.status]}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] font-semibold text-indigo-500 uppercase">
                          Ref Quotation
                        </span>
                        <span className="font-mono font-semibold text-indigo-700">
                          {selectedContract.quotation.quotationCode}
                        </span>
                      </div>
                    </div>
                  ) : null}
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="spk-title" className="text-xs font-semibold">
                    Judul Proyek / SPK <span className="text-rose-600">*</span>
                  </Label>
                  <Input
                    id="spk-title"
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    placeholder="Contoh: Instalasi Panel Sinkronisasi Genset"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <Label
                      htmlFor="spk-estimate"
                      className="text-xs font-semibold"
                    >
                      Estimasi Biaya Operasional (Rp)
                    </Label>
                    <Input
                      id="spk-estimate"
                      type="number"
                      min={0}
                      step={1000}
                      value={estimatedCost}
                      onChange={(event) => setEstimatedCost(event.target.value)}
                      placeholder="85000000"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label
                      htmlFor="spk-deadline"
                      className="text-xs font-semibold"
                    >
                      Target Deadline
                    </Label>
                    <Input
                      id="spk-deadline"
                      type="date"
                      value={deadline}
                      onChange={(event) => setDeadline(event.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <Label
                      htmlFor="spk-start"
                      className="text-xs font-semibold"
                    >
                      Tanggal Mulai
                    </Label>
                    <Input
                      id="spk-start"
                      type="date"
                      value={startDate}
                      onChange={(event) => setStartDate(event.target.value)}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label
                      htmlFor="spk-address"
                      className="text-xs font-semibold"
                    >
                      Alamat Lokasi Pekerjaan
                    </Label>
                    <Textarea
                      id="spk-address"
                      rows={2}
                      value={locationAddress}
                      onChange={(event) =>
                        setLocationAddress(event.target.value)
                      }
                      placeholder="Nama gedung, jalan, kelurahan..."
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <Label
                      htmlFor="spk-province"
                      className="text-xs font-semibold"
                    >
                      Provinsi
                    </Label>
                    <Input
                      id="spk-province"
                      value={province}
                      onChange={(event) => setProvince(event.target.value)}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="spk-city" className="text-xs font-semibold">
                      Kota / Kabupaten
                    </Label>
                    <Input
                      id="spk-city"
                      value={city}
                      onChange={(event) => setCity(event.target.value)}
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <Label className="flex items-center gap-1.5 text-xs font-semibold">
                    <MapPin className="size-3.5 text-indigo-600" />
                    Pin Koordinat Lokasi
                  </Label>
                  <LocationPickerMap
                    latitude={mapLatitude}
                    longitude={mapLongitude}
                    onPick={(lat, lng) => {
                      setLatitude(lat.toFixed(6))
                      setLongitude(lng.toFixed(6))
                    }}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      aria-label="Latitude"
                      value={latitude}
                      onChange={(event) => setLatitude(event.target.value)}
                      placeholder={DEFAULT_LATITUDE}
                    />
                    <Input
                      aria-label="Longitude"
                      value={longitude}
                      onChange={(event) => setLongitude(event.target.value)}
                      placeholder={DEFAULT_LONGITUDE}
                    />
                  </div>
                  <p className="flex items-center gap-1 text-[11px] text-slate-500">
                    <CalendarDays className="size-3" />
                    Klik pada peta untuk memindahkan pin titik proyek.
                  </p>
                </div>

                {formError ? (
                  <p className="text-[11px] font-semibold text-rose-600">
                    {formError}
                  </p>
                ) : null}

                <Button
                  type="button"
                  className="w-full gap-2 bg-indigo-600 hover:bg-indigo-700"
                  disabled={createProjectMutation.isPending}
                  onClick={handleSubmitFromContract}
                >
                  <Send className="size-4" />
                  {createProjectMutation.isPending
                    ? 'Mengajukan...'
                    : 'Ajukan SPK ke Owner'}
                </Button>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(revisingProject)}
        onOpenChange={(open) => {
          if (!open) {
            setRevisingProject(null)
            setRevError(null)
          }
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <RotateCcw className="size-4 text-indigo-600" />
              Revisi &amp; Ajukan Ulang SPK
            </DialogTitle>
            <DialogDescription className="text-xs">
              {revisingProject
                ? `${revisingProject.projectCode} • ${revisingProject.client.companyName}. Setelah disimpan, status SPK kembali ke PENDING_APPROVAL.`
                : ''}
            </DialogDescription>
          </DialogHeader>

          {revisingProject ? (
            <div className="flex flex-col gap-4">
              {revisingRejectionReason ? (
                <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-700">
                  <CircleAlert className="mt-0.5 size-4 shrink-0 text-rose-600" />
                  <div className="flex flex-col gap-0.5">
                    <span className="font-semibold text-rose-800">
                      Alasan Penolakan Owner:
                    </span>
                    <span>&ldquo;{revisingRejectionReason}&rdquo;</span>
                  </div>
                </div>
              ) : null}

              <div className="flex flex-col gap-1.5">
                <Label
                  htmlFor="rev-spk-title"
                  className="text-xs font-semibold"
                >
                  Judul Proyek / SPK <span className="text-rose-600">*</span>
                </Label>
                <Input
                  id="rev-spk-title"
                  value={revTitle}
                  onChange={(event) => setRevTitle(event.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {revisingProject.contractId === null ? (
                  <div className="flex flex-col gap-1.5">
                    <Label
                      htmlFor="rev-spk-value"
                      className="text-xs font-semibold"
                    >
                      Nilai Kontrak Retainer (Rp){' '}
                      <span className="text-rose-600">*</span>
                    </Label>
                    <Input
                      id="rev-spk-value"
                      type="number"
                      min={1}
                      step={1000}
                      value={revContractValue}
                      onChange={(event) =>
                        setRevContractValue(event.target.value)
                      }
                    />
                  </div>
                ) : (
                  <div className="flex flex-col gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                    <span className="text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
                      Nilai Kontrak (Terkunci dari Kontrak)
                    </span>
                    <span className="text-sm font-bold tabular-nums text-slate-900">
                      {formatCurrency(revisingProject.contractValue)}
                    </span>
                  </div>
                )}

                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="rev-spk-estimate"
                    className="text-xs font-semibold"
                  >
                    Estimasi Biaya Operasional (Rp)
                  </Label>
                  <Input
                    id="rev-spk-estimate"
                    type="number"
                    min={0}
                    step={1000}
                    value={revEstimatedCost}
                    onChange={(event) =>
                      setRevEstimatedCost(event.target.value)
                    }
                    placeholder="85000000"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="rev-spk-start"
                    className="text-xs font-semibold"
                  >
                    Tanggal Mulai
                  </Label>
                  <Input
                    id="rev-spk-start"
                    type="date"
                    value={revStartDate}
                    onChange={(event) => setRevStartDate(event.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="rev-spk-deadline"
                    className="text-xs font-semibold"
                  >
                    Target Deadline
                  </Label>
                  <Input
                    id="rev-spk-deadline"
                    type="date"
                    value={revDeadline}
                    onChange={(event) => setRevDeadline(event.target.value)}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label
                  htmlFor="rev-spk-address"
                  className="text-xs font-semibold"
                >
                  Alamat Lokasi Pekerjaan
                </Label>
                <Textarea
                  id="rev-spk-address"
                  rows={2}
                  value={revLocationAddress}
                  onChange={(event) =>
                    setRevLocationAddress(event.target.value)
                  }
                  placeholder="Nama gedung, jalan, kelurahan..."
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="rev-spk-province"
                    className="text-xs font-semibold"
                  >
                    Provinsi
                  </Label>
                  <Input
                    id="rev-spk-province"
                    value={revProvince}
                    onChange={(event) => setRevProvince(event.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="rev-spk-city"
                    className="text-xs font-semibold"
                  >
                    Kota / Kabupaten
                  </Label>
                  <Input
                    id="rev-spk-city"
                    value={revCity}
                    onChange={(event) => setRevCity(event.target.value)}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <Label className="flex items-center gap-1.5 text-xs font-semibold">
                  <MapPin className="size-3.5 text-indigo-600" />
                  Pin Koordinat Lokasi
                </Label>
                <LocationPickerMap
                  latitude={revMapLatitude}
                  longitude={revMapLongitude}
                  onPick={(lat, lng) => {
                    setRevLatitude(lat.toFixed(6))
                    setRevLongitude(lng.toFixed(6))
                  }}
                />
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    aria-label="Latitude Revisi"
                    value={revLatitude}
                    onChange={(event) => setRevLatitude(event.target.value)}
                    placeholder={DEFAULT_LATITUDE}
                  />
                  <Input
                    aria-label="Longitude Revisi"
                    value={revLongitude}
                    onChange={(event) => setRevLongitude(event.target.value)}
                    placeholder={DEFAULT_LONGITUDE}
                  />
                </div>
              </div>

              {revError ? (
                <p className="text-[11px] font-semibold text-rose-600">
                  {revError}
                </p>
              ) : null}

              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={resubmitSpkMutation.isPending}
                  onClick={() => setRevisingProject(null)}
                >
                  Batal
                </Button>
                <Button
                  type="button"
                  className="gap-1.5 bg-indigo-600 hover:bg-indigo-700"
                  disabled={resubmitSpkMutation.isPending}
                  onClick={handleSubmitResubmitSpk}
                >
                  {resubmitSpkMutation.isPending ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Send className="size-4" />
                  )}
                  {resubmitSpkMutation.isPending
                    ? 'Mengajukan Ulang...'
                    : 'Simpan & Ajukan Ulang SPK'}
                </Button>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  )
}
