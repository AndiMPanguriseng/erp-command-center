import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Loader2,
  MapPin,
  RefreshCw,
  Send,
  TrendingDown,
  TrendingUp,
  UserCheck,
  Wrench,
  Zap,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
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
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import {
  useContracts,
  useFieldStaffOptions,
  useProjects,
} from '@/hooks/use-approval-center'
import { useClients, useCreateProject, useQuotations } from '@/hooks/use-sales'
import { getApiErrorMessage } from '@/lib/api'
import { formatCurrency, formatDate } from '@/lib/format'
import { getChecklistPreset } from '@/lib/mep-presets'
import { SERVICE_TYPE_LABELS } from '@/lib/status'
import { cn } from '@/lib/utils'
import type { ServiceType } from '@/types/contracts'
import type { ProjectSummary } from '@/types/projects'
import type {
  CreateProjectPayload,
  ProjectChecklistItemInput,
} from '@/types/sales'

const DEFAULT_LATITUDE = '-5.147700'
const DEFAULT_LONGITUDE = '119.432700'
const DEFAULT_PROVINCE = 'Sulawesi Selatan'
const DEFAULT_CITY = 'Kota Makassar'

const WIZARD_STEPS: WizardStep[] = [
  { title: 'Klien & Komersial', subtitle: 'Tarif, margin & jadwal' },
  { title: 'Lokasi Gedung', subtitle: 'Alamat & pin peta' },
  { title: 'Unit & Checklist', subtitle: 'Objek kerja & inspeksi' },
]

const DEADLINE_PRESETS = [
  { label: '+7 hr', daysFromToday: 7 },
  { label: '+14 hr', daysFromToday: 14 },
  { label: '+30 hr', daysFromToday: 30 },
  { label: '+60 hr', daysFromToday: 60 },
]

type LocationMode = 'last' | 'custom'

export interface RetainerSpkFormProps {
  mode: 'sales' | 'owner'
  initialClientId?: string
  onSuccess: (project: ProjectSummary) => void
  onCancel?: () => void
}

interface StepErrors {
  clientId?: string
  title?: string
  contractValue?: string
  estimatedCost?: string
  deadline?: string
  fieldLeadId?: string
  submit?: string
}

function formatPercentDelta(diffPercent: number): string {
  const abs = Math.abs(diffPercent)
  const formatted = Number.isInteger(abs)
    ? String(abs)
    : abs.toFixed(1).replace(/\.0$/, '')
  return diffPercent > 0 ? `+${formatted}%` : `-${formatted}%`
}

function hasUsableLocation(project: ProjectSummary | null): boolean {
  if (!project) {
    return false
  }
  return Boolean(
    project.locationAddress?.trim() ||
      project.city?.trim() ||
      project.province?.trim() ||
      (project.latitude !== null && project.longitude !== null),
  )
}

