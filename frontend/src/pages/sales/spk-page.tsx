import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  CalendarDays,
  Check,
  CircleAlert,
  ClipboardCheck,
  Loader2,
  MapPin,
  RefreshCw,
  RotateCcw,
  Send,
  Wrench,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ChecklistEditor } from '@/components/forms/checklist-editor'
import { CurrencyInput } from '@/components/forms/currency-input'
import { DatePresetInput } from '@/components/forms/date-preset-input'
import { FieldError } from '@/components/forms/field-error'
import {
  WizardStepHeader,
  type WizardStep,
} from '@/components/forms/wizard-step-header'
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
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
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
import { getChecklistPreset } from '@/lib/mep-presets'
import {
  CONTRACT_STATUS_BADGES,
  CONTRACT_STATUS_LABELS,
  PROJECT_STATUS_BADGES,
  PROJECT_STATUS_LABELS,
  SERVICE_TYPE_BADGES,
  SERVICE_TYPE_LABELS,
} from '@/lib/status'
import { cn } from '@/lib/utils'
import type { ServiceType } from '@/types/contracts'
import type { ProjectSummary } from '@/types/projects'
import type {
  CreateProjectPayload,
  ProjectChecklistItemInput,
  ResubmitSpkPayload,
} from '@/types/sales'

const DEFAULT_LATITUDE = '-5.147700'
const DEFAULT_LONGITUDE = '119.432700'
const DEFAULT_PROVINCE = 'Sulawesi Selatan'
const DEFAULT_CITY = 'Kota Makassar'

const SPK_WIZARD_STEPS: WizardStep[] = [
  { title: 'Kontrak & Biaya', subtitle: 'Nilai, margin & jadwal' },
  { title: 'Lokasi Gedung', subtitle: 'Alamat & pin peta' },
  { title: 'Unit & Checklist', subtitle: 'Objek kerja & inspeksi' },
]

const DEADLINE_PRESETS = [
  { label: '+7 hr', daysFromToday: 7 },
  { label: '+14 hr', daysFromToday: 14 },
  { label: '+30 hr', daysFromToday: 30 },
  { label: '+60 hr', daysFromToday: 60 },
]

type SpkSource = 'contract' | 'retainer'

interface ContractFormErrors {
  contractId?: string
  title?: string
  estimatedCost?: string
  deadline?: string
  submit?: string
}

interface ReviseFormErrors {
  title?: string
  contractValue?: string
  estimatedCost?: string
  deadline?: string
  submit?: string
}

