import {
  ArrowLeft,
  Building2,
  Calculator,
  Check,
  FileText,
  Loader2,
  RefreshCw,
  Wrench,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { DatePresetInput } from '@/components/forms/date-preset-input'
import { FieldError } from '@/components/forms/field-error'
import {
  computeRabLineTotal,
  createEmptyRabItem,
  getSampleRabItems,
  RabItemsBuilder,
  type RabItemDraft,
} from '@/components/sales/rab-items-builder'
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
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import { useClients, useCreateQuotation } from '@/hooks/use-sales'
import { getApiErrorMessage } from '@/lib/api'
import { formatCurrency } from '@/lib/format'
import { CLIENT_TYPE_LABELS, SERVICE_TYPE_LABELS } from '@/lib/status'
import { cn } from '@/lib/utils'
import type { ServiceType } from '@/types/contracts'

interface FormFieldErrors {
  clientId?: string
  title?: string
  scopeOfWork?: string
  items?: string
  submit?: string
}

const VALID_UNTIL_PRESETS = [
  { label: '+7 hr', daysFromToday: 7 },
  { label: '+14 hr', daysFromToday: 14 },
  { label: '+30 hr', daysFromToday: 30 },
  { label: '+60 hr', daysFromToday: 60 },
]

function getDefaultValidUntil(): string {
  const date = new Date()
  date.setDate(date.getDate() + 14)
  const offset = date.getTimezoneOffset()
  return new Date(date.getTime() - offset * 60_000).toISOString().slice(0, 10)
}

export function QuotationFormPage() {
  const navigate = useNavigate()
  const clientsQuery = useClients()
  const createQuotationMutation = useCreateQuotation()

  const clients = clientsQuery.data ?? []

  const [clientId, setClientId] = useState('')
  const [serviceType, setServiceType] = useState<ServiceType>('INSTALLATION')
  const [title, setTitle] = useState('')
  const [scopeOfWork, setScopeOfWork] = useState('')
  const [validUntil, setValidUntil] = useState(getDefaultValidUntil)
  const [includePpn, setIncludePpn] = useState(true)
  const [items, setItems] = useState<RabItemDraft[]>(() =>
    getSampleRabItems('INSTALLATION'),
  )
  const [itemsTouched, setItemsTouched] = useState(false)
  const [errors, setErrors] = useState<FormFieldErrors>({})

  const clientItems = useMemo(() => {
    const map: Record<string, string> = {}
    for (const client of clients) {
      map[client.id] =
        `${client.companyName} (${CLIENT_TYPE_LABELS[client.type]})`
    }
    return map
  }, [clients])

  const selectedClient =
    clients.find((client) => client.id === clientId) ?? null

  const financials = useMemo(() => {
    let subtotalJasa = 0
    let subtotalMaterial = 0
    for (const item of items) {
      const lineTotal = computeRabLineTotal(item)
      if (item.category === 'JASA') {
        subtotalJasa += lineTotal
      } else {
        subtotalMaterial += lineTotal
      }
    }
    const subtotal = subtotalJasa + subtotalMaterial
    const taxRate = includePpn ? 11 : 0
    const taxAmount = Math.round(subtotal * (taxRate / 100))
    const grandTotal = subtotal + taxAmount
    return {
      subtotalJasa,
      subtotalMaterial,
      subtotal,
      taxRate,
      taxAmount,
      grandTotal,
    }
  }, [items, includePpn])

  const handleChangeServiceType = (nextType: ServiceType) => {
    setServiceType(nextType)
    if (!itemsTouched) {
      setItems(getSampleRabItems(nextType))
    }
  }

  const handleItemsChange = (nextItems: RabItemDraft[]) => {
    setItemsTouched(true)
    setItems(nextItems)
    if (errors.items) {
      setErrors((prev) => ({ ...prev, items: undefined }))
    }
  }

  const validate = (): FormFieldErrors => {
    const next: FormFieldErrors = {}
    if (!clientId) {
      next.clientId = 'Pilih klien terlebih dahulu.'
    }
    if (title.trim().length < 3) {
      next.title = 'Judul penawaran wajib diisi minimal 3 karakter.'
    }
    if (scopeOfWork.trim().length < 5) {
      next.scopeOfWork = 'Lingkup pekerjaan wajib diisi minimal 5 karakter.'
    }
    if (items.length === 0) {
      next.items = 'Tambahkan minimal 1 baris item RAB.'
    } else {
      const invalidIndex = items.findIndex(
        (item) =>
          !item.description.trim() ||
          !Number.isFinite(item.quantity) ||
          item.quantity <= 0 ||
          item.unitPrice === null ||
          !Number.isFinite(item.unitPrice) ||
          item.unitPrice <= 0,
      )
      if (invalidIndex !== -1) {
        next.items = `Lengkapi deskripsi, qty (> 0), dan harga satuan (> Rp 0) pada baris RAB #${invalidIndex + 1}.`
      }
    }
    return next
  }

  const handleSubmit = () => {
    const nextErrors = validate()
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      toast.error('Periksa kembali isian formulir quotation & RAB.')
      return
    }

    setErrors({})
    createQuotationMutation.mutate(
      {
        clientId,
        serviceType,
        title: title.trim(),
        scopeOfWork: scopeOfWork.trim(),
        taxRate: financials.taxRate,
        items: items.map((item) => ({
          category: item.category,
          description: item.description.trim(),
          quantity: item.quantity,
          unit: item.unit,
          unitPrice: item.unitPrice ?? 0,
        })),
        totalAmount: financials.grandTotal,
        validUntil: validUntil || undefined,
      },
      {
        onSuccess: (quotation) => {
          toast.success(
            `Quotation ${quotation.quotationCode} tersimpan sebagai Draft`,
          )
          navigate(`/sales/quotations/${quotation.id}`)
        },
        onError: (error) => {
          const message = getApiErrorMessage(
            error,
            'Gagal menyimpan quotation.',
          )
          setErrors({ submit: message })
          toast.error(message)
        },
      },
    )
  }

  if (clientsQuery.isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 py-24 text-slate-500">
        <Loader2 className="size-5 animate-spin" />
        <span className="text-sm">Memuat daftar klien...</span>
      </div>
    )
  }

  if (clientsQuery.isError) {
    return (
      <Card className="border border-rose-200 bg-white">
        <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
          <p className="text-sm font-semibold text-slate-900">
            Gagal memuat data klien
          </p>
          <p className="text-xs text-slate-500">
            Terjadi kendala koneksi ke server. Silakan coba lagi.
          </p>
          <Button
            type="button"
            variant="outline"
            className="gap-2"
            onClick={() => void clientsQuery.refetch()}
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
          to="/sales/quotations"
          className="inline-flex w-fit items-center gap-1 text-xs font-semibold text-slate-500 hover:text-sky-700"
        >
          <ArrowLeft className="size-3.5" />
          Kembali ke Daftar Quotation
        </Link>
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Buat Quotation &amp; RAB Baru
            </h1>
            <p className="text-sm text-slate-500">
              Susun rincian Jasa &amp; Material MEP/HVAC dengan kalkulasi PPN
              11% otomatis. Kode QT-YYYY-XXX dibuat otomatis sebagai Draft.
            </p>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_390px]">
        {/* Left panel: Client identity, service type, scope & RAB items */}
        <div className="flex min-w-0 flex-col gap-5">
          <Card className="border border-slate-200 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base font-semibold text-slate-900">
                <Building2 className="size-4 text-sky-700" />
                Identitas Klien &amp; Layanan
              </CardTitle>
              <CardDescription className="text-xs">
                Tentukan klien tujuan, kategori layanan MEP/HVAC, dan lingkup
                pekerjaan utama.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs font-semibold">
                  Pilih Klien <span className="text-rose-600">*</span>
                </Label>
                <Select
                  items={clientItems}
                  value={clientId || null}
                  onValueChange={(value) => {
                    const nextId = typeof value === 'string' ? value : ''
                    setClientId(nextId)
                    if (errors.clientId) {
                      setErrors((prev) => ({ ...prev, clientId: undefined }))
                    }
                  }}
                >
                  <SelectTrigger
                    aria-invalid={Boolean(errors.clientId)}
                    className="h-10 w-full bg-white"
                  >
                    <SelectValue placeholder="Pilih klien perusahaan" />
                  </SelectTrigger>
                  <SelectContent>
                    {clients.map((client) => (
                      <SelectItem key={client.id} value={client.id}>
                        {client.companyName} ({CLIENT_TYPE_LABELS[client.type]})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FieldError message={errors.clientId} />
                {selectedClient ? (
                  <div className="rounded-lg border border-sky-200 bg-sky-50/70 px-3 py-2 text-xs text-slate-700">
                    <span className="font-semibold text-slate-900">
                      PIC: {selectedClient.contactPerson}
                    </span>{' '}
                    • {selectedClient.phone}
                    {selectedClient.address ? (
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {selectedClient.address}
                      </p>
                    ) : null}
                  </div>
                ) : null}
              </div>

              <div className="flex flex-col gap-1.5">
                <Label className="text-xs font-semibold">
                  Tipe Layanan MEP / HVAC{' '}
                  <span className="text-rose-600">*</span>
                </Label>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {(
                    [
                      {
                        value: 'INSTALLATION' as const,
                        desc: 'Pengadaan unit, pemipaan, panel & commissioning baru',
                      },
                      {
                        value: 'PREVENTIVE_MAINTENANCE' as const,
                        desc: 'Kontrak servis berkala, descaling, & inspeksi rutin',
                      },
                    ] as const
                  ).map((option) => {
                    const active = serviceType === option.value
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => handleChangeServiceType(option.value)}
                        className={cn(
                          'flex items-start gap-2.5 rounded-xl border p-3 text-left transition-colors',
                          active
                            ? 'border-sky-600 bg-sky-50/80 ring-1 ring-sky-600/30'
                            : 'border-slate-200 bg-white hover:border-slate-300',
                        )}
                      >
                        <span
                          className={cn(
                            'mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md',
                            active
                              ? 'bg-sky-700 text-white'
                              : 'bg-slate-100 text-slate-500',
                          )}
                        >
                          {active ? (
                            <Check className="size-3.5" />
                          ) : (
                            <Wrench className="size-3.5" />
                          )}
                        </span>
                        <span className="flex flex-col gap-0.5">
                          <span className="text-xs font-semibold text-slate-900">
                            {SERVICE_TYPE_LABELS[option.value]}
                          </span>
                          <span className="text-[11px] text-slate-500">
                            {option.desc}
                          </span>
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="qt-title" className="text-xs font-semibold">
                  Judul Penawaran <span className="text-rose-600">*</span>
                </Label>
                <Input
                  id="qt-title"
                  value={title}
                  aria-invalid={Boolean(errors.title)}
                  onChange={(event) => {
                    setTitle(event.target.value)
                    if (errors.title) {
                      setErrors((prev) => ({ ...prev, title: undefined }))
                    }
                  }}
                  placeholder={
                    serviceType === 'PREVENTIVE_MAINTENANCE'
                      ? 'Contoh: Kontrak Preventive Maintenance Chiller & AHU 12 Bulan'
                      : 'Contoh: Pengadaan & Instalasi VRV System Gedung Kantor Lt. 1–4'
                  }
                  className="h-10"
                />
                <FieldError message={errors.title} />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="qt-scope" className="text-xs font-semibold">
                  Lingkup Pekerjaan <span className="text-rose-600">*</span>
                </Label>
                <Textarea
                  id="qt-scope"
                  rows={4}
                  value={scopeOfWork}
                  aria-invalid={Boolean(errors.scopeOfWork)}
                  onChange={(event) => {
                    setScopeOfWork(event.target.value)
                    if (errors.scopeOfWork) {
                      setErrors((prev) => ({ ...prev, scopeOfWork: undefined }))
                    }
                  }}
                  placeholder="Tuliskan rincian lingkup pekerjaan, spesifikasi teknis, dan deliverable per baris..."
                />
                <FieldError message={errors.scopeOfWork} />
              </div>

              <div className="flex flex-col gap-1.5 sm:max-w-xs">
                <Label
                  htmlFor="qt-valid-until"
                  className="text-xs font-semibold"
                >
                  Berlaku Sampai
                </Label>
                <DatePresetInput
                  id="qt-valid-until"
                  value={validUntil}
                  onChange={setValidUntil}
                  presets={VALID_UNTIL_PRESETS}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border border-slate-200 shadow-sm">
            <CardContent className="flex flex-col gap-3 pt-5">
              <RabItemsBuilder
                items={items}
                serviceType={serviceType}
                onChange={handleItemsChange}
                disabled={createQuotationMutation.isPending}
              />
              <FieldError message={errors.items} />
              {items.length === 0 ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-fit"
                  onClick={() => handleItemsChange([createEmptyRabItem()])}
                >
                  + Tambah Baris Kosong
                </Button>
              ) : null}
            </CardContent>
          </Card>
        </div>

        {/* Right sticky panel: Live Commercial Summary */}
        <aside className="lg:sticky lg:top-20 lg:self-start">
          <Card className="border border-slate-200 shadow-sm">
            <CardHeader className="border-b border-slate-100 bg-slate-50/70">
              <CardTitle className="flex items-center gap-2 text-base font-semibold text-slate-900">
                <Calculator className="size-4 text-sky-700" />
                Ringkasan Komersial (Live)
              </CardTitle>
              <CardDescription className="text-xs">
                Otomatis terhitung dari rincian item RAB &amp; pengaturan PPN.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4 pt-4">
              <div className="flex flex-col gap-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500">Subtotal Jasa Teknisi</span>
                  <span className="font-semibold tabular-nums text-slate-800">
                    {formatCurrency(financials.subtotalJasa)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500">
                    Subtotal Material / Unit
                  </span>
                  <span className="font-semibold tabular-nums text-slate-800">
                    {formatCurrency(financials.subtotalMaterial)}
                  </span>
                </div>
                <Separator className="my-1" />
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="font-semibold text-slate-700">
                    Subtotal (DPP)
                  </span>
                  <span className="font-bold tabular-nums text-slate-900">
                    {formatCurrency(financials.subtotal)}
                  </span>
                </div>
              </div>

              {/* PPN 11% Toggle */}
              <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs font-semibold text-slate-900">
                    PPN 11% (Faktur Pajak)
                  </span>
                  <span className="text-[11px] text-slate-500">
                    {includePpn
                      ? 'PPN 11% ditambahkan ke Grand Total'
                      : 'Non-PPN (0%)'}
                  </span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={includePpn}
                  aria-label="Aktifkan PPN 11%"
                  onClick={() => setIncludePpn((prev) => !prev)}
                  className={cn(
                    'relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-2 focus-visible:outline-sky-600',
                    includePpn ? 'bg-sky-700' : 'bg-slate-300',
                  )}
                >
                  <span
                    className={cn(
                      'pointer-events-none block size-5 rounded-full bg-white shadow-sm transition-transform',
                      includePpn ? 'translate-x-5' : 'translate-x-0',
                    )}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-slate-600">
                  PPN ({financials.taxRate}%)
                </span>
                <span className="font-semibold tabular-nums text-slate-800">
                  {formatCurrency(financials.taxAmount)}
                </span>
              </div>

              <div className="rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-3">
                <span className="block text-[10px] font-semibold tracking-wide text-sky-700 uppercase">
                  Grand Total Penawaran
                </span>
                <span className="block text-2xl font-bold tabular-nums text-sky-900">
                  {formatCurrency(financials.grandTotal)}
                </span>
                <span className="mt-0.5 block text-[11px] text-sky-800/80">
                  {items.length} baris RAB • {SERVICE_TYPE_LABELS[serviceType]}
                </span>
              </div>

              <FieldError message={errors.submit} />

              <div className="flex flex-col gap-2 pt-1">
                <Button
                  type="button"
                  className="h-10 w-full gap-2 bg-sky-700 font-semibold text-white hover:bg-sky-800"
                  disabled={createQuotationMutation.isPending}
                  onClick={handleSubmit}
                >
                  {createQuotationMutation.isPending ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <FileText className="size-4" />
                  )}
                  {createQuotationMutation.isPending
                    ? 'Menyimpan Draft...'
                    : 'Simpan Draft Quotation'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="h-9 w-full"
                  disabled={createQuotationMutation.isPending}
                  onClick={() => navigate('/sales/quotations')}
                >
                  Batal
                </Button>
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  )
}
