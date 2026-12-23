import {
  Briefcase,
  CalendarDays,
  Loader2,
  MapPin,
  RefreshCw,
  Send,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { LocationPickerMap } from '@/components/sales/location-picker-map'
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
import { useClients, useCreateProject, useQuotations } from '@/hooks/use-sales'
import { getApiErrorMessage } from '@/lib/api'
import { formatCurrency, formatDate } from '@/lib/format'
import {
  CONTRACT_STATUS_BADGES,
  CONTRACT_STATUS_LABELS,
  PROJECT_STATUS_BADGES,
  PROJECT_STATUS_LABELS,
} from '@/lib/status'
import { cn } from '@/lib/utils'
import type { CreateProjectPayload } from '@/types/sales'

const DEFAULT_LATITUDE = '-5.147700'
const DEFAULT_LONGITUDE = '119.432700'

type SpkSource = 'contract' | 'retainer'

export function SpkPage() {
  const [searchParams] = useSearchParams()
  const contractsQuery = useContracts()
  const projectsQuery = useProjects()
  const quotationsQuery = useQuotations()
  const retainerClientsQuery = useClients('RETAINER')
  const createProjectMutation = useCreateProject()

  const contracts = contractsQuery.data ?? []
  const projects = projectsQuery.data ?? []
  const quotations = quotationsQuery.data ?? []
  const retainerClients = retainerClientsQuery.data ?? []

  const [formOpen, setFormOpen] = useState(
    Boolean(searchParams.get('contractId') || searchParams.get('clientId')),
  )
  const [source, setSource] = useState<SpkSource>(
    searchParams.get('clientId') ? 'retainer' : 'contract',
  )
  const [contractId, setContractId] = useState(
    searchParams.get('contractId') ?? '',
  )
  const [clientId, setClientId] = useState(searchParams.get('clientId') ?? '')

  const [title, setTitle] = useState('')
  const [contractValue, setContractValue] = useState('')
  const [estimatedCost, setEstimatedCost] = useState('')
  const [locationAddress, setLocationAddress] = useState('')
  const [province, setProvince] = useState('Sulawesi Selatan')
  const [city, setCity] = useState('Kota Makassar')
  const [latitude, setLatitude] = useState(DEFAULT_LATITUDE)
  const [longitude, setLongitude] = useState(DEFAULT_LONGITUDE)
  const [startDate, setStartDate] = useState('')
  const [deadline, setDeadline] = useState('')
  const [formError, setFormError] = useState<string | null>(null)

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

  const clientItems = useMemo(() => {
    const items: Record<string, string> = {}
    for (const client of retainerClients) {
      items[client.id] = `${client.companyName} — ${client.contactPerson}`
    }
    return items
  }, [retainerClients])

  const selectedContract = signedContracts.find(
    (contract) => contract.id === contractId,
  )

  const selectedClient = retainerClients.find(
    (client) => client.id === clientId,
  )

  const retainerReference = useMemo(() => {
    if (!clientId) {
      return null
    }
    const clientProjects = projects
      .filter((project) => project.clientId === clientId)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
    const clientQuotations = quotations
      .filter((quotation) => quotation.clientId === clientId)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
    const lastProject = clientProjects[0] ?? null
    const lastQuotation = clientQuotations[0] ?? null
    const lastValue =
      lastProject?.contractValue ?? lastQuotation?.totalAmount ?? 0
    return { lastProject, lastQuotation, lastValue }
  }, [clientId, projects, quotations])

  const handleSelectContract = (value: string) => {
    setContractId(value)
    setFormError(null)
    const contract = signedContracts.find((item) => item.id === value)
    if (contract) {
      setTitle(contract.quotation.title)
    }
  }

  const handleSelectClient = (value: string) => {
    setClientId(value)
    setFormError(null)
    const clientProjects = projects
      .filter((project) => project.clientId === value)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
    const clientQuotations = quotations
      .filter((quotation) => quotation.clientId === value)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
    const lastValue =
      clientProjects[0]?.contractValue ?? clientQuotations[0]?.totalAmount ?? 0
    setContractValue(lastValue > 0 ? String(lastValue) : '')
    if (clientProjects[0]?.title) {
      setTitle(clientProjects[0].title)
    }
  }

  const resetForm = () => {
    setTitle('')
    setContractValue('')
    setEstimatedCost('')
    setLocationAddress('')
    setProvince('Sulawesi Selatan')
    setCity('Kota Makassar')
    setLatitude(DEFAULT_LATITUDE)
    setLongitude(DEFAULT_LONGITUDE)
    setStartDate('')
    setDeadline('')
    setFormError(null)
  }

  const handleSubmit = () => {
    if (!title.trim()) {
      setFormError('Judul proyek wajib diisi.')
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

    const payload: CreateProjectPayload = {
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

    if (source === 'contract') {
      if (!contractId) {
        setFormError('Pilih kontrak berstatus SIGNED terlebih dahulu.')
        return
      }
      payload.contractId = contractId
    } else {
      if (!clientId) {
        setFormError('Pilih klien retainer terlebih dahulu.')
        return
      }
      const value = Number(contractValue)
      if (!Number.isFinite(value) || value <= 0) {
        setFormError('Nilai kontrak wajib diisi dan lebih dari 0.')
        return
      }
      payload.clientId = clientId
      payload.contractValue = value
    }

    setFormError(null)
    createProjectMutation.mutate(payload, {
      onSuccess: (project) => {
        toast.success(`SPK ${project.projectCode} diajukan ke Owner`)
        resetForm()
        setFormOpen(false)
        if (source === 'contract') {
          setContractId('')
        }
      },
      onError: (error) => setFormError(getApiErrorMessage(error)),
    })
  }

  const sortedProjects = useMemo(
    () =>
      [...projects].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      ),
    [projects],
  )

  const isLoading =
    contractsQuery.isLoading ||
    projectsQuery.isLoading ||
    retainerClientsQuery.isLoading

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

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Ajukan SPK &amp; Daftar SPK Saya
          </h1>
          <p className="text-sm text-slate-500">
            Ajukan SPK dari kontrak SIGNED atau klien retainer, lalu pantau
            approval Owner.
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
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedProjects.map((project) => (
                    <TableRow key={project.id}>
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
                        <div className="flex max-w-[180px] flex-col">
                          <span className="truncate text-xs font-semibold text-slate-900">
                            {project.client.companyName}
                          </span>
                          <span className="truncate text-[11px] text-slate-500">
                            {project.title}
                          </span>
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
                        <span
                          className={cn(
                            'rounded-full border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap',
                            PROJECT_STATUS_BADGES[project.status],
                          )}
                        >
                          {PROJECT_STATUS_LABELS[project.status]}
                        </span>
                      </TableCell>
                      <TableCell className="text-right text-xs font-semibold whitespace-nowrap tabular-nums text-slate-900">
                        {formatCurrency(project.contractValue)}
                      </TableCell>
                    </TableRow>
                  ))}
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

            {source === 'contract' ? (
              <div className="flex flex-col gap-2">
                <Label className="text-xs font-semibold">
                  Pilih Kontrak (Status SIGNED){' '}
                  <span className="text-rose-600">*</span>
                </Label>
                <Select
                  items={contractItems}
                  value={contractId || null}
                  onValueChange={(value) =>
                    handleSelectContract(typeof value === 'string' ? value : '')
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
                    Belum ada kontrak SIGNED yang siap diajukan. Unggah dokumen
                    bertanda tangan di halaman Kontrak terlebih dahulu.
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
            ) : (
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
                    Belum ada klien bertipe RETAINER. Klien RETAINER hanya dapat
                    dibuat oleh Owner.
                  </p>
                ) : null}

                {selectedClient && retainerReference ? (
                  <div className="grid grid-cols-2 gap-2 rounded-lg border border-indigo-200 bg-indigo-50 p-3 text-xs">
                    <div>
                      <span className="block text-[10px] font-semibold text-indigo-500 uppercase">
                        Klien
                      </span>
                      <span className="font-semibold text-slate-900">
                        {selectedClient.companyName}
                      </span>
                      <span className="block text-[11px] text-slate-600">
                        {selectedClient.contactPerson} • {selectedClient.phone}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] font-semibold text-indigo-500 uppercase">
                        Tarif / Nilai Terakhir
                      </span>
                      <span className="font-semibold tabular-nums text-slate-900">
                        {formatCurrency(retainerReference.lastValue)}
                      </span>
                      <span className="block text-[11px] text-slate-600">
                        {retainerReference.lastQuotation
                          ? `Ref ${retainerReference.lastQuotation.quotationCode}`
                          : 'Belum ada quotation'}
                      </span>
                    </div>
                  </div>
                ) : null}
              </div>
            )}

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

            {source === 'retainer' ? (
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="spk-value" className="text-xs font-semibold">
                  Nilai Kontrak (Rp) <span className="text-rose-600">*</span>
                </Label>
                <Input
                  id="spk-value"
                  type="number"
                  min={0}
                  step={1000}
                  value={contractValue}
                  onChange={(event) => setContractValue(event.target.value)}
                  placeholder="210000000"
                />
              </div>
            ) : null}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="spk-estimate" className="text-xs font-semibold">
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
                <Label htmlFor="spk-deadline" className="text-xs font-semibold">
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
                <Label htmlFor="spk-start" className="text-xs font-semibold">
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
                <Label htmlFor="spk-address" className="text-xs font-semibold">
                  Alamat Lokasi Pekerjaan
                </Label>
                <Textarea
                  id="spk-address"
                  rows={2}
                  value={locationAddress}
                  onChange={(event) => setLocationAddress(event.target.value)}
                  placeholder="Nama gedung, jalan, kelurahan..."
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="spk-province" className="text-xs font-semibold">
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
                  placeholder="-5.147700"
                />
                <Input
                  aria-label="Longitude"
                  value={longitude}
                  onChange={(event) => setLongitude(event.target.value)}
                  placeholder="119.432700"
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
              onClick={handleSubmit}
            >
              <Send className="size-4" />
              {createProjectMutation.isPending
                ? 'Mengajukan...'
                : 'Ajukan SPK ke Owner'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