function getProjectRejectionReason(project: ProjectSummary): string | null {
  return project.rejectionReason ?? null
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

function MarginBanner({
  contractValue,
  estimatedCost,
}: {
  contractValue: number | null
  estimatedCost: number | null
}) {
  if (contractValue === null || contractValue <= 0) {
    return null
  }
  const cost = estimatedCost ?? 0
  const marginAmount = contractValue - cost
  const marginPercent = Math.round((marginAmount / contractValue) * 100)
  return (
    <div
      className={cn(
        'flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-xs',
        marginAmount < 0
          ? 'border-rose-200/90 bg-rose-50/90 text-rose-900'
          : marginPercent < 20
            ? 'border-amber-200/90 bg-amber-50/90 text-amber-900'
            : 'border-emerald-200/90 bg-emerald-50/90 text-emerald-900',
      )}
    >
      <span className="font-bold">Live Preview Estimasi Margin</span>
      <span className="font-mono text-sm font-extrabold tabular-nums">
        {formatCurrency(marginAmount)} ({marginPercent}%)
      </span>
    </div>
  )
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

  // Contract SPK 3-step wizard state
  const [contractStep, setContractStep] = useState(0)
  const [serviceType, setServiceType] = useState<ServiceType>('INSTALLATION')
  const [title, setTitle] = useState('')
  const [estimatedCost, setEstimatedCost] = useState<number | null>(null)
  const [locationAddress, setLocationAddress] = useState('')
  const [province, setProvince] = useState(DEFAULT_PROVINCE)
  const [city, setCity] = useState(DEFAULT_CITY)
  const [latitude, setLatitude] = useState(DEFAULT_LATITUDE)
  const [longitude, setLongitude] = useState(DEFAULT_LONGITUDE)
  const [startDate, setStartDate] = useState('')
  const [deadline, setDeadline] = useState('')
  const [unitSummary, setUnitSummary] = useState('')
  const [checklistItems, setChecklistItems] = useState<
    ProjectChecklistItemInput[]
  >(() => getChecklistPreset('INSTALLATION'))
  const [checklistTouched, setChecklistTouched] = useState(false)
  const [contractErrors, setContractErrors] = useState<ContractFormErrors>({})

  // Revise rejected SPK 3-step wizard state
  const [revisingProject, setRevisingProject] = useState<ProjectSummary | null>(
    null,
  )
  const [revStep, setRevStep] = useState(0)
  const [revServiceType, setRevServiceType] =
    useState<ServiceType>('INSTALLATION')
  const [revTitle, setRevTitle] = useState('')
  const [revContractValue, setRevContractValue] = useState<number | null>(null)
  const [revEstimatedCost, setRevEstimatedCost] = useState<number | null>(null)
  const [revLocationAddress, setRevLocationAddress] = useState('')
  const [revProvince, setRevProvince] = useState(DEFAULT_PROVINCE)
  const [revCity, setRevCity] = useState(DEFAULT_CITY)
  const [revLatitude, setRevLatitude] = useState(DEFAULT_LATITUDE)
  const [revLongitude, setRevLongitude] = useState(DEFAULT_LONGITUDE)
  const [revStartDate, setRevStartDate] = useState('')
  const [revDeadline, setRevDeadline] = useState('')
  const [revUnitSummary, setRevUnitSummary] = useState('')
  const [revChecklistItems, setRevChecklistItems] = useState<
    ProjectChecklistItemInput[]
  >([])
  const [revChecklistTouched, setRevChecklistTouched] = useState(false)
  const [revErrors, setRevErrors] = useState<ReviseFormErrors>({})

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
      const first = signedContracts[0]
      setContractId(first.id)
      setTitle(first.quotation.title)
      const nextServiceType = first.quotation.serviceType ?? 'INSTALLATION'
      setServiceType(nextServiceType)
      if (!checklistTouched) {
        setChecklistItems(getChecklistPreset(nextServiceType))
      }
    }
  }, [checklistTouched, contractId, signedContracts, source])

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
    setContractErrors((prev) => ({ ...prev, contractId: undefined }))
    const contract = signedContracts.find((item) => item.id === value)
    if (contract) {
      setTitle(contract.quotation.title)
      const nextServiceType = contract.quotation.serviceType ?? 'INSTALLATION'
      setServiceType(nextServiceType)
      if (!checklistTouched) {
        setChecklistItems(getChecklistPreset(nextServiceType))
      }
      if (contract.client.address && !locationAddress.trim()) {
        setLocationAddress(contract.client.address)
      }
    }
  }

  const handleContractServiceTypeChange = (nextType: ServiceType) => {
    setServiceType(nextType)
    if (!checklistTouched) {
      setChecklistItems(getChecklistPreset(nextType))
    }
  }

  const resetContractForm = () => {
    setContractStep(0)
    setServiceType('INSTALLATION')
    setTitle('')
    setEstimatedCost(null)
    setLocationAddress('')
    setProvince(DEFAULT_PROVINCE)
    setCity(DEFAULT_CITY)
    setLatitude(DEFAULT_LATITUDE)
    setLongitude(DEFAULT_LONGITUDE)
    setStartDate('')
    setDeadline('')
    setUnitSummary('')
    setChecklistItems(getChecklistPreset('INSTALLATION'))
    setChecklistTouched(false)
    setContractErrors({})
  }

  const validateContractStepOne = (): ContractFormErrors => {
    const next: ContractFormErrors = {}
    if (!contractId) {
      next.contractId = 'Pilih kontrak berstatus SIGNED terlebih dahulu.'
    }
    if (!title.trim()) {
      next.title = 'Judul proyek / SPK wajib diisi.'
    }
    if (
      estimatedCost !== null &&
      (!Number.isFinite(estimatedCost) || estimatedCost < 0)
    ) {
      next.estimatedCost = 'Estimasi biaya operasional tidak boleh negatif.'
    }
    if (startDate && deadline && deadline < startDate) {
      next.deadline =
        'Target deadline tidak boleh lebih awal dari tanggal mulai.'
    }
    return next
  }

  const handleContractNextStep = () => {
    if (contractStep === 0) {
      const nextErrors = validateContractStepOne()
      if (Object.keys(nextErrors).length > 0) {
        setContractErrors(nextErrors)
        return
      }
      setContractErrors({})
      setContractStep(1)
      return
    }
    if (contractStep === 1) {
      setContractStep(2)
    }
  }

  const handleSubmitFromContract = () => {
    const stepOneErrors = validateContractStepOne()
    if (Object.keys(stepOneErrors).length > 0) {
      setContractErrors(stepOneErrors)
      setContractStep(0)
      return
    }

    const sanitizedChecklist = checklistItems
      .map((item) => ({
        unitTag: item.unitTag?.trim() || undefined,
        label: item.label.trim(),
      }))
      .filter((item) => item.label.length > 0)

    const payload: CreateProjectPayload = {
      contractId,
      serviceType,
      title: title.trim(),
      unitSummary: unitSummary.trim() || undefined,
      checklistItems:
        sanitizedChecklist.length > 0 ? sanitizedChecklist : undefined,
      estimatedCost: estimatedCost ?? undefined,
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

    setContractErrors({})
    createProjectMutation.mutate(payload, {
      onSuccess: (project) => {
        toast.success(`SPK ${project.projectCode} diajukan ke Owner`)
        resetContractForm()
        setFormOpen(false)
        setContractId('')
      },
      onError: (error) =>
        setContractErrors({ submit: getApiErrorMessage(error) }),
    })
  }

  const openReviseDrawer = (project: ProjectSummary) => {
    setRevisingProject(project)
    setRevStep(0)
    setRevServiceType(project.serviceType ?? 'INSTALLATION')
    setRevTitle(project.title)
    setRevContractValue(project.contractValue)
    setRevEstimatedCost(
      project.estimatedCost > 0 ? project.estimatedCost : null,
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
    setRevUnitSummary(project.unitSummary ?? '')
    const existingChecklist = project.checklistItems?.map((item) => ({
      unitTag: item.unitTag ?? '',
      label: item.label,
    }))
    setRevChecklistItems(
      existingChecklist && existingChecklist.length > 0
        ? existingChecklist
        : getChecklistPreset(project.serviceType ?? 'INSTALLATION'),
    )
    setRevChecklistTouched(Boolean(existingChecklist && existingChecklist.length > 0))
    setRevErrors({})
  }

  const validateReviseStepOne = (): ReviseFormErrors => {
    const next: ReviseFormErrors = {}
    if (!revTitle.trim()) {
      next.title = 'Judul proyek / SPK wajib diisi.'
    }
    if (revisingProject?.contractId === null) {
      if (
        revContractValue === null ||
        !Number.isFinite(revContractValue) ||
        revContractValue <= 0
      ) {
        next.contractValue = 'Nilai kontrak wajib diisi dan lebih dari Rp 0.'
      }
    }
    if (
      revEstimatedCost !== null &&
      (!Number.isFinite(revEstimatedCost) || revEstimatedCost < 0)
    ) {
      next.estimatedCost = 'Estimasi biaya operasional tidak boleh negatif.'
    }
    if (revStartDate && revDeadline && revDeadline < revStartDate) {
      next.deadline =
        'Target deadline tidak boleh lebih awal dari tanggal mulai.'
    }
    return next
  }

  const handleReviseNextStep = () => {
    if (revStep === 0) {
      const nextErrors = validateReviseStepOne()
      if (Object.keys(nextErrors).length > 0) {
        setRevErrors(nextErrors)
        return
      }
      setRevErrors({})
      setRevStep(1)
      return
    }
    if (revStep === 1) {
      setRevStep(2)
    }
  }

  const handleSubmitResubmitSpk = () => {
    if (!revisingProject) {
      return
    }
    const stepOneErrors = validateReviseStepOne()
    if (Object.keys(stepOneErrors).length > 0) {
      setRevErrors(stepOneErrors)
      setRevStep(0)
      return
    }

    const isRetainerProject = revisingProject.contractId === null
    const sanitizedChecklist = revChecklistItems
      .map((item) => ({
        unitTag: item.unitTag?.trim() || undefined,
        label: item.label.trim(),
      }))
      .filter((item) => item.label.length > 0)

    const payload: ResubmitSpkPayload = {
      serviceType: revServiceType,
      title: revTitle.trim(),
      unitSummary: revUnitSummary.trim() || undefined,
      checklistItems:
        sanitizedChecklist.length > 0 ? sanitizedChecklist : undefined,
      estimatedCost: revEstimatedCost ?? undefined,
      locationAddress: revLocationAddress.trim() || undefined,
      province: revProvince.trim() || undefined,
      city: revCity.trim() || undefined,
      startDate: revStartDate || undefined,
      deadline: revDeadline || undefined,
    }

    if (isRetainerProject && revContractValue !== null) {
      payload.contractValue = revContractValue
    }

    const latNumber = Number(revLatitude)
    const lngNumber = Number(revLongitude)
    if (revLatitude.trim() !== '' && Number.isFinite(latNumber)) {
      payload.latitude = latNumber
    }
    if (revLongitude.trim() !== '' && Number.isFinite(lngNumber)) {
      payload.longitude = lngNumber
    }

    setRevErrors({})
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
          setRevErrors({ submit: message })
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
      <div className="bento-glass flex items-center justify-center gap-2.5 rounded-3xl py-24 text-ink-secondary">
        <Loader2 className="size-5 animate-spin text-brand-cyan" />
        <span className="text-sm font-semibold">Memuat data SPK...</span>
      </div>
    )
  }

  if (contractsQuery.isError || projectsQuery.isError) {
    return (
      <Card className="border-rose-200/90">
        <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
          <p className="text-sm font-bold text-ink-primary">
            Gagal memuat data SPK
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
          <h1 className="text-2xl font-extrabold tracking-tight text-ink-primary">
            SPK Saya &amp; Wizard Pengajuan
          </h1>
          <p className="text-sm text-ink-secondary">
            Ajukan SPK dari kontrak SIGNED atau klien retainer, lalu pantau
            approval Owner dan revisi SPK yang ditolak.
          </p>
        </div>
        <Button
          type="button"
          className="w-fit gap-2"
          onClick={() => {
            setContractErrors({})
            setContractStep(0)
            setFormOpen(true)
          }}
        >
          <Briefcase className="size-4" />
          Ajukan SPK Baru
        </Button>
      </header>

      {rejectedProjectsCount > 0 ? (
        <div className="bento-glass flex items-start gap-3 rounded-2xl border-rose-200/90 bg-rose-50/85 px-4 py-3.5 text-xs text-rose-900">
          <CircleAlert className="mt-0.5 size-4 shrink-0 text-sem-danger" />
          <div className="flex flex-col gap-0.5">
            <span className="font-bold">
              {rejectedProjectsCount} SPK ditolak oleh Owner dan perlu direvisi
            </span>
            <span className="text-rose-800">
              Periksa alasan penolakan pada baris SPK di bawah, lalu klik{' '}
              <strong>Revisi &amp; Ajukan Ulang</strong> untuk mengirim kembali
              ke antrean approval Owner.
            </span>
          </div>
        </div>
      ) : null}

      <Card className="min-w-0 py-0">
        <CardHeader className="border-b border-slate-200/70 p-5">
          <CardTitle>Daftar SPK Saya ({projects.length})</CardTitle>
          <CardDescription>
            Pantau progres approval dan status lapangan setiap SPK.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {sortedProjects.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-16 text-center">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-sky-50 text-brand-cyan">
                <Briefcase className="size-5" />
              </span>
              <p className="text-sm font-bold text-ink-primary">Belum ada SPK</p>
              <p className="max-w-xs text-xs text-ink-secondary">
                Ajukan SPK melalui tombol Ajukan SPK Baru.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Kode SPK</TableHead>
                    <TableHead>Klien &amp; Layanan</TableHead>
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
                        className={revisable ? 'bg-rose-50/45' : undefined}
                      >
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="font-mono text-xs font-bold text-brand-cyan">
                              {project.projectCode}
                            </span>
                            <span className="font-mono text-[11px] text-ink-muted">
                              {formatDate(project.createdAt)}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="whitespace-normal">
                          <div className="flex max-w-[280px] flex-col gap-0.5">
                            <span className="truncate text-xs font-bold text-ink-primary">
                              {project.client.companyName}
                            </span>
                            <span className="truncate text-[11px] text-ink-secondary">
                              {project.title}
                            </span>
                            <span
                              className={cn(
                                'mt-0.5 w-fit rounded-full border px-2 py-0.5 text-[10px] font-bold',
                                SERVICE_TYPE_BADGES[project.serviceType],
                              )}
                            >
                              {SERVICE_TYPE_LABELS[project.serviceType]}
                            </span>
                            {revisable ? (
                              <div className="mt-1 flex items-start gap-1 rounded-xl border border-rose-200 bg-rose-50/90 px-2.5 py-1 text-[11px] text-rose-800">
                                <CircleAlert className="mt-0.5 size-3 shrink-0 text-sem-danger" />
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
                            <div className="h-2 w-16 overflow-hidden rounded-full bg-slate-200/75">
                              <div
                                className="brand-grad h-full rounded-full"
                                style={{
                                  width: `${Math.min(project.progressPercent, 100)}%`,
                                }}
                              />
                            </div>
                            <span className="font-mono text-[11px] font-bold text-ink-secondary tabular-nums">
                              {project.progressPercent}%
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          {revisable ? (
                            <span className="rounded-full border border-rose-200 bg-rose-100 px-2.5 py-0.5 text-[10px] font-bold whitespace-nowrap text-rose-800">
                              Ditolak Owner
                            </span>
                          ) : (
                            <span
                              className={cn(
                                'rounded-full border px-2.5 py-0.5 text-[10px] font-bold whitespace-nowrap',
                                PROJECT_STATUS_BADGES[project.status],
                              )}
                            >
                              {PROJECT_STATUS_LABELS[project.status]}
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs font-bold whitespace-nowrap text-ink-primary tabular-nums">
                          {formatCurrency(project.contractValue)}
                        </TableCell>
                        <TableCell className="text-right">
                          {revisable ? (
                            <Button
                              type="button"
                              size="xs"
                              variant="destructive"
                              className="gap-1.5 bg-sem-danger text-white hover:bg-rose-700"
                              onClick={() => openReviseDrawer(project)}
                            >
                              <RotateCcw className="size-3" />
                              Revisi &amp; Ajukan Ulang
                            </Button>
                          ) : (
                            <span className="text-[11px] text-ink-muted">—</span>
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

      {/* Slide-over Drawer 1: Pengajuan SPK Baru (3-Step Wizard) */}
      <Sheet
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open)
          if (!open) {
            setContractErrors({})
            setContractStep(0)
          }
        }}
      >
        <SheetContent
          side="right"
          className="flex w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl data-[side=right]:w-full data-[side=right]:sm:max-w-2xl"
        >
          <SheetHeader className="border-b border-slate-200/80 bg-white/75 px-5 py-4 backdrop-blur-md">
            <SheetTitle className="flex items-center gap-2 text-base font-extrabold text-ink-primary">
              <span className="flex size-8 items-center justify-center rounded-xl brand-grad text-white shadow-cta">
                <Briefcase className="size-4" />
              </span>
              Formulir Pengajuan SPK ke Owner
            </SheetTitle>
            <SheetDescription className="text-xs text-ink-secondary">
              Status awal SPK adalah PENDING_APPROVAL hingga Owner memilih PIC
              lapangan.
            </SheetDescription>
          </SheetHeader>

          <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-5 py-4">
            <Tabs
              value={source}
              onValueChange={(value) => {
                setSource(value as SpkSource)
                setContractErrors({})
                setContractStep(0)
              }}
            >
              <TabsList className="w-full sm:w-fit">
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
              <div className="flex flex-col gap-4">
                <WizardStepHeader
                  steps={SPK_WIZARD_STEPS}
                  currentStep={contractStep}
                  onStepSelect={(index) => {
                    if (index <= contractStep) {
                      setContractStep(index)
                    }
                  }}
                />

                {contractStep === 0 ? (
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-col gap-2">
                      <Label className="text-xs font-bold text-ink-secondary">
                        Pilih Kontrak (Status SIGNED){' '}
                        <span className="text-sem-danger">*</span>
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
                        <SelectTrigger
                          aria-invalid={Boolean(contractErrors.contractId)}
                          className="h-11 w-full rounded-2xl bg-white/95"
                        >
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
                      <FieldError message={contractErrors.contractId} />

                      {signedContracts.length === 0 ? (
                        <p className="text-[11px] font-bold text-amber-800">
                          Belum ada kontrak SIGNED yang siap diajukan. Unggah
                          dokumen bertanda tangan di halaman Kontrak terlebih
                          dahulu.
                        </p>
                      ) : null}

                      {selectedContract ? (
                        <div className="glass-mini grid grid-cols-2 gap-3 rounded-2xl border-sky-200/80 bg-sky-50/65 p-3.5 text-xs">
                          <div>
                            <span className="block text-[10px] font-bold tracking-wider text-sky-900 uppercase">
                              Klien
                            </span>
                            <span className="font-bold text-ink-primary">
                              {selectedContract.client.companyName}
                            </span>
                          </div>
                          <div>
                            <span className="block text-[10px] font-bold tracking-wider text-sky-900 uppercase">
                              Nilai Kontrak
                            </span>
                            <span className="font-mono font-extrabold text-brand-cyan tabular-nums">
                              {formatCurrency(selectedContract.totalValue)}
                            </span>
                          </div>
                          <div>
                            <span className="block text-[10px] font-bold tracking-wider text-sky-900 uppercase">
                              Status Kontrak
                            </span>
                            <span
                              className={cn(
                                'mt-0.5 inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold',
                                CONTRACT_STATUS_BADGES[selectedContract.status],
                              )}
                            >
                              {CONTRACT_STATUS_LABELS[selectedContract.status]}
                            </span>
                          </div>
                          <div>
                            <span className="block text-[10px] font-bold tracking-wider text-sky-900 uppercase">
                              Ref Quotation
                            </span>
                            <span className="font-mono font-bold text-ink-primary">
                              {selectedContract.quotation.quotationCode}
                            </span>
                          </div>
                        </div>
                      ) : null}
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <Label className="text-xs font-bold text-ink-secondary">
                        Tipe Layanan MEP / HVAC
                      </Label>
                      <div className="grid grid-cols-2 gap-2.5">
                        {(
                          [
                            'INSTALLATION',
                            'PREVENTIVE_MAINTENANCE',
                          ] as ServiceType[]
                        ).map((typeOption) => {
                          const active = serviceType === typeOption
                          return (
                            <button
                              key={typeOption}
                              type="button"
                              onClick={() =>
                                handleContractServiceTypeChange(typeOption)
                              }
                              className={cn(
                                'flex items-center gap-2.5 rounded-2xl border px-3.5 py-2.5 text-left text-xs font-bold transition-all',
                                active
                                  ? 'border-brand-cyan/60 bg-sky-50/90 text-sky-950 shadow-xs ring-1 ring-brand-cyan/25'
                                  : 'border-slate-200/90 bg-white/85 text-ink-secondary hover:border-sky-200',
                              )}
                            >
                              <span
                                className={cn(
                                  'flex size-6 shrink-0 items-center justify-center rounded-xl',
                                  active
                                    ? 'brand-grad text-white shadow-cta'
                                    : 'bg-slate-100 text-ink-muted',
                                )}
                              >
                                {active ? (
                                  <Check className="size-3.5" />
                                ) : (
                                  <Wrench className="size-3.5" />
                                )}
                              </span>
                              <span className="truncate">
                                {SERVICE_TYPE_LABELS[typeOption]}
                              </span>
                            </button>
                          )
                        })}
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <Label
                        htmlFor="spk-title"
                        className="text-xs font-bold text-ink-secondary"
                      >
                        Judul Proyek / SPK{' '}
                        <span className="text-sem-danger">*</span>
                      </Label>
                      <Input
                        id="spk-title"
                        value={title}
                        aria-invalid={Boolean(contractErrors.title)}
                        onChange={(event) => {
                          setTitle(event.target.value)
                          if (contractErrors.title) {
                            setContractErrors((prev) => ({
                              ...prev,
                              title: undefined,
                            }))
                          }
                        }}
                        placeholder="Contoh: Instalasi Panel Sinkronisasi Genset"
                        className="h-11 rounded-2xl bg-white/95"
                      />
                      <FieldError message={contractErrors.title} />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <Label
                        htmlFor="spk-estimate"
                        className="text-xs font-bold text-ink-secondary"
                      >
                        Estimasi Biaya Operasional (Rp)
                      </Label>
                      <CurrencyInput
                        id="spk-estimate"
                        value={estimatedCost}
                        invalid={Boolean(contractErrors.estimatedCost)}
                        onValueChange={(nextValue) => {
                          setEstimatedCost(nextValue)
                          if (contractErrors.estimatedCost) {
                            setContractErrors((prev) => ({
                              ...prev,
                              estimatedCost: undefined,
                            }))
                          }
                        }}
                        placeholder="85.000.000"
                      />
                      <FieldError message={contractErrors.estimatedCost} />
                    </div>

                    <MarginBanner
                      contractValue={selectedContract?.totalValue ?? null}
                      estimatedCost={estimatedCost}
                    />

                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      <div className="flex flex-col gap-1.5">
                        <Label
                          htmlFor="spk-start"
                          className="text-xs font-bold text-ink-secondary"
                        >
                          Tanggal Mulai
                        </Label>
                        <DatePresetInput
                          id="spk-start"
                          value={startDate}
                          onChange={(val) => {
                            setStartDate(val)
                            if (contractErrors.deadline) {
                              setContractErrors((prev) => ({
                                ...prev,
                                deadline: undefined,
                              }))
                            }
                          }}
                        />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <Label
                          htmlFor="spk-deadline"
                          className="text-xs font-bold text-ink-secondary"
                        >
                          Target Deadline
                        </Label>
                        <DatePresetInput
                          id="spk-deadline"
                          value={deadline}
                          baseDate={startDate || undefined}
                          min={startDate || undefined}
                          presets={DEADLINE_PRESETS}
                          invalid={Boolean(contractErrors.deadline)}
                          onChange={(val) => {
                            setDeadline(val)
                            if (contractErrors.deadline) {
                              setContractErrors((prev) => ({
                                ...prev,
                                deadline: undefined,
                              }))
                            }
                          }}
                        />
                        <FieldError message={contractErrors.deadline} />
                      </div>
                    </div>
                  </div>
                ) : null}

                {contractStep === 1 ? (
                  <div className="glass-mini flex flex-col gap-3.5 rounded-2xl p-4">
                    <Label className="flex items-center gap-1.5 text-xs font-bold text-ink-primary">
                      <MapPin className="size-4 text-brand-cyan" />
                      Lokasi Gedung &amp; Pin Koordinat
                    </Label>

                    <div className="flex flex-col gap-1.5">
                      <Label
                        htmlFor="spk-address"
                        className="text-xs font-bold text-ink-secondary"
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
                        className="rounded-xl bg-white/95"
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="flex flex-col gap-1.5">
                        <Label
                          htmlFor="spk-province"
                          className="text-xs font-bold text-ink-secondary"
                        >
                          Provinsi
                        </Label>
                        <Input
                          id="spk-province"
                          value={province}
                          onChange={(event) => setProvince(event.target.value)}
                          className="h-10 rounded-xl bg-white/95"
                        />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <Label
                          htmlFor="spk-city"
                          className="text-xs font-bold text-ink-secondary"
                        >
                          Kota / Kabupaten
                        </Label>
                        <Input
                          id="spk-city"
                          value={city}
                          onChange={(event) => setCity(event.target.value)}
                          className="h-10 rounded-xl bg-white/95"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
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
                          className="rounded-xl bg-white/95 font-mono text-xs"
                        />
                        <Input
                          aria-label="Longitude"
                          value={longitude}
                          onChange={(event) => setLongitude(event.target.value)}
                          placeholder={DEFAULT_LONGITUDE}
                          className="rounded-xl bg-white/95 font-mono text-xs"
                        />
                      </div>
                      <p className="flex items-center gap-1 text-[11px] text-ink-muted">
                        <CalendarDays className="size-3" />
                        Klik pada peta untuk memindahkan pin titik proyek.
                      </p>
                    </div>
                  </div>
                ) : null}

                {contractStep === 2 ? (
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-col gap-1.5">
                      <Label
                        htmlFor="spk-unit-summary"
                        className="flex items-center gap-1.5 text-xs font-bold text-ink-secondary"
                      >
                        <ClipboardCheck className="size-3.5 text-brand-cyan" />
                        Ringkasan Unit / Objek MEP
                      </Label>
                      <Input
                        id="spk-unit-summary"
                        value={unitSummary}
                        onChange={(event) => setUnitSummary(event.target.value)}
                        placeholder="Contoh: 1 set VRV Outdoor 20 PK, 10 unit Cassette Indoor, Panel MCC"
                        className="h-11 rounded-2xl bg-white/95"
                      />
                    </div>

                    <ChecklistEditor
                      items={checklistItems}
                      serviceType={serviceType}
                      onChange={(next) => {
                        setChecklistTouched(true)
                        setChecklistItems(next)
                      }}
                      disabled={createProjectMutation.isPending}
                    />
                  </div>
                ) : null}

                <FieldError message={contractErrors.submit} />

                <div className="flex flex-col-reverse gap-2 border-t border-slate-200/70 pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    {contractStep > 0 ? (
                      <Button
                        type="button"
                        variant="outline"
                        disabled={createProjectMutation.isPending}
                        onClick={() =>
                          setContractStep((current) => Math.max(0, current - 1))
                        }
                        className="w-full gap-1.5 sm:w-auto"
                      >
                        <ArrowLeft className="size-3.5" />
                        Kembali
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        variant="outline"
                        disabled={createProjectMutation.isPending}
                        onClick={() => setFormOpen(false)}
                        className="w-full sm:w-auto"
                      >
                        Batal
                      </Button>
                    )}
                  </div>

                  {contractStep < SPK_WIZARD_STEPS.length - 1 ? (
                    <Button
                      type="button"
                      className="gap-1.5 font-bold sm:min-w-44"
                      onClick={handleContractNextStep}
                    >
                      {contractStep === 0
                        ? 'Lanjut: Lokasi Gedung'
                        : 'Lanjut: Unit & Checklist'}
                      <ArrowRight className="size-3.5" />
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      className="gap-2 font-bold sm:min-w-48"
                      disabled={createProjectMutation.isPending}
                      onClick={handleSubmitFromContract}
                    >
                      {createProjectMutation.isPending ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <Send className="size-4" />
                      )}
                      {createProjectMutation.isPending
                        ? 'Mengajukan...'
                        : 'Ajukan SPK ke Owner'}
                    </Button>
                  )}
                </div>
              </div>
            )}
          </div>
        </SheetContent>
      </Sheet>

      {/* Slide-over Drawer 2: Revisi & Ajukan Ulang SPK (3-Step Wizard) */}
      <Sheet
        open={Boolean(revisingProject)}
        onOpenChange={(open) => {
          if (!open) {
            setRevisingProject(null)
            setRevErrors({})
            setRevStep(0)
          }
        }}
      >
        <SheetContent
          side="right"
          className="flex w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl data-[side=right]:w-full data-[side=right]:sm:max-w-2xl"
        >
          <SheetHeader className="border-b border-slate-200/80 bg-white/75 px-5 py-4 backdrop-blur-md">
            <SheetTitle className="flex items-center gap-2 text-base font-extrabold text-ink-primary">
              <span className="flex size-8 items-center justify-center rounded-xl brand-grad text-white shadow-cta">
                <RotateCcw className="size-4" />
              </span>
              Revisi &amp; Ajukan Ulang SPK
            </SheetTitle>
            <SheetDescription className="text-xs text-ink-secondary">
              {revisingProject
                ? `${revisingProject.projectCode} • ${revisingProject.client.companyName}. Setelah disimpan, status SPK kembali ke PENDING_APPROVAL.`
                : ''}
            </SheetDescription>
          </SheetHeader>

          {revisingProject ? (
            <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-5 py-4">
              {revisingRejectionReason ? (
                <div className="flex items-start gap-2.5 rounded-2xl border border-rose-200/90 bg-rose-50/90 px-4 py-3 text-xs text-rose-900">
                  <CircleAlert className="mt-0.5 size-4 shrink-0 text-sem-danger" />
                  <div className="flex flex-col gap-0.5">
                    <span className="font-bold">Alasan Penolakan Owner:</span>
                    <span>&ldquo;{revisingRejectionReason}&rdquo;</span>
                  </div>
                </div>
              ) : null}

              <WizardStepHeader
                steps={SPK_WIZARD_STEPS}
                currentStep={revStep}
                onStepSelect={(index) => {
                  if (index <= revStep) {
                    setRevStep(index)
                  }
                }}
              />

              {revStep === 0 ? (
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <Label className="text-xs font-bold text-ink-secondary">
                      Tipe Layanan MEP / HVAC
                    </Label>
                    <div className="grid grid-cols-2 gap-2.5">
                      {(
                        [
                          'INSTALLATION',
                          'PREVENTIVE_MAINTENANCE',
                        ] as ServiceType[]
                      ).map((typeOption) => {
                        const active = revServiceType === typeOption
                        return (
                          <button
                            key={typeOption}
                            type="button"
                            onClick={() => {
                              setRevServiceType(typeOption)
                              if (!revChecklistTouched) {
                                setRevChecklistItems(
                                  getChecklistPreset(typeOption),
                                )
                              }
                            }}
                            className={cn(
                              'flex items-center gap-2.5 rounded-2xl border px-3.5 py-2.5 text-left text-xs font-bold transition-all',
                              active
                                ? 'border-brand-cyan/60 bg-sky-50/90 text-sky-950 shadow-xs ring-1 ring-brand-cyan/25'
                                : 'border-slate-200/90 bg-white/85 text-ink-secondary hover:border-sky-200',
                            )}
                          >
                            <span
                              className={cn(
                                'flex size-6 shrink-0 items-center justify-center rounded-xl',
                                active
                                  ? 'brand-grad text-white shadow-cta'
                                  : 'bg-slate-100 text-ink-muted',
                              )}
                            >
                              {active ? (
                                <Check className="size-3.5" />
                              ) : (
                                <Wrench className="size-3.5" />
                              )}
                            </span>
                            <span className="truncate">
                              {SERVICE_TYPE_LABELS[typeOption]}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label
                      htmlFor="rev-spk-title"
                      className="text-xs font-bold text-ink-secondary"
                    >
                      Judul Proyek / SPK{' '}
                      <span className="text-sem-danger">*</span>
                    </Label>
                    <Input
                      id="rev-spk-title"
                      value={revTitle}
                      aria-invalid={Boolean(revErrors.title)}
                      onChange={(event) => {
                        setRevTitle(event.target.value)
                        if (revErrors.title) {
                          setRevErrors((prev) => ({
                            ...prev,
                            title: undefined,
                          }))
                        }
                      }}
                      className="h-11 rounded-2xl bg-white/95"
                    />
                    <FieldError message={revErrors.title} />
                  </div>

                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    {revisingProject.contractId === null ? (
                      <div className="flex flex-col gap-1.5">
                        <Label
                          htmlFor="rev-spk-value"
                          className="text-xs font-bold text-ink-secondary"
                        >
                          Nilai Kontrak Retainer (Rp){' '}
                          <span className="text-sem-danger">*</span>
                        </Label>
                        <CurrencyInput
                          id="rev-spk-value"
                          value={revContractValue}
                          invalid={Boolean(revErrors.contractValue)}
                          onValueChange={(nextValue) => {
                            setRevContractValue(nextValue)
                            if (revErrors.contractValue) {
                              setRevErrors((prev) => ({
                                ...prev,
                                contractValue: undefined,
                              }))
                            }
                          }}
                        />
                        <FieldError message={revErrors.contractValue} />
                      </div>
                    ) : (
                      <div className="flex flex-col justify-center gap-1 rounded-2xl border border-slate-200/80 bg-white/80 px-3.5 py-2.5">
                        <span className="text-[10px] font-bold tracking-wider text-ink-muted uppercase">
                          Nilai Kontrak (Terkunci dari Kontrak)
                        </span>
                        <span className="font-mono text-sm font-extrabold text-ink-primary tabular-nums">
                          {formatCurrency(revisingProject.contractValue)}
                        </span>
                      </div>
                    )}

                    <div className="flex flex-col gap-1.5">
                      <Label
                        htmlFor="rev-spk-estimate"
                        className="text-xs font-bold text-ink-secondary"
                      >
                        Estimasi Biaya Operasional (Rp)
                      </Label>
                      <CurrencyInput
                        id="rev-spk-estimate"
                        value={revEstimatedCost}
                        invalid={Boolean(revErrors.estimatedCost)}
                        onValueChange={(nextValue) => {
                          setRevEstimatedCost(nextValue)
                          if (revErrors.estimatedCost) {
                            setRevErrors((prev) => ({
                              ...prev,
                              estimatedCost: undefined,
                            }))
                          }
                        }}
                        placeholder="85.000.000"
                      />
                      <FieldError message={revErrors.estimatedCost} />
                    </div>
                  </div>

                  <MarginBanner
                    contractValue={
                      revisingProject.contractId === null
                        ? revContractValue
                        : revisingProject.contractValue
                    }
                    estimatedCost={revEstimatedCost}
                  />

                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                      <Label
                        htmlFor="rev-spk-start"
                        className="text-xs font-bold text-ink-secondary"
                      >
                        Tanggal Mulai
                      </Label>
                      <DatePresetInput
                        id="rev-spk-start"
                        value={revStartDate}
                        onChange={(val) => {
                          setRevStartDate(val)
                          if (revErrors.deadline) {
                            setRevErrors((prev) => ({
                              ...prev,
                              deadline: undefined,
                            }))
                          }
                        }}
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label
                        htmlFor="rev-spk-deadline"
                        className="text-xs font-bold text-ink-secondary"
                      >
                        Target Deadline
                      </Label>
                      <DatePresetInput
                        id="rev-spk-deadline"
                        value={revDeadline}
                        baseDate={revStartDate || undefined}
                        min={revStartDate || undefined}
                        presets={DEADLINE_PRESETS}
                        invalid={Boolean(revErrors.deadline)}
                        onChange={(val) => {
                          setRevDeadline(val)
                          if (revErrors.deadline) {
                            setRevErrors((prev) => ({
                              ...prev,
                              deadline: undefined,
                            }))
                          }
                        }}
                      />
                      <FieldError message={revErrors.deadline} />
                    </div>
                  </div>
                </div>
              ) : null}

              {revStep === 1 ? (
                <div className="glass-mini flex flex-col gap-3.5 rounded-2xl p-4">
                  <Label className="flex items-center gap-1.5 text-xs font-bold text-ink-primary">
                    <MapPin className="size-4 text-brand-cyan" />
                    Lokasi Gedung &amp; Pin Koordinat
                  </Label>

                  <div className="flex flex-col gap-1.5">
                    <Label
                      htmlFor="rev-spk-address"
                      className="text-xs font-bold text-ink-secondary"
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
                      className="rounded-xl bg-white/95"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                      <Label
                        htmlFor="rev-spk-province"
                        className="text-xs font-bold text-ink-secondary"
                      >
                        Provinsi
                      </Label>
                      <Input
                        id="rev-spk-province"
                        value={revProvince}
                        onChange={(event) => setRevProvince(event.target.value)}
                        className="h-10 rounded-xl bg-white/95"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label
                        htmlFor="rev-spk-city"
                        className="text-xs font-bold text-ink-secondary"
                      >
                        Kota / Kabupaten
                      </Label>
                      <Input
                        id="rev-spk-city"
                        value={revCity}
                        onChange={(event) => setRevCity(event.target.value)}
                        className="h-10 rounded-xl bg-white/95"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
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
                        className="rounded-xl bg-white/95 font-mono text-xs"
                      />
                      <Input
                        aria-label="Longitude Revisi"
                        value={revLongitude}
                        onChange={(event) =>
                          setRevLongitude(event.target.value)
                        }
                        placeholder={DEFAULT_LONGITUDE}
                        className="rounded-xl bg-white/95 font-mono text-xs"
                      />
                    </div>
                  </div>
                </div>
              ) : null}

              {revStep === 2 ? (
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <Label
                      htmlFor="rev-spk-unit-summary"
                      className="flex items-center gap-1.5 text-xs font-bold text-ink-secondary"
                    >
                      <ClipboardCheck className="size-3.5 text-brand-cyan" />
                      Ringkasan Unit / Objek MEP
                    </Label>
                    <Input
                      id="rev-spk-unit-summary"
                      value={revUnitSummary}
                      onChange={(event) =>
                        setRevUnitSummary(event.target.value)
                      }
                      placeholder="Contoh: 2 unit Chiller 150 TR, 8 unit AHU Lt. 1–4"
                      className="h-11 rounded-2xl bg-white/95"
                    />
                  </div>

                  <ChecklistEditor
                    items={revChecklistItems}
                    serviceType={revServiceType}
                    onChange={(next) => {
                      setRevChecklistTouched(true)
                      setRevChecklistItems(next)
                    }}
                    disabled={resubmitSpkMutation.isPending}
                  />
                </div>
              ) : null}

              <FieldError message={revErrors.submit} />

              <div className="flex flex-col-reverse gap-2 border-t border-slate-200/70 pt-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  {revStep > 0 ? (
                    <Button
                      type="button"
                      variant="outline"
                      disabled={resubmitSpkMutation.isPending}
                      onClick={() =>
                        setRevStep((current) => Math.max(0, current - 1))
                      }
                      className="w-full gap-1.5 sm:w-auto"
                    >
                      <ArrowLeft className="size-3.5" />
                      Kembali
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      disabled={resubmitSpkMutation.isPending}
                      onClick={() => setRevisingProject(null)}
                      className="w-full sm:w-auto"
                    >
                      Batal
                    </Button>
                  )}
                </div>

                {revStep < SPK_WIZARD_STEPS.length - 1 ? (
                  <Button
                    type="button"
                    className="gap-1.5 font-bold sm:min-w-44"
                    onClick={handleReviseNextStep}
                  >
                    {revStep === 0
                      ? 'Lanjut: Lokasi Gedung'
                      : 'Lanjut: Unit & Checklist'}
                    <ArrowRight className="size-3.5" />
                  </Button>
                ) : (
                  <Button
                    type="button"
                    className="gap-1.5 font-bold sm:min-w-52"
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
                )}
              </div>
            </div>
          ) : null}
        </SheetContent>
      </Sheet>
    </div>
  )
}