function OwnerFieldLeadPicker({
  value,
  onChange,
  error,
}: {
  value: string
  onChange: (fieldLeadId: string) => void
  error?: string
}) {
  const fieldStaffQuery = useFieldStaffOptions()
  const fieldStaff = fieldStaffQuery.data ?? []

  const fieldStaffItems = useMemo(() => {
    const items: Record<string, string> = {}
    for (const staff of fieldStaff) {
      items[staff.id] = `${staff.fullName} (${staff.email})`
    }
    return items
  }, [fieldStaff])

  return (
    <div className="flex flex-col gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
      <div className="flex items-start gap-2 text-xs text-emerald-800">
        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" />
        <div className="flex flex-col gap-0.5">
          <span className="font-semibold">
            Penerbitan Langsung oleh Owner (Status APPROVED)
          </span>
          <span className="text-[11px] text-emerald-700">
            SPK klien retainer yang diterbitkan Owner bersama PIC Lapangan akan
            langsung berstatus <strong>APPROVED</strong> dan masuk daftar tugas
            teknisi tanpa antrean approval ulang.
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
          <UserCheck className="size-3.5 text-emerald-700" />
          PIC Lapangan (Field Staff) <span className="text-rose-600">*</span>
        </Label>
        <Select
          items={fieldStaffItems}
          value={value || null}
          onValueChange={(nextValue) =>
            onChange(typeof nextValue === 'string' ? nextValue : '')
          }
          disabled={fieldStaffQuery.isLoading}
        >
          <SelectTrigger
            aria-invalid={Boolean(error)}
            className="h-10 w-full bg-white"
          >
            <SelectValue
              placeholder={
                fieldStaffQuery.isLoading
                  ? 'Memuat daftar teknisi lapangan...'
                  : 'Pilih PIC Lapangan'
              }
            />
          </SelectTrigger>
          <SelectContent>
            {fieldStaff.map((staff) => (
              <SelectItem key={staff.id} value={staff.id}>
                {staff.fullName} ({staff.email})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <FieldError message={error} />
        {fieldStaffQuery.isError ? (
          <p className="text-[11px] font-semibold text-rose-600">
            Gagal memuat daftar PIC Lapangan.
          </p>
        ) : !fieldStaffQuery.isLoading && fieldStaff.length === 0 ? (
          <p className="text-[11px] font-semibold text-amber-700">
            Belum ada akun teknisi (FIELD_STAFF) yang tersedia.
          </p>
        ) : null}
      </div>
    </div>
  )
}

export function RetainerSpkForm({
  mode,
  initialClientId,
  onSuccess,
  onCancel,
}: RetainerSpkFormProps) {
  const retainerClientsQuery = useClients('RETAINER')
  const projectsQuery = useProjects()
  const quotationsQuery = useQuotations()
  const contractsQuery = useContracts()
  const createProjectMutation = useCreateProject()

  const retainerClients = retainerClientsQuery.data ?? []
  const projects = projectsQuery.data ?? []
  const quotations = quotationsQuery.data ?? []
  const contracts = contractsQuery.data ?? []

  const [step, setStep] = useState(0)
  const [clientId, setClientId] = useState(initialClientId ?? '')
  const [serviceType, setServiceType] = useState<ServiceType>(
    'PREVENTIVE_MAINTENANCE',
  )
  const [title, setTitle] = useState('')
  const [contractValue, setContractValue] = useState<number | null>(null)
  const [estimatedCost, setEstimatedCost] = useState<number | null>(null)
  const [startDate, setStartDate] = useState('')
  const [deadline, setDeadline] = useState('')
  const [locationMode, setLocationMode] = useState<LocationMode>('custom')
  const [locationAddress, setLocationAddress] = useState('')
  const [province, setProvince] = useState(DEFAULT_PROVINCE)
  const [city, setCity] = useState(DEFAULT_CITY)
  const [latitude, setLatitude] = useState(DEFAULT_LATITUDE)
  const [longitude, setLongitude] = useState(DEFAULT_LONGITUDE)
  const [fieldLeadId, setFieldLeadId] = useState('')
  const [unitSummary, setUnitSummary] = useState('')
  const [checklistItems, setChecklistItems] = useState<
    ProjectChecklistItemInput[]
  >(() => getChecklistPreset('PREVENTIVE_MAINTENANCE'))
  const [checklistTouched, setChecklistTouched] = useState(false)
  const [errors, setErrors] = useState<StepErrors>({})

  const didPrefillRef = useRef(false)

  const clientItems = useMemo(() => {
    const items: Record<string, string> = {}
    for (const client of retainerClients) {
      items[client.id] =
        `${client.companyName} — ${client.contactPerson} (${client.phone})`
    }
    return items
  }, [retainerClients])

  const getClientReference = (targetClientId: string) => {
    const clientProjects = projects
      .filter((project) => project.clientId === targetClientId)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
    const clientQuotations = quotations
      .filter((quotation) => quotation.clientId === targetClientId)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
    const clientContracts = contracts
      .filter((contract) => contract.clientId === targetClientId)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )

    const lastProject = clientProjects[0] ?? null
    const lastQuotation = clientQuotations[0] ?? null
    const lastContract = clientContracts[0] ?? null
    const lastValue =
      lastProject?.contractValue ??
      lastQuotation?.totalAmount ??
      lastContract?.totalValue ??
      0
    const lastTitle = lastProject?.title ?? lastQuotation?.title ?? ''
    return {
      lastProject,
      lastQuotation,
      lastContract,
      lastValue,
      lastTitle,
      hasLastLocation: hasUsableLocation(lastProject),
    }
  }

  const selectedClient =
    retainerClients.find((client) => client.id === clientId) ?? null
  const reference = clientId ? getClientReference(clientId) : null

  const applyClientDefaults = (targetClientId: string) => {
    const nextRef = getClientReference(targetClientId)
    setContractValue(nextRef.lastValue > 0 ? nextRef.lastValue : null)
    setTitle(nextRef.lastTitle)
    if (nextRef.lastProject?.unitSummary) {
      setUnitSummary(nextRef.lastProject.unitSummary)
    }
    if (nextRef.hasLastLocation && nextRef.lastProject) {
      setLocationMode('last')
      setLocationAddress(nextRef.lastProject.locationAddress ?? '')
      setProvince(nextRef.lastProject.province ?? DEFAULT_PROVINCE)
      setCity(nextRef.lastProject.city ?? DEFAULT_CITY)
      setLatitude(
        nextRef.lastProject.latitude !== null
          ? nextRef.lastProject.latitude.toFixed(6)
          : DEFAULT_LATITUDE,
      )
      setLongitude(
        nextRef.lastProject.longitude !== null
          ? nextRef.lastProject.longitude.toFixed(6)
          : DEFAULT_LONGITUDE,
      )
    } else {
      setLocationMode('custom')
      setLocationAddress('')
      setProvince(DEFAULT_PROVINCE)
      setCity(DEFAULT_CITY)
      setLatitude(DEFAULT_LATITUDE)
      setLongitude(DEFAULT_LONGITUDE)
    }
    setErrors({})
  }

  useEffect(() => {
    if (didPrefillRef.current || !initialClientId) {
      return
    }
    if (
      retainerClientsQuery.isLoading ||
      projectsQuery.isLoading ||
      quotationsQuery.isLoading ||
      contractsQuery.isLoading
    ) {
      return
    }
    const matchedClient = retainerClients.find(
      (client) => client.id === initialClientId,
    )
    if (!matchedClient) {
      return
    }
    didPrefillRef.current = true
    setClientId(initialClientId)
    applyClientDefaults(initialClientId)
  }, [
    contractsQuery.isLoading,
    initialClientId,
    projectsQuery.isLoading,
    quotationsQuery.isLoading,
    retainerClients,
    retainerClientsQuery.isLoading,
  ])

  const handleSelectClient = (nextClientId: string) => {
    setClientId(nextClientId)
    if (nextClientId) {
      applyClientDefaults(nextClientId)
    } else {
      setErrors({})
    }
  }

  const handleServiceTypeChange = (nextType: ServiceType) => {
    setServiceType(nextType)
    if (!checklistTouched) {
      setChecklistItems(getChecklistPreset(nextType))
    }
  }

  const priceDelta = useMemo(() => {
    if (!reference || reference.lastValue <= 0) {
      return null
    }
    if (
      contractValue === null ||
      !Number.isFinite(contractValue) ||
      contractValue <= 0 ||
      contractValue === reference.lastValue
    ) {
      return null
    }
    const diffPercent =
      ((contractValue - reference.lastValue) / reference.lastValue) * 100
    return {
      diffPercent,
      label: formatPercentDelta(diffPercent),
      isIncrease: diffPercent > 0,
    }
  }, [contractValue, reference])

  const marginPreview = useMemo(() => {
    if (contractValue === null || contractValue <= 0) {
      return null
    }
    const cost = estimatedCost ?? 0
    const marginAmount = contractValue - cost
    const marginPercent = Math.round((marginAmount / contractValue) * 100)
    return {
      marginAmount,
      marginPercent,
    }
  }, [contractValue, estimatedCost])

  const validateStepOne = (): StepErrors => {
    const next: StepErrors = {}
    if (!clientId) {
      next.clientId = 'Pilih klien retainer terlebih dahulu.'
    }
    if (!title.trim()) {
      next.title = 'Judul proyek / SPK wajib diisi.'
    }
    if (
      contractValue === null ||
      !Number.isFinite(contractValue) ||
      contractValue <= 0
    ) {
      next.contractValue = 'Nilai kontrak wajib diisi dan lebih dari Rp 0.'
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
    if (mode === 'owner' && !fieldLeadId) {
      next.fieldLeadId = 'Pilih PIC Lapangan terlebih dahulu.'
    }
    return next
  }

  const handleNextStep = () => {
    if (step === 0) {
      const nextErrors = validateStepOne()
      if (Object.keys(nextErrors).length > 0) {
        setErrors(nextErrors)
        return
      }
      setErrors({})
      setStep(1)
      return
    }
    if (step === 1) {
      setStep(2)
    }
  }

  const handleSubmit = () => {
    const stepOneErrors = validateStepOne()
    if (Object.keys(stepOneErrors).length > 0) {
      setErrors(stepOneErrors)
      setStep(0)
      return
    }

    const sanitizedChecklist = checklistItems
      .map((item) => ({
        unitTag: item.unitTag?.trim() || undefined,
        label: item.label.trim(),
      }))
      .filter((item) => item.label.length > 0)

    const payload: CreateProjectPayload = {
      clientId,
      serviceType,
      title: title.trim(),
      unitSummary: unitSummary.trim() || undefined,
      checklistItems:
        sanitizedChecklist.length > 0 ? sanitizedChecklist : undefined,
      contractValue: contractValue ?? undefined,
      estimatedCost: estimatedCost ?? undefined,
      startDate: startDate || undefined,
      deadline: deadline || undefined,
    }

    if (locationMode === 'last' && reference?.lastProject) {
      payload.locationAddress =
        reference.lastProject.locationAddress ?? undefined
      payload.province = reference.lastProject.province ?? undefined
      payload.city = reference.lastProject.city ?? undefined
      if (reference.lastProject.latitude !== null) {
        payload.latitude = reference.lastProject.latitude
      }
      if (reference.lastProject.longitude !== null) {
        payload.longitude = reference.lastProject.longitude
      }
    } else {
      payload.locationAddress = locationAddress.trim() || undefined
      payload.province = province.trim() || undefined
      payload.city = city.trim() || undefined
      const latNumber = Number(latitude)
      const lngNumber = Number(longitude)
      if (latitude.trim() !== '' && Number.isFinite(latNumber)) {
        payload.latitude = latNumber
      }
      if (longitude.trim() !== '' && Number.isFinite(lngNumber)) {
        payload.longitude = lngNumber
      }
    }

    if (mode === 'owner') {
      payload.fieldLeadId = fieldLeadId
    }

    setErrors({})
    createProjectMutation.mutate(payload, {
      onSuccess: (project) => {
        toast.success(
          mode === 'owner'
            ? `SPK ${project.projectCode} diterbitkan langsung (APPROVED)`
            : `SPK ${project.projectCode} diajukan ke Owner`,
        )
        onSuccess(project)
      },
      onError: (error) => {
        setErrors({ submit: getApiErrorMessage(error) })
      },
    })
  }

  if (
    retainerClientsQuery.isLoading ||
    projectsQuery.isLoading ||
    quotationsQuery.isLoading
  ) {
    return (
      <div className="flex items-center justify-center gap-2 py-12 text-slate-500">
        <Loader2 className="size-4 animate-spin" />
        <span className="text-xs">Memuat data klien retainer...</span>
      </div>
    )
  }

  if (retainerClientsQuery.isError || projectsQuery.isError) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-rose-200 bg-rose-50/50 p-6 text-center">
        <p className="text-sm font-semibold text-slate-900">
          Gagal memuat data klien retainer
        </p>
        <p className="text-xs text-slate-500">
          Terjadi kendala koneksi ke server. Silakan coba lagi.
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="gap-1.5"
          onClick={() => {
            void Promise.all([
              retainerClientsQuery.refetch(),
              projectsQuery.refetch(),
              quotationsQuery.refetch(),
              contractsQuery.refetch(),
            ])
          }}
        >
          <RefreshCw className="size-3.5" />
          Coba Lagi
        </Button>
      </div>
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

  const canUseLastLocation = Boolean(reference?.hasLastLocation)
  const activeChecklistCount = checklistItems.filter(
    (item) => item.label.trim().length > 0,
  ).length

  return (
    <div className="flex flex-col gap-4">
      <WizardStepHeader
        steps={WIZARD_STEPS}
        currentStep={step}
        onStepSelect={(index) => {
          if (index <= step) {
            setStep(index)
          }
        }}
      />

      {step === 0 ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label className="text-xs font-semibold">
              Pilih Klien RETAINER <span className="text-rose-600">*</span>
            </Label>
            <Select
              items={clientItems}
              value={clientId || null}
              onValueChange={(value) =>
                handleSelectClient(typeof value === 'string' ? value : '')
              }
            >
              <SelectTrigger
                aria-invalid={Boolean(errors.clientId)}
                className="h-10 w-full bg-white"
              >
                <SelectValue placeholder="Pilih klien retainer" />
              </SelectTrigger>
              <SelectContent>
                {retainerClients.map((client) => (
                  <SelectItem key={client.id} value={client.id}>
                    {client.companyName} — {client.contactPerson}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldError message={errors.clientId} />

            {retainerClients.length === 0 ? (
              <p className="text-[11px] font-semibold text-amber-600">
                Belum ada klien bertipe RETAINER. Klien RETAINER hanya dapat
                ditetapkan oleh Owner.
              </p>
            ) : null}

            {selectedClient && reference ? (
              <div className="flex flex-col gap-3 rounded-xl border border-sky-200 bg-sky-50/70 p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-col gap-0.5">
                    <span className="inline-flex w-fit items-center gap-1 rounded-full border border-teal-200 bg-teal-50 px-2 py-0.5 text-[10px] font-semibold text-teal-800">
                      <BadgeCheck className="size-3" />
                      RETAINER
                    </span>
                    <span className="text-sm font-semibold text-slate-900">
                      {selectedClient.companyName}
                    </span>
                    <span className="text-[11px] text-slate-600">
                      {selectedClient.contactPerson} • {selectedClient.phone}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <div className="rounded-lg border border-slate-200 bg-white p-2.5 text-xs">
                    <span className="block text-[10px] font-semibold text-slate-400 uppercase">
                      Kontrak / Order Terakhir
                    </span>
                    <span className="block font-mono text-xs font-semibold text-sky-700">
                      {reference.lastContract?.contractNumber ??
                        reference.lastProject?.projectCode ??
                        '-'}
                    </span>
                    <span className="block text-[11px] text-slate-500">
                      {reference.lastProject
                        ? `Order ${formatDate(reference.lastProject.createdAt)}`
                        : reference.lastContract
                          ? `Kontrak ${formatDate(reference.lastContract.createdAt)}`
                          : 'Belum ada riwayat order'}
                    </span>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-white p-2.5 text-xs">
                    <span className="block text-[10px] font-semibold text-slate-400 uppercase">
                      Tarif / Nilai Terakhir
                    </span>
                    <span className="block text-sm font-bold tabular-nums text-sky-800">
                      {formatCurrency(reference.lastValue)}
                    </span>
                    <span className="block truncate text-[11px] text-slate-500">
                      {reference.lastProject
                        ? reference.lastProject.title
                        : reference.lastQuotation
                          ? `Ref ${reference.lastQuotation.quotationCode}`
                          : 'Tarif awal'}
                    </span>
                  </div>
                </div>
              </div>
            ) : null}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label className="text-xs font-semibold">
              Tipe Layanan MEP / HVAC
            </Label>
            <div className="grid grid-cols-2 gap-2">
              {(
                ['PREVENTIVE_MAINTENANCE', 'INSTALLATION'] as ServiceType[]
              ).map((typeOption) => {
                const active = serviceType === typeOption
                return (
                  <button
                    key={typeOption}
                    type="button"
                    onClick={() => handleServiceTypeChange(typeOption)}
                    className={cn(
                      'flex items-center gap-2 rounded-lg border px-3 py-2 text-left text-xs font-semibold transition-colors',
                      active
                        ? 'border-sky-600 bg-sky-50 text-sky-900'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300',
                    )}
                  >
                    <span
                      className={cn(
                        'flex size-5 shrink-0 items-center justify-center rounded',
                        active
                          ? 'bg-sky-700 text-white'
                          : 'bg-slate-100 text-slate-400',
                      )}
                    >
                      {active ? (
                        <Check className="size-3" />
                      ) : (
                        <Wrench className="size-3" />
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

          {mode === 'owner' ? (
            <OwnerFieldLeadPicker
              value={fieldLeadId}
              onChange={(nextId) => {
                setFieldLeadId(nextId)
                if (errors.fieldLeadId) {
                  setErrors((prev) => ({ ...prev, fieldLeadId: undefined }))
                }
              }}
              error={errors.fieldLeadId}
            />
          ) : null}

          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="retainer-spk-title"
              className="text-xs font-semibold"
            >
              Judul Proyek / SPK <span className="text-rose-600">*</span>
            </Label>
            <Input
              id="retainer-spk-title"
              value={title}
              aria-invalid={Boolean(errors.title)}
              onChange={(event) => {
                setTitle(event.target.value)
                if (errors.title) {
                  setErrors((prev) => ({ ...prev, title: undefined }))
                }
              }}
              placeholder="Contoh: Maintenance Chiller Gedung B — Periode Q2"
              className="h-10"
            />
            <FieldError message={errors.title} />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <div className="flex flex-wrap items-center justify-between gap-1">
                <Label
                  htmlFor="retainer-spk-value"
                  className="text-xs font-semibold"
                >
                  Nilai Kontrak (Rp) <span className="text-rose-600">*</span>
                </Label>
                {priceDelta ? (
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold tabular-nums',
                      priceDelta.isIncrease
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        : 'border-amber-200 bg-amber-50 text-amber-700',
                    )}
                  >
                    {priceDelta.isIncrease ? (
                      <TrendingUp className="size-3" />
                    ) : (
                      <TrendingDown className="size-3" />
                    )}
                    {priceDelta.label} vs terakhir
                  </span>
                ) : null}
              </div>
              <CurrencyInput
                id="retainer-spk-value"
                value={contractValue}
                invalid={Boolean(errors.contractValue)}
                onValueChange={(nextValue) => {
                  setContractValue(nextValue)
                  if (errors.contractValue) {
                    setErrors((prev) => ({ ...prev, contractValue: undefined }))
                  }
                }}
                placeholder="210.000.000"
              />
              <FieldError message={errors.contractValue} />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="retainer-spk-estimate"
                className="text-xs font-semibold"
              >
                Estimasi Biaya Operasional (Rp)
              </Label>
              <CurrencyInput
                id="retainer-spk-estimate"
                value={estimatedCost}
                invalid={Boolean(errors.estimatedCost)}
                onValueChange={(nextValue) => {
                  setEstimatedCost(nextValue)
                  if (errors.estimatedCost) {
                    setErrors((prev) => ({
                      ...prev,
                      estimatedCost: undefined,
                    }))
                  }
                }}
                placeholder="85.000.000"
              />
              <FieldError message={errors.estimatedCost} />
            </div>
          </div>

          {marginPreview ? (
            <div
              className={cn(
                'flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs',
                marginPreview.marginAmount < 0
                  ? 'border-rose-200 bg-rose-50 text-rose-800'
                  : marginPreview.marginPercent < 20
                    ? 'border-amber-200 bg-amber-50 text-amber-900'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-900',
              )}
            >
              <span className="font-semibold">
                Live Preview Estimasi Margin
              </span>
              <span className="font-bold tabular-nums">
                {formatCurrency(marginPreview.marginAmount)} (
                {marginPreview.marginPercent}%)
              </span>
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="retainer-spk-start"
                className="text-xs font-semibold"
              >
                Tanggal Mulai
              </Label>
              <DatePresetInput
                id="retainer-spk-start"
                value={startDate}
                onChange={(val) => {
                  setStartDate(val)
                  if (errors.deadline) {
                    setErrors((prev) => ({ ...prev, deadline: undefined }))
                  }
                }}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="retainer-spk-deadline"
                className="text-xs font-semibold"
              >
                Target Deadline
              </Label>
              <DatePresetInput
                id="retainer-spk-deadline"
                value={deadline}
                baseDate={startDate || undefined}
                min={startDate || undefined}
                presets={DEADLINE_PRESETS}
                invalid={Boolean(errors.deadline)}
                onChange={(val) => {
                  setDeadline(val)
                  if (errors.deadline) {
                    setErrors((prev) => ({ ...prev, deadline: undefined }))
                  }
                }}
              />
              <FieldError message={errors.deadline} />
            </div>
          </div>
        </div>
      ) : null}

      {step === 1 ? (
        <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
          <Label className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
            <MapPin className="size-3.5 text-sky-700" />
            Lokasi Gedung &amp; Koordinat Lapangan
          </Label>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              disabled={!canUseLastLocation}
              onClick={() => setLocationMode('last')}
              className={cn(
                'flex flex-col items-start gap-0.5 rounded-lg border px-3 py-2 text-left text-xs transition-colors',
                !canUseLastLocation
                  ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400'
                  : locationMode === 'last'
                    ? 'border-sky-600 bg-sky-50 text-sky-900'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300',
              )}
            >
              <span className="font-semibold">
                Gunakan lokasi proyek terakhir
              </span>
              <span className="text-[11px] opacity-80">
                {canUseLastLocation
                  ? (reference?.lastProject?.city ??
                    reference?.lastProject?.locationAddress ??
                    'Pakai koordinat proyek terakhir')
                  : 'Belum ada riwayat lokasi proyek'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setLocationMode('custom')}
              className={cn(
                'flex flex-col items-start gap-0.5 rounded-lg border px-3 py-2 text-left text-xs transition-colors',
                locationMode === 'custom'
                  ? 'border-sky-600 bg-sky-50 text-sky-900'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300',
              )}
            >
              <span className="font-semibold">Pilih lokasi baru di peta</span>
              <span className="text-[11px] opacity-80">
                Atur alamat, kota, dan pin koordinat baru
              </span>
            </button>
          </div>

          {locationMode === 'last' && reference?.lastProject ? (
            <div className="flex flex-col gap-1 rounded-lg border border-slate-200 bg-white p-3 text-xs">
              <span className="text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
                Lokasi Proyek Terakhir ({reference.lastProject.projectCode})
              </span>
              <span className="font-medium text-slate-800">
                {reference.lastProject.locationAddress ||
                  'Alamat belum tercatat'}
              </span>
              <span className="text-[11px] text-slate-500">
                {[reference.lastProject.city, reference.lastProject.province]
                  .filter(Boolean)
                  .join(', ') || 'Kota/Provinsi belum tercatat'}
              </span>
              {reference.lastProject.latitude !== null &&
              reference.lastProject.longitude !== null ? (
                <span className="font-mono text-[11px] text-sky-700">
                  {reference.lastProject.latitude.toFixed(6)},{' '}
                  {reference.lastProject.longitude.toFixed(6)}
                </span>
              ) : null}
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <Label
                  htmlFor="retainer-spk-address"
                  className="text-xs font-semibold"
                >
                  Alamat Lokasi Pekerjaan
                </Label>
                <Textarea
                  id="retainer-spk-address"
                  rows={2}
                  value={locationAddress}
                  onChange={(event) => setLocationAddress(event.target.value)}
                  placeholder="Nama gedung, lantai/area mesin, jalan, kelurahan..."
                  className="bg-white"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="retainer-spk-province"
                    className="text-xs font-semibold"
                  >
                    Provinsi
                  </Label>
                  <Input
                    id="retainer-spk-province"
                    value={province}
                    onChange={(event) => setProvince(event.target.value)}
                    className="h-10 bg-white"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="retainer-spk-city"
                    className="text-xs font-semibold"
                  >
                    Kota / Kabupaten
                  </Label>
                  <Input
                    id="retainer-spk-city"
                    value={city}
                    onChange={(event) => setCity(event.target.value)}
                    className="h-10 bg-white"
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
                    className="bg-white font-mono text-xs"
                  />
                  <Input
                    aria-label="Longitude"
                    value={longitude}
                    onChange={(event) => setLongitude(event.target.value)}
                    placeholder={DEFAULT_LONGITUDE}
                    className="bg-white font-mono text-xs"
                  />
                </div>
                <p className="flex items-center gap-1 text-[11px] text-slate-500">
                  <CalendarDays className="size-3" />
                  Klik pada peta untuk memindahkan pin titik proyek.
                </p>
              </div>
            </div>
          )}
        </div>
      ) : null}

      {step === 2 ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="retainer-unit-summary"
              className="flex items-center gap-1.5 text-xs font-semibold"
            >
              <ClipboardCheck className="size-3.5 text-sky-700" />
              Ringkasan Unit / Objek MEP yang Dikerjakan
            </Label>
            <Input
              id="retainer-unit-summary"
              value={unitSummary}
              onChange={(event) => setUnitSummary(event.target.value)}
              placeholder="Contoh: 2 unit Chiller 150 TR, 8 unit AHU Lt. 1–4, Panel MDP"
              className="h-10"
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

          <div className="grid grid-cols-2 gap-2 rounded-xl border border-sky-200 bg-sky-50/70 p-3 text-xs sm:grid-cols-3">
            <div>
              <span className="block text-[10px] font-semibold text-sky-700 uppercase">
                Klien &amp; Layanan
              </span>
              <span className="block truncate font-semibold text-slate-900">
                {selectedClient?.companyName ?? '-'}
              </span>
              <span className="text-[11px] text-slate-600">
                {SERVICE_TYPE_LABELS[serviceType]}
              </span>
            </div>
            <div>
              <span className="block text-[10px] font-semibold text-sky-700 uppercase">
                Nilai / Estimasi Margin
              </span>
              <span className="block font-bold tabular-nums text-slate-900">
                {contractValue ? formatCurrency(contractValue) : '-'}
              </span>
              <span className="text-[11px] tabular-nums text-slate-600">
                {marginPreview
                  ? `Margin ${marginPreview.marginPercent}%`
                  : 'Estimasi biaya opsional'}
              </span>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <span className="block text-[10px] font-semibold text-sky-700 uppercase">
                Checklist Teknis
              </span>
              <span className="block font-semibold text-slate-900">
                {activeChecklistCount} item inspeksi
              </span>
              <span className="truncate text-[11px] text-slate-600">
                {locationMode === 'last'
                  ? (reference?.lastProject?.city ?? 'Lokasi proyek terakhir')
                  : city || 'Lokasi custom'}
              </span>
            </div>
          </div>
        </div>
      ) : null}

      <FieldError message={errors.submit} />

      <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          {step > 0 ? (
            <Button
              type="button"
              variant="outline"
              disabled={createProjectMutation.isPending}
              onClick={() => setStep((current) => Math.max(0, current - 1))}
              className="w-full gap-1.5 sm:w-auto"
            >
              <ArrowLeft className="size-3.5" />
              Kembali
            </Button>
          ) : onCancel ? (
            <Button
              type="button"
              variant="outline"
              disabled={createProjectMutation.isPending}
              onClick={onCancel}
              className="w-full sm:w-auto"
            >
              Batal
            </Button>
          ) : null}
        </div>

        <div className="flex flex-col-reverse gap-2 sm:flex-row">
          {step < WIZARD_STEPS.length - 1 ? (
            <Button
              type="button"
              className="gap-1.5 bg-sky-700 text-white hover:bg-sky-800 sm:min-w-44"
              onClick={handleNextStep}
            >
              {step === 0
                ? 'Lanjut: Lokasi Gedung'
                : 'Lanjut: Unit & Checklist'}
              <ArrowRight className="size-3.5" />
            </Button>
          ) : (
            <Button
              type="button"
              className={cn(
                'gap-2 bg-sky-700 text-white hover:bg-sky-800',
                onCancel ? 'sm:min-w-48' : 'h-10 sm:min-w-52',
              )}
              disabled={createProjectMutation.isPending}
              onClick={handleSubmit}
            >
              {createProjectMutation.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : mode === 'owner' ? (
                <Zap className="size-4" />
              ) : (
                <Send className="size-4" />
              )}
              {createProjectMutation.isPending
                ? mode === 'owner'
                  ? 'Menerbitkan...'
                  : 'Mengajukan...'
                : mode === 'owner'
                  ? 'Terbitkan SPK (APPROVED)'
                  : 'Ajukan SPK ke Owner'}
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
