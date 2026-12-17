import {
  ArrowLeft,
  BadgeCheck,
  Loader2,
  RefreshCw,
  Zap,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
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
import { Textarea } from '@/components/ui/textarea'
import { useContracts, useProjects } from '@/hooks/use-approval-center'
import { useClients, useCreateProject, useQuotations } from '@/hooks/use-sales'
import { getApiErrorMessage } from '@/lib/api'
import { formatCurrency, formatDate } from '@/lib/format'
import { useAuth } from '@/hooks/use-auth'

export function RepeatOrderPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { user } = useAuth()

  const retainerClientsQuery = useClients('RETAINER')
  const quotationsQuery = useQuotations()
  const projectsQuery = useProjects()
  const contractsQuery = useContracts()
  const createProjectMutation = useCreateProject()

  const retainerClients = retainerClientsQuery.data ?? []
  const quotations = quotationsQuery.data ?? []
  const projects = projectsQuery.data ?? []
  const contracts = contractsQuery.data ?? []

  const [clientId, setClientId] = useState(searchParams.get('clientId') ?? '')
  const [title, setTitle] = useState('')
  const [contractValue, setContractValue] = useState('')
  const [estimatedCost, setEstimatedCost] = useState('')
  const [locationAddress, setLocationAddress] = useState('')
  const [deadline, setDeadline] = useState('')
  const [formError, setFormError] = useState<string | null>(null)

  const didPrefillRef = useRef(false)

  const clientItems = useMemo(() => {
    const items: Record<string, string> = {}
    for (const client of retainerClients) {
      items[client.id] =
        `${client.companyName} — ${client.contactPerson} (${client.phone})`
    }
    return items
  }, [retainerClients])

  const getClientReference = (id: string) => {
    const clientProjects = projects
      .filter((project) => project.clientId === id)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
    const clientQuotations = quotations
      .filter((quotation) => quotation.clientId === id)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
    const clientContracts = contracts
      .filter((contract) => contract.clientId === id)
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
    return { lastProject, lastQuotation, lastContract, lastValue, lastTitle }
  }

  const selectedClient =
    retainerClients.find((client) => client.id === clientId) ?? null
  const reference = clientId ? getClientReference(clientId) : null

  const applyClientDefaults = (id: string) => {
    const nextReference = getClientReference(id)
    setContractValue(
      nextReference.lastValue > 0 ? String(nextReference.lastValue) : '',
    )
    setTitle(nextReference.lastTitle)
    if (nextReference.lastProject) {
      setLocationAddress(nextReference.lastProject.locationAddress ?? '')
    }
    setFormError(null)
  }

  useEffect(() => {
    if (didPrefillRef.current || !clientId) {
      return
    }
    if (
      retainerClientsQuery.isLoading ||
      quotationsQuery.isLoading ||
      projectsQuery.isLoading
    ) {
      return
    }
    const client = retainerClients.find((item) => item.id === clientId)
    if (!client) {
      return
    }
    didPrefillRef.current = true
    const nextReference = getClientReference(clientId)
    setContractValue(
      nextReference.lastValue > 0 ? String(nextReference.lastValue) : '',
    )
    setTitle(nextReference.lastTitle)
    setLocationAddress(nextReference.lastProject?.locationAddress ?? '')
  }, [
    clientId,
    contractsQuery.isLoading,
    projectsQuery.isLoading,
    quotationsQuery.isLoading,
    retainerClients,
    retainerClientsQuery.isLoading,
  ])

  const handleSelectClient = (value: string) => {
    setClientId(value)
    applyClientDefaults(value)
  }

  const handleSubmit = () => {
    if (!clientId) {
      setFormError('Pilih klien retainer terlebih dahulu.')
      return
    }
    if (!title.trim()) {
      setFormError('Judul proyek / SPK wajib diisi.')
      return
    }
    const value = Number(contractValue)
    if (!Number.isFinite(value) || value <= 0) {
      setFormError('Nilai kontrak harus lebih dari 0.')
      return
    }
    const parsedEstimate = estimatedCost === '' ? undefined : Number(estimatedCost)
    if (
      parsedEstimate !== undefined &&
      (!Number.isFinite(parsedEstimate) || parsedEstimate < 0)
    ) {
      setFormError('Estimasi biaya operasional tidak boleh negatif.')
      return
    }

    setFormError(null)
    createProjectMutation.mutate(
      {
        clientId,
        title: title.trim(),
        contractValue: value,
        estimatedCost: parsedEstimate,
        locationAddress: locationAddress.trim() || undefined,
        province: reference?.lastProject?.province ?? undefined,
        city: reference?.lastProject?.city ?? undefined,
        latitude: reference?.lastProject?.latitude ?? undefined,
        longitude: reference?.lastProject?.longitude ?? undefined,
        deadline: deadline || undefined,
      },
      {
        onSuccess: (project) => {
          toast.success(
            `Repeat Order ${project.projectCode} diajukan ke Owner`,
          )
          navigate('/sales/projects')
        },
        onError: (error) => setFormError(getApiErrorMessage(error)),
      },
    )
  }

  if (
    retainerClientsQuery.isLoading ||
    quotationsQuery.isLoading ||
    projectsQuery.isLoading
  ) {
    return (
      <div className="flex items-center justify-center gap-2 py-24 text-slate-500">
        <Loader2 className="size-5 animate-spin" />
        <span className="text-sm">Memuat data klien retainer...</span>
      </div>
    )
  }

  if (
    retainerClientsQuery.isError ||
    quotationsQuery.isError ||
    projectsQuery.isError
  ) {
    return (
      <Card className="border border-rose-200 bg-white">
        <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
          <p className="text-sm font-semibold text-slate-900">
            Gagal memuat data repeat order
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
                retainerClientsQuery.refetch(),
                quotationsQuery.refetch(),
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

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-2">
        <Link
          to="/sales"
          className="inline-flex w-fit items-center gap-1 text-xs font-semibold text-slate-500 hover:text-indigo-600"
        >
          <ArrowLeft className="size-3.5" />
          Kembali ke Dashboard Sales
        </Link>
        <div className="flex flex-col gap-1">
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-slate-900">
            <Zap className="size-6 text-indigo-600" />
            Repeat Order Cepat
          </h1>
          <p className="text-sm text-slate-500">
            Khusus klien retainer — ajukan SPK ulang dalam 2 langkah tanpa
            membuat quotation baru.
          </p>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <Card className="border border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-slate-900">
              Langkah 1 — Klien &amp; Tarif Kontrak Terakhir
            </CardTitle>
            <CardDescription className="text-xs">
              Tarif kontrak terakhir otomatis terisi dari proyek atau quotation
              sebelumnya.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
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
                <SelectTrigger className="w-full bg-white">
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
              {retainerClients.length === 0 ? (
                <p className="text-[11px] font-semibold text-amber-600">
                  Belum ada klien retainer. Tambahkan atau ubah tipe klien di
                  Master Klien.
                </p>
              ) : null}
            </div>

            {selectedClient && reference ? (
              <div className="flex flex-col gap-3 rounded-xl border border-indigo-200 bg-indigo-50/70 p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-col gap-0.5">
                    <span className="inline-flex w-fit items-center gap-1 rounded-full border border-indigo-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
                      <BadgeCheck className="size-3" />
                      RETAINER
                    </span>
                    <span className="text-sm font-semibold text-slate-900">
                      {selectedClient.companyName}
                    </span>
                    <span className="text-[11px] text-slate-600">
                      {selectedClient.address ?? 'Alamat belum diisi'}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-lg border border-slate-200 bg-white p-2.5">
                    <span className="block text-[10px] font-semibold text-slate-400 uppercase">
                      Kontrak Terakhir
                    </span>
                    <span className="block font-mono text-xs font-semibold text-indigo-600">
                      {reference.lastContract?.contractNumber ?? '-'}
                    </span>
                    <span className="block text-[11px] text-slate-500">
                      {reference.lastContract
                        ? formatDate(reference.lastContract.createdAt)
                        : 'Belum ada kontrak'}
                    </span>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-white p-2.5">
                    <span className="block text-[10px] font-semibold text-slate-400 uppercase">
                      Tarif Kontrak Terakhir
                    </span>
                    <span className="block text-sm font-bold tabular-nums text-indigo-700">
                      {formatCurrency(reference.lastValue)}
                    </span>
                    <span className="block text-[11px] text-slate-500">
                      {reference.lastQuotation
                        ? `Ref ${reference.lastQuotation.quotationCode}`
                        : 'Belum ada quotation'}
                    </span>
                  </div>
                </div>

                {reference.lastProject ? (
                  <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white p-2.5 text-xs">
                    <div className="flex min-w-0 flex-col">
                      <span className="font-mono text-[11px] font-semibold text-indigo-600">
                        {reference.lastProject.projectCode}
                      </span>
                      <span className="truncate text-slate-600">
                        {reference.lastProject.title}
                      </span>
                    </div>
                    <span className="shrink-0 text-[11px] text-slate-500">
                      Progres {reference.lastProject.progressPercent}%
                    </span>
                  </div>
                ) : null}
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card className="border border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-slate-900">
              Langkah 2 — Lengkapi Detail Pekerjaan
            </CardTitle>
            <CardDescription className="text-xs">
              SPK akan diajukan ke Owner dengan status PENDING_APPROVAL.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="repeat-title" className="text-xs font-semibold">
                Judul Proyek / SPK <span className="text-rose-600">*</span>
              </Label>
              <Input
                id="repeat-title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Contoh: Maintenance Chiller Gedung B"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label
                  htmlFor="repeat-value"
                  className="text-xs font-semibold"
                >
                  Nilai Kontrak (Rp) <span className="text-rose-600">*</span>
                </Label>
                <Input
                  id="repeat-value"
                  type="number"
                  min={0}
                  step={1000}
                  value={contractValue}
                  onChange={(event) => setContractValue(event.target.value)}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label
                  htmlFor="repeat-estimate"
                  className="text-xs font-semibold"
                >
                  Estimasi Biaya Operasional (Rp)
                </Label>
                <Input
                  id="repeat-estimate"
                  type="number"
                  min={0}
                  step={1000}
                  value={estimatedCost}
                  onChange={(event) => setEstimatedCost(event.target.value)}
                  placeholder="50000000"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="repeat-location" className="text-xs font-semibold">
                Lokasi Pekerjaan
              </Label>
              <Textarea
                id="repeat-location"
                rows={2}
                value={locationAddress}
                onChange={(event) => setLocationAddress(event.target.value)}
                placeholder="Alamat lokasi pekerjaan"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="repeat-deadline" className="text-xs font-semibold">
                Deadline Pekerjaan
              </Label>
              <Input
                id="repeat-deadline"
                type="date"
                value={deadline}
                onChange={(event) => setDeadline(event.target.value)}
              />
            </div>

            {formError ? (
              <p className="text-[11px] font-semibold text-rose-600">
                {formError}
              </p>
            ) : null}

            <Button
              type="button"
              className="h-11 w-full gap-2 bg-indigo-600 hover:bg-indigo-700"
              disabled={createProjectMutation.isPending}
              onClick={handleSubmit}
            >
              <Zap className="size-4" />
              {createProjectMutation.isPending
                ? 'Mengajukan...'
                : 'Ajukan SPK Sekarang'}
            </Button>
            {user ? (
              <p className="text-center text-[11px] text-slate-400">
                Diajukan sebagai {user.fullName} ({user.email})
              </p>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
