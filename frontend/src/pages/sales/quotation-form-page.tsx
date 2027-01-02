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
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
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
  const [searchParams] = useSearchParams()
  const clientsQuery = useClients()
  const createQuotationMutation = useCreateQuotation()

  const clients = clientsQuery.data ?? []

  const [clientId, setClientId] = useState(
    () => searchParams.get('clientId') ?? '',
  )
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
      <div className="bento-glass flex items-center justify-center gap-2.5 rounded-3xl py-24 text-ink-secondary">
        <Loader2 className="size-5 animate-spin text-brand-cyan" />
        <span className="text-sm font-semibold">Memuat daftar klien...</span>
      </div>
    )
  }

  if (clientsQuery.isError) {
    return (
      <Card className="border-rose-200/90">
        <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
          <p className="text-sm font-bold text-ink-primary">
            Gagal memuat data klien
          </p>
          <p className="text-xs text-ink-secondary">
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
      <header className="bento-glass flex flex-wrap items-center justify-between gap-4 rounded-3xl px-5 py-4">
        <div className="flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/sales/quotations"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white/90 px-3.5 py-1.5 text-xs font-bold text-ink-secondary transition-colors hover:border-brand-cyan/40 hover:text-brand-cyan"
            >
              <ArrowLeft className="size-3.5" />
              Kembali ke Quotation
            </Link>
            <h1 className="text-xl font-extrabold tracking-tight text-ink-primary sm:text-2xl">
              Susun Penawaran &amp; RAB/BOQ Baru
            </h1>
          </div>
          <p className="text-xs text-ink-secondary">
            Susun rincian Jasa &amp; Material MEP/HVAC dengan kalkulasi PPN 11%
            otomatis. Kode QT-YYYY-XXX dibuat otomatis sebagai Draft.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={createQuotationMutation.isPending}
            onClick={() => navigate('/sales/quotations')}
          >
            Batal
          </Button>
          <Button
            type="button"
            size="sm"
            className="gap-1.5"
            disabled={createQuotationMutation.isPending}
            onClick={handleSubmit}
          >
            {createQuotationMutation.isPending ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <FileText className="size-3.5" />
            )}
            Simpan Draft
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_390px]">
        {/* Left panel: Client identity, service type, scope & RAB items */}
        <div className="flex min-w-0 flex-col gap-5">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="size-4 text-brand-cyan" />
                Informasi Penawaran &amp; Layanan
              </CardTitle>
              <CardDescription>
                Tentukan klien tujuan, kategori layanan MEP/HVAC, dan lingkup
                pekerjaan utama.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs font-bold text-ink-secondary">
                  Pilih Klien B2B <span className="text-sem-danger">*</span>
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
                    className="h-11 w-full rounded-2xl bg-white/95"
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
                  <div className="rounded-2xl border border-sky-200/80 bg-sky-50/75 px-3.5 py-2.5 text-xs text-ink-secondary">
                    <span className="font-bold text-ink-primary">
                      PIC: {selectedClient.contactPerson}
                    </span>{' '}
                    • <span className="font-mono">{selectedClient.phone}</span>
                    {selectedClient.address ? (
                      <p className="mt-0.5 text-[11px] text-ink-muted">
                        {selectedClient.address}
                      </p>
                    ) : null}
                  </div>
                ) : null}
              </div>

              <div className="flex flex-col gap-1.5">
                <Label className="text-xs font-bold text-ink-secondary">
                  Tipe Layanan MEP / HVAC{' '}
                  <span className="text-sem-danger">*</span>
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
                          'flex items-start gap-3 rounded-2xl border p-3.5 text-left transition-all',
                          active
                            ? 'border-brand-cyan/60 bg-sky-50/90 shadow-xs ring-1 ring-brand-cyan/30'
                            : 'border-slate-200/90 bg-white/85 hover:border-sky-200',
                        )}
                      >
                        <span
                          className={cn(
                            'mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-xl',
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
                        <span className="flex flex-col gap-0.5">
                          <span className="text-xs font-bold text-ink-primary">
                            {SERVICE_TYPE_LABELS[option.value]}
                          </span>
                          <span className="text-[11px] text-ink-secondary">
                            {option.desc}
                          </span>
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="qt-title"
                    className="text-xs font-bold text-ink-secondary"
                  >
                    Judul Penawaran <span className="text-sem-danger">*</span>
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
                    className="h-11 rounded-2xl bg-white/95"
                  />
                  <FieldError message={errors.title} />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="qt-valid-until"
                    className="text-xs font-bold text-ink-secondary"
                  >
                    Berlaku Hingga
                  </Label>
                  <DatePresetInput
                    id="qt-valid-until"
                    value={validUntil}
                    onChange={setValidUntil}
                    presets={VALID_UNTIL_PRESETS}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label
                  htmlFor="qt-scope"
                  className="text-xs font-bold text-ink-secondary"
                >
                  Lingkup Pekerjaan <span className="text-sem-danger">*</span>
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
                  className="rounded-2xl bg-white/95"
                />
                <FieldError message={errors.scopeOfWork} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex flex-col gap-3">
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
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <Card className="border-t-4 border-t-brand-cyan py-0">
            <CardHeader className="border-b border-slate-200/70 bg-white/55 p-5">
              <CardTitle className="flex items-center gap-2">
                <Calculator className="size-4 text-brand-cyan" />
                Ringkasan Nilai Penawaran
              </CardTitle>
              <CardDescription>
                Otomatis terhitung dari rincian item RAB &amp; pengaturan PPN.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4 p-5">
              <div className="flex flex-col gap-2.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-ink-secondary">
                    Total Jasa Teknisi
                  </span>
                  <span className="font-mono font-bold text-ink-primary tabular-nums">
                    {formatCurrency(financials.subtotalJasa)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-ink-secondary">
                    Total Material / Unit
                  </span>
                  <span className="font-mono font-bold text-ink-primary tabular-nums">
                    {formatCurrency(financials.subtotalMaterial)}
                  </span>
                </div>
                <Separator className="my-0.5 bg-slate-200/80" />
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="font-bold text-ink-primary">
                    Subtotal (DPP)
                  </span>
                  <span className="font-mono font-extrabold text-ink-primary tabular-nums">
                    {formatCurrency(financials.subtotal)}
                  </span>
                </div>
              </div>

              {/* PPN 11% Toggle */}
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white/85 p-3.5">
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs font-bold text-ink-primary">
                    Sertakan PPN 11% (Faktur Pajak)
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-ink-secondary tabular-nums">
                    {includePpn
                      ? formatCurrency(financials.taxAmount)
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
                    'relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-2 focus-visible:outline-brand-cyan',
                    includePpn ? 'brand-grad' : 'bg-slate-300',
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
                <span className="font-medium text-ink-secondary">
                  PPN ({financials.taxRate}%)
                </span>
                <span className="font-mono font-bold text-ink-primary tabular-nums">
                  {formatCurrency(financials.taxAmount)}
                </span>
              </div>

              <div className="rounded-2xl border border-sky-200/90 bg-sky-50/90 p-4">
                <span className="block text-xs font-bold text-sky-900">
                  Total Penawaran
                </span>
                <span className="mt-1 block font-mono text-2xl font-extrabold text-brand-cyan tabular-nums">
                  {formatCurrency(financials.grandTotal)}
                </span>
                <span className="mt-1 block text-[11px] font-semibold text-sky-900/80">
                  {items.length} baris RAB • {SERVICE_TYPE_LABELS[serviceType]}
                </span>
              </div>

              <FieldError message={errors.submit} />

              <div className="flex flex-col gap-2 pt-1">
                <Button
                  type="button"
                  className="h-11 w-full gap-2 font-bold"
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
                  className="h-10 w-full"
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
