import {
  Building2,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  UserRound,
  Zap,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { FieldError } from '@/components/forms/field-error'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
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
  SheetFooter,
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
import { useProjects } from '@/hooks/use-approval-center'
import { useClients, useCreateClient, useQuotations } from '@/hooks/use-sales'
import { getApiErrorMessage } from '@/lib/api'
import { formatCurrency, formatDate } from '@/lib/format'
import {
  CLIENT_TYPE_BADGES,
  CLIENT_TYPE_LABELS,
  PROJECT_STATUS_BADGES,
  PROJECT_STATUS_LABELS,
} from '@/lib/status'
import { cn } from '@/lib/utils'
import type { ClientType } from '@/types/contracts'
import type { ProjectSummary } from '@/types/projects'
import type { Client, Quotation } from '@/types/sales'

type TypeFilter = 'ALL' | ClientType

interface ClientFormErrors {
  companyName?: string
  contactPerson?: string
  phone?: string
  email?: string
  submit?: string
}

// RETAINER bypasses contract approval (Gerbang 1), so only OWNER may set it.
const CREATE_CLIENT_TYPE_ITEMS: Record<string, string> = {
  NEW_LEAD: 'Lead Baru (NEW_LEAD)',
  ONE_TIME: 'One-Time (ONE_TIME)',
}

const SIMPLE_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function ClientDetail({
  client,
  quotations,
  projects,
  totalValue,
}: {
  client: Client
  quotations: Quotation[]
  projects: ProjectSummary[]
  totalValue: number
}) {
  const clientQuotations = quotations.filter(
    (quotation) => quotation.clientId === client.id,
  )
  const clientProjects = projects
    .filter((project) => project.clientId === client.id)
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
    .slice(0, 4)

  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col gap-1">
          <span
            className={cn(
              'w-fit rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
              CLIENT_TYPE_BADGES[client.type],
            )}
          >
            {CLIENT_TYPE_LABELS[client.type]}
          </span>
          <h2 className="text-base font-semibold text-slate-900">
            {client.companyName}
          </h2>
          <p className="text-xs text-slate-500">
            {client.address ?? 'Alamat belum diisi'}
          </p>
        </div>
      </div>

      {client.type === 'RETAINER' ? (
        <Button
          type="button"
          className="w-full gap-2 bg-sky-700 text-white hover:bg-sky-800"
          render={<Link to={`/sales/repeat-order?clientId=${client.id}`} />}
        >
          <Zap className="size-4" />
          Repeat Order Cepat
        </Button>
      ) : null}

      <div className="grid grid-cols-2 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
        <div className="flex flex-col gap-0.5">
          <span className="text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
            PIC Kontak
          </span>
          <span className="text-sm font-medium text-slate-700">
            {client.contactPerson}
          </span>
          <span className="text-[11px] text-slate-500">{client.phone}</span>
          {client.email ? (
            <span className="text-[11px] text-slate-500">{client.email}</span>
          ) : null}
        </div>
        <div className="flex flex-col gap-0.5">
          <span className="text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
            Total Nilai Penawaran
          </span>
          <span className="text-sm font-bold tabular-nums text-sky-700">
            {formatCurrency(totalValue)}
          </span>
          <span className="text-[11px] text-slate-500">
            {client._count.quotations} quotation • {client._count.projects}{' '}
            proyek
          </span>
          <span className="text-[11px] text-slate-500">
            Sales: {client.assignedSales.fullName}
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <p className="text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
          Riwayat Proyek Terakhir
        </p>
        {clientProjects.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-200 p-3 text-xs text-slate-500">
            Belum ada proyek untuk klien ini.
          </p>
        ) : (
          clientProjects.map((project) => (
            <div
              key={project.id}
              className="flex items-start justify-between gap-2 rounded-lg border border-slate-200 bg-white p-2.5"
            >
              <div className="flex min-w-0 flex-col">
                <span className="font-mono text-[11px] font-semibold text-sky-700">
                  {project.projectCode}
                </span>
                <span className="truncate text-xs font-medium text-slate-700">
                  {project.title}
                </span>
                <span className="text-[11px] text-slate-500">
                  {formatCurrency(project.contractValue)} • Progres{' '}
                  {project.progressPercent}%
                </span>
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
          ))
        )}
      </div>

      <div className="flex flex-col gap-2">
        <p className="text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
          Quotation Terakhir
        </p>
        {clientQuotations.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-200 p-3 text-xs text-slate-500">
            Belum ada quotation untuk klien ini.
          </p>
        ) : (
          clientQuotations.slice(0, 3).map((quotation) => (
            <div
              key={quotation.id}
              className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white p-2.5"
            >
              <div className="flex min-w-0 flex-col">
                <span className="font-mono text-[11px] font-semibold text-sky-700">
                  {quotation.quotationCode}
                </span>
                <span className="truncate text-xs text-slate-600">
                  {quotation.title}
                </span>
              </div>
              <span className="shrink-0 text-xs font-semibold tabular-nums text-slate-900">
                {formatCurrency(quotation.totalAmount)}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export function ClientsPage() {
  const clientsQuery = useClients()
  const quotationsQuery = useQuotations()
  const projectsQuery = useProjects()
  const createClientMutation = useCreateClient()

  const [typeFilter, setTypeFilter] = useState<TypeFilter>('ALL')
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [addOpen, setAddOpen] = useState(false)

  const [companyName, setCompanyName] = useState('')
  const [contactPerson, setContactPerson] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [address, setAddress] = useState('')
  const [clientType, setClientType] = useState<ClientType>('NEW_LEAD')
  const [errors, setErrors] = useState<ClientFormErrors>({})

  const clients = clientsQuery.data ?? []
  const quotations = quotationsQuery.data ?? []
  const projects = projectsQuery.data ?? []

  const counts = useMemo(
    () => ({
      ALL: clients.length,
      NEW_LEAD: clients.filter((client) => client.type === 'NEW_LEAD').length,
      ONE_TIME: clients.filter((client) => client.type === 'ONE_TIME').length,
      RETAINER: clients.filter((client) => client.type === 'RETAINER').length,
    }),
    [clients],
  )

  const valueByClient = useMemo(() => {
    const map = new Map<string, number>()
    for (const quotation of quotations) {
      map.set(
        quotation.clientId,
        (map.get(quotation.clientId) ?? 0) + quotation.totalAmount,
      )
    }
    return map
  }, [quotations])

  const filteredClients = useMemo(() => {
    const keyword = search.trim().toLowerCase()
    return clients.filter((client) => {
      if (typeFilter !== 'ALL' && client.type !== typeFilter) {
        return false
      }
      if (!keyword) {
        return true
      }
      return (
        client.companyName.toLowerCase().includes(keyword) ||
        client.contactPerson.toLowerCase().includes(keyword) ||
        client.phone.toLowerCase().includes(keyword) ||
        (client.email ?? '').toLowerCase().includes(keyword)
      )
    })
  }, [clients, typeFilter, search])

  const selectedClient =
    clients.find((client) => client.id === selectedId) ?? null

  const selectClient = (id: string) => {
    setSelectedId(id)
    if (
      typeof window !== 'undefined' &&
      !window.matchMedia('(min-width: 1024px)').matches
    ) {
      setMobileOpen(true)
    }
  }

  const resetForm = () => {
    setCompanyName('')
    setContactPerson('')
    setPhone('')
    setEmail('')
    setAddress('')
    setClientType('NEW_LEAD')
    setErrors({})
  }

  const handleCreateClient = () => {
    const nextErrors: ClientFormErrors = {}
    if (!companyName.trim()) {
      nextErrors.companyName = 'Nama perusahaan wajib diisi.'
    }
    if (!contactPerson.trim()) {
      nextErrors.contactPerson = 'Nama PIC gedung / kontak wajib diisi.'
    }
    if (!phone.trim()) {
      nextErrors.phone = 'Nomor telepon / WhatsApp wajib diisi.'
    }
    if (email.trim() && !SIMPLE_EMAIL_REGEX.test(email.trim())) {
      nextErrors.email = 'Format alamat email tidak valid.'
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setErrors({})
    createClientMutation.mutate(
      {
        companyName: companyName.trim(),
        contactPerson: contactPerson.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        address: address.trim() || undefined,
        type: clientType,
      },
      {
        onSuccess: (client) => {
          toast.success(`Klien ${client.companyName} berhasil ditambahkan`)
          setAddOpen(false)
          resetForm()
          setSelectedId(client.id)
        },
        onError: (error) => setErrors({ submit: getApiErrorMessage(error) }),
      },
    )
  }

  if (clientsQuery.isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 py-24 text-slate-500">
        <Loader2 className="size-5 animate-spin" />
        <span className="text-sm">Memuat data klien...</span>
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
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Master Klien &amp; Detail
          </h1>
          <p className="text-sm text-slate-500">
            Direktori klien baru, one-time, dan retainer beserta riwayat
            proyeknya.
          </p>
          <div className="mt-2 grid grid-cols-1 gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-[11px] text-slate-600 sm:grid-cols-3">
            <p>
              <span className="font-semibold text-sky-700">Lead Baru</span> —
              prospek yang belum menjadi klien; cocok untuk tahap awal
              pipeline.
            </p>
            <p>
              <span className="font-semibold text-slate-700">One-Time</span> —
              klien proyek sekali; alurnya quotation → kontrak → approval
              Owner → tanda tangan → SPK.
            </p>
            <p>
              <span className="font-semibold text-teal-800">Retainer</span> —
              klien berulang; boleh SPK langsung / repeat order tanpa kontrak
              baru. Hanya Owner yang dapat membuat tipe ini.
            </p>
          </div>
        </div>
        <Button
          type="button"
          className="gap-2 bg-sky-700 text-white hover:bg-sky-800"
          onClick={() => {
            resetForm()
            setAddOpen(true)
          }}
        >
          <Plus className="size-4" />
          Tambah Klien
        </Button>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs
          value={typeFilter}
          onValueChange={(value) => setTypeFilter(value as TypeFilter)}
        >
          <TabsList variant="line" className="flex-wrap">
            <TabsTrigger value="ALL">Semua ({counts.ALL})</TabsTrigger>
            <TabsTrigger value="NEW_LEAD">
              NEW_LEAD ({counts.NEW_LEAD})
            </TabsTrigger>
            <TabsTrigger value="ONE_TIME">
              ONE_TIME ({counts.ONE_TIME})
            </TabsTrigger>
            <TabsTrigger value="RETAINER">
              RETAINER ({counts.RETAINER})
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari perusahaan, PIC, atau telepon..."
            className="h-9 bg-white pl-8 text-xs"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_380px]">
        <Card className="min-w-0 border border-slate-200 shadow-sm">
          <CardContent className="p-0">
            {filteredClients.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-14 text-center">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                  <Building2 className="size-5" />
                </span>
                <p className="text-sm font-semibold text-slate-900">
                  Tidak ada data ditemukan
                </p>
                <p className="max-w-xs text-xs text-slate-500">
                  Belum ada klien yang sesuai dengan filter saat ini.
                </p>
              </div>
            ) : (
              <>
                <div className="hidden md:block">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Perusahaan &amp; PIC</TableHead>
                        <TableHead>Tipe</TableHead>
                        <TableHead className="text-right">Nilai Total</TableHead>
                        <TableHead className="text-right">Proyek</TableHead>
                        <TableHead>Sales</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredClients.map((client) => (
                        <TableRow
                          key={client.id}
                          onClick={() => selectClient(client.id)}
                          className={cn(
                            'cursor-pointer',
                            client.id === selectedId && 'bg-sky-50/70',
                          )}
                        >
                          <TableCell>
                            <div className="flex flex-col">
                              <span className="text-sm font-semibold text-slate-900">
                                {client.companyName}
                              </span>
                              <span className="text-[11px] text-slate-500">
                                {client.contactPerson} • {client.phone}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <span
                              className={cn(
                                'rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
                                CLIENT_TYPE_BADGES[client.type],
                              )}
                            >
                              {CLIENT_TYPE_LABELS[client.type]}
                            </span>
                          </TableCell>
                          <TableCell className="text-right text-xs font-semibold tabular-nums text-slate-900">
                            {formatCurrency(valueByClient.get(client.id) ?? 0)}
                          </TableCell>
                          <TableCell className="text-right text-xs tabular-nums text-slate-600">
                            {client._count.projects}
                          </TableCell>
                          <TableCell className="text-xs text-slate-600">
                            {client.assignedSales.fullName}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                <div className="flex flex-col divide-y divide-slate-100 md:hidden">
                  {filteredClients.map((client) => (
                    <button
                      key={client.id}
                      type="button"
                      onClick={() => selectClient(client.id)}
                      className="flex flex-col gap-1.5 p-3 text-left transition-colors hover:bg-slate-50"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-slate-900">
                          {client.companyName}
                        </span>
                        <span
                          className={cn(
                            'shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                            CLIENT_TYPE_BADGES[client.type],
                          )}
                        >
                          {CLIENT_TYPE_LABELS[client.type]}
                        </span>
                      </div>
                      <span className="text-xs text-slate-500">
                        {client.contactPerson} • {client.phone}
                      </span>
                      <div className="flex items-center justify-between text-[11px] text-slate-500">
                        <span>
                          {formatCurrency(valueByClient.get(client.id) ?? 0)}
                        </span>
                        <span>{formatDate(client.createdAt)}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="hidden border border-slate-200 shadow-sm lg:block lg:sticky lg:top-20 lg:self-start">
          {selectedClient ? (
            <ClientDetail
              client={selectedClient}
              quotations={quotations}
              projects={projects}
              totalValue={valueByClient.get(selectedClient.id) ?? 0}
            />
          ) : (
            <CardHeader className="items-center py-12 text-center">
              <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-sky-50 text-sky-700">
                <Building2 className="size-5" />
              </span>
              <CardTitle className="text-sm font-semibold text-slate-900">
                Pilih klien untuk melihat detail
              </CardTitle>
              <p className="max-w-xs text-xs text-slate-500">
                Detail kontak, nilai penawaran, dan riwayat proyek klien akan
                tampil di sini.
              </p>
            </CardHeader>
          )}
        </Card>
      </div>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent
          side="right"
          className="w-full overflow-y-auto p-0 sm:max-w-md data-[side=right]:w-full data-[side=right]:sm:max-w-md"
        >
          <SheetHeader className="sr-only">
            <SheetTitle>Detail Klien</SheetTitle>
            <SheetDescription>
              Informasi kontak dan riwayat proyek klien.
            </SheetDescription>
          </SheetHeader>
          {selectedClient ? (
            <ClientDetail
              client={selectedClient}
              quotations={quotations}
              projects={projects}
              totalValue={valueByClient.get(selectedClient.id) ?? 0}
            />
          ) : null}
        </SheetContent>
      </Sheet>

      {/* Slide-over Drawer: Tambah Klien Baru */}
      <Sheet
        open={addOpen}
        onOpenChange={(open) => {
          setAddOpen(open)
          if (!open) {
            resetForm()
          }
        }}
      >
        <SheetContent
          side="right"
          className="flex w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-lg data-[side=right]:w-full data-[side=right]:sm:max-w-lg"
        >
          <SheetHeader className="border-b border-slate-200 bg-slate-50/70 px-5 py-4">
            <SheetTitle className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <Building2 className="size-4 text-sky-700" />
              Tambah Klien Baru
            </SheetTitle>
            <SheetDescription className="text-xs">
              Klien baru otomatis ditugaskan ke akun Sales yang sedang login.
            </SheetDescription>
          </SheetHeader>

          <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-5 py-4">
            {/* Group 1: Identitas Perusahaan */}
            <section className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50/50 p-4">
              <div className="flex items-center gap-2 border-b border-slate-200/80 pb-2">
                <Building2 className="size-4 text-sky-700" />
                <div>
                  <h3 className="text-xs font-bold tracking-wide text-slate-900 uppercase">
                    Identitas Perusahaan
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Nama entitas perusahaan, klasifikasi klien, dan alamat
                    gedung.
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label
                  htmlFor="client-company"
                  className="text-xs font-semibold"
                >
                  Nama Perusahaan <span className="text-rose-600">*</span>
                </Label>
                <Input
                  id="client-company"
                  value={companyName}
                  aria-invalid={Boolean(errors.companyName)}
                  onChange={(event) => {
                    setCompanyName(event.target.value)
                    if (errors.companyName) {
                      setErrors((prev) => ({ ...prev, companyName: undefined }))
                    }
                  }}
                  placeholder="Contoh: PT Maju Jaya Teknik"
                  className="h-10 bg-white"
                />
                <FieldError message={errors.companyName} />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label className="text-xs font-semibold">Tipe Klien</Label>
                <Select
                  items={CREATE_CLIENT_TYPE_ITEMS}
                  value={clientType}
                  onValueChange={(value) => {
                    if (typeof value === 'string') {
                      setClientType(value as ClientType)
                    }
                  }}
                >
                  <SelectTrigger className="h-10 w-full bg-white">
                    <SelectValue placeholder="Pilih tipe klien" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(CREATE_CLIENT_TYPE_ITEMS).map(
                      ([value, label]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ),
                    )}
                  </SelectContent>
                </Select>
                <p className="text-[11px] text-slate-500">
                  Tipe Retainer tidak tersedia untuk Sales karena melewati
                  approval kontrak (Gerbang 1). Hubungi Owner bila klien perlu
                  ditetapkan sebagai Retainer.
                </p>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label
                  htmlFor="client-address"
                  className="text-xs font-semibold"
                >
                  Alamat Kantor / Gedung
                </Label>
                <Textarea
                  id="client-address"
                  rows={2}
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                  placeholder="Alamat gedung, kawasan industri, atau kantor klien"
                  className="bg-white"
                />
              </div>
            </section>

            {/* Group 2: Kontak PIC Gedung */}
            <section className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50/50 p-4">
              <div className="flex items-center gap-2 border-b border-slate-200/80 pb-2">
                <UserRound className="size-4 text-sky-700" />
                <div>
                  <h3 className="text-xs font-bold tracking-wide text-slate-900 uppercase">
                    Kontak PIC Gedung
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Narahubung engineering, building management, atau
                    procurement.
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="client-pic" className="text-xs font-semibold">
                  Nama PIC Gedung <span className="text-rose-600">*</span>
                </Label>
                <Input
                  id="client-pic"
                  value={contactPerson}
                  aria-invalid={Boolean(errors.contactPerson)}
                  onChange={(event) => {
                    setContactPerson(event.target.value)
                    if (errors.contactPerson) {
                      setErrors((prev) => ({
                        ...prev,
                        contactPerson: undefined,
                      }))
                    }
                  }}
                  placeholder="Contoh: Bpk. Hendra (Chief Engineering)"
                  className="h-10 bg-white"
                />
                <FieldError message={errors.contactPerson} />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="client-phone"
                    className="text-xs font-semibold"
                  >
                    Telepon / WhatsApp <span className="text-rose-600">*</span>
                  </Label>
                  <Input
                    id="client-phone"
                    value={phone}
                    aria-invalid={Boolean(errors.phone)}
                    onChange={(event) => {
                      setPhone(event.target.value)
                      if (errors.phone) {
                        setErrors((prev) => ({ ...prev, phone: undefined }))
                      }
                    }}
                    placeholder="0812-xxxx-xxxx"
                    className="h-10 bg-white"
                  />
                  <FieldError message={errors.phone} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="client-email"
                    className="text-xs font-semibold"
                  >
                    Email
                  </Label>
                  <Input
                    id="client-email"
                    type="email"
                    value={email}
                    aria-invalid={Boolean(errors.email)}
                    onChange={(event) => {
                      setEmail(event.target.value)
                      if (errors.email) {
                        setErrors((prev) => ({ ...prev, email: undefined }))
                      }
                    }}
                    placeholder="pic@perusahaan.co.id"
                    className="h-10 bg-white"
                  />
                  <FieldError message={errors.email} />
                </div>
              </div>
            </section>

            <FieldError message={errors.submit} />
          </div>

          <SheetFooter className="flex-row justify-end gap-2 border-t border-slate-200 bg-slate-50/70 px-5 py-3">
            <Button
              type="button"
              variant="outline"
              disabled={createClientMutation.isPending}
              onClick={() => setAddOpen(false)}
            >
              Batal
            </Button>
            <Button
              type="button"
              className="gap-1.5 bg-sky-700 text-white hover:bg-sky-800"
              disabled={createClientMutation.isPending}
              onClick={handleCreateClient}
            >
              {createClientMutation.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Plus className="size-4" />
              )}
              {createClientMutation.isPending ? 'Menyimpan...' : 'Simpan Klien'}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  )
}
