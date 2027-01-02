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
    <div className="flex flex-col gap-4 p-5">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col gap-1.5">
          <span
            className={cn(
              'w-fit rounded-full border px-2.5 py-0.5 text-[10px] font-bold',
              CLIENT_TYPE_BADGES[client.type],
            )}
          >
            {CLIENT_TYPE_LABELS[client.type]}
          </span>
          <h2 className="text-lg font-extrabold tracking-tight text-ink-primary">
            {client.companyName}
          </h2>
          <p className="text-xs text-ink-secondary">
            {client.address ?? 'Alamat belum diisi'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200/80 bg-white/80 p-3.5 sm:grid-cols-2">
        <div className="flex flex-col gap-0.5">
          <span className="text-[10px] font-bold tracking-wider text-ink-muted uppercase">
            PIC Kontak
          </span>
          <span className="text-xs font-bold text-ink-primary">
            {client.contactPerson}
          </span>
          <span className="font-mono text-[11px] text-ink-secondary">
            {client.phone}
          </span>
          {client.email ? (
            <span className="truncate text-[11px] text-ink-secondary">
              {client.email}
            </span>
          ) : null}
        </div>
        <div className="flex flex-col gap-0.5">
          <span className="text-[10px] font-bold tracking-wider text-ink-muted uppercase">
            Total Nilai Penawaran
          </span>
          <span className="font-mono text-sm font-extrabold text-brand-cyan tabular-nums">
            {formatCurrency(totalValue)}
          </span>
          <span className="font-mono text-[11px] text-ink-secondary tabular-nums">
            {client._count.quotations} quotation • {client._count.projects}{' '}
            proyek
          </span>
          <span className="truncate text-[11px] text-ink-muted">
            Sales: {client.assignedSales.fullName}
          </span>
        </div>
      </div>

      <div
        className={cn(
          'grid gap-2.5',
          client.type === 'RETAINER' ? 'grid-cols-2' : 'grid-cols-1',
        )}
      >
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-10 gap-1.5 text-xs font-bold"
          render={<Link to={`/sales/quotations/new?clientId=${client.id}`} />}
        >
          <Plus className="size-3.5" />
          Buat Quotation
        </Button>
        {client.type === 'RETAINER' ? (
          <Button
            type="button"
            size="sm"
            className="h-10 gap-1.5 text-xs font-bold"
            render={<Link to={`/sales/repeat-order?clientId=${client.id}`} />}
          >
            <Zap className="size-3.5" />
            Repeat Order PM
          </Button>
        ) : null}
      </div>

      <div className="flex flex-col gap-2.5 pt-1">
        <p className="text-[11px] font-bold tracking-wider text-ink-muted uppercase">
          Riwayat Proyek Terakhir
        </p>
        {clientProjects.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-slate-200 bg-white/60 p-3.5 text-xs text-ink-muted">
            Belum ada proyek untuk klien ini.
          </p>
        ) : (
          clientProjects.map((project) => (
            <div
              key={project.id}
              className="flex items-start justify-between gap-2 rounded-2xl border border-slate-200/80 bg-white/90 p-3 shadow-xs"
            >
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="font-mono text-[11px] font-bold text-brand-cyan">
                  {project.projectCode}
                </span>
                <span className="truncate text-xs font-bold text-ink-primary">
                  {project.title}
                </span>
                <span className="font-mono text-[11px] text-ink-secondary tabular-nums">
                  {formatCurrency(project.contractValue)} • Progres{' '}
                  {project.progressPercent}%
                </span>
              </div>
              <span
                className={cn(
                  'shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold',
                  PROJECT_STATUS_BADGES[project.status],
                )}
              >
                {PROJECT_STATUS_LABELS[project.status]}
              </span>
            </div>
          ))
        )}
      </div>

      <div className="flex flex-col gap-2.5">
        <p className="text-[11px] font-bold tracking-wider text-ink-muted uppercase">
          Quotation Terakhir
        </p>
        {clientQuotations.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-slate-200 bg-white/60 p-3.5 text-xs text-ink-muted">
            Belum ada quotation untuk klien ini.
          </p>
        ) : (
          clientQuotations.slice(0, 3).map((quotation) => (
            <Link
              key={quotation.id}
              to={`/sales/quotations/${quotation.id}`}
              className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200/80 bg-white/90 p-3 shadow-xs transition-colors hover:border-sky-200"
            >
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="font-mono text-[11px] font-bold text-brand-cyan">
                  {quotation.quotationCode}
                </span>
                <span className="truncate text-xs font-medium text-ink-secondary">
                  {quotation.title}
                </span>
              </div>
              <span className="shrink-0 font-mono text-xs font-bold text-ink-primary tabular-nums">
                {formatCurrency(quotation.totalAmount)}
              </span>
            </Link>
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
      <div className="bento-glass flex items-center justify-center gap-2.5 rounded-3xl py-24 text-ink-secondary">
        <Loader2 className="size-5 animate-spin text-brand-cyan" />
        <span className="text-sm font-semibold">Memuat data klien...</span>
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
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-extrabold tracking-tight text-ink-primary">
            Master Klien &amp; Detail
          </h1>
          <p className="text-sm text-ink-secondary">
            Direktori klien baru, one-time, dan retainer beserta riwayat
            proyeknya.
          </p>
        </div>
        <Button
          type="button"
          className="w-fit gap-2"
          onClick={() => {
            resetForm()
            setAddOpen(true)
          }}
        >
          <Plus className="size-4" />
          Tambah Klien
        </Button>
      </header>

      <div className="glass-mini grid grid-cols-1 gap-3 rounded-2xl p-3.5 text-xs text-ink-secondary sm:grid-cols-3">
        <p className="leading-relaxed">
          <span className="font-bold text-brand-cyan">Lead Baru</span> — prospek
          yang belum menjadi klien; cocok untuk tahap awal pipeline.
        </p>
        <p className="leading-relaxed">
          <span className="font-bold text-ink-primary">One-Time</span> — klien
          proyek sekali; alurnya quotation → kontrak → approval Owner → tanda
          tangan → SPK.
        </p>
        <p className="leading-relaxed">
          <span className="font-bold text-sem-success">Retainer</span> — klien
          berulang; boleh SPK langsung / repeat order tanpa kontrak baru. Hanya
          Owner yang dapat membuat tipe ini.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs
          value={typeFilter}
          onValueChange={(value) => setTypeFilter(value as TypeFilter)}
        >
          <TabsList className="h-auto flex-wrap gap-1 rounded-full p-1">
            <TabsTrigger value="ALL" className="h-8 text-xs font-bold">
              Semua ({counts.ALL})
            </TabsTrigger>
            <TabsTrigger value="NEW_LEAD" className="h-8 text-xs font-bold">
              New Lead ({counts.NEW_LEAD})
            </TabsTrigger>
            <TabsTrigger value="ONE_TIME" className="h-8 text-xs font-bold">
              One-Time ({counts.ONE_TIME})
            </TabsTrigger>
            <TabsTrigger value="RETAINER" className="h-8 text-xs font-bold">
              Retainer ({counts.RETAINER})
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-muted" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari perusahaan, PIC, atau telepon..."
            className="h-10 rounded-full border-white/90 bg-white/85 pl-10 text-xs shadow-glass backdrop-blur-md"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_390px]">
        <Card className="min-w-0 py-0">
          <CardContent className="p-0">
            {filteredClients.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-16 text-center">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-sky-50 text-brand-cyan">
                  <Building2 className="size-5" />
                </span>
                <p className="text-sm font-bold text-ink-primary">
                  Tidak ada data ditemukan
                </p>
                <p className="max-w-xs text-xs text-ink-secondary">
                  Belum ada klien yang sesuai dengan filter saat ini.
                </p>
              </div>
            ) : (
              <>
                <div className="hidden overflow-x-auto md:block">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Perusahaan / Gedung</TableHead>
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
                            client.id === selectedId && 'bg-sky-50/80',
                          )}
                        >
                          <TableCell>
                            <div className="flex flex-col">
                              <span className="text-sm font-bold text-ink-primary">
                                {client.companyName}
                              </span>
                              <span className="text-[11px] text-ink-secondary">
                                {client.contactPerson} • {client.phone}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <span
                              className={cn(
                                'rounded-full border px-2.5 py-0.5 text-[10px] font-bold',
                                CLIENT_TYPE_BADGES[client.type],
                              )}
                            >
                              {CLIENT_TYPE_LABELS[client.type]}
                            </span>
                          </TableCell>
                          <TableCell className="text-right font-mono text-xs font-bold text-ink-primary tabular-nums">
                            {formatCurrency(valueByClient.get(client.id) ?? 0)}
                          </TableCell>
                          <TableCell className="text-right font-mono text-xs font-bold text-ink-secondary tabular-nums">
                            {client._count.projects}
                          </TableCell>
                          <TableCell className="text-xs font-medium text-ink-secondary">
                            {client.assignedSales.fullName}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                <div className="flex flex-col divide-y divide-slate-200/70 md:hidden">
                  {filteredClients.map((client) => (
                    <button
                      key={client.id}
                      type="button"
                      onClick={() => selectClient(client.id)}
                      className={cn(
                        'flex flex-col gap-1.5 p-4 text-left transition-colors hover:bg-sky-50/50',
                        client.id === selectedId && 'bg-sky-50/70',
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-ink-primary">
                          {client.companyName}
                        </span>
                        <span
                          className={cn(
                            'shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold',
                            CLIENT_TYPE_BADGES[client.type],
                          )}
                        >
                          {CLIENT_TYPE_LABELS[client.type]}
                        </span>
                      </div>
                      <span className="text-xs text-ink-secondary">
                        {client.contactPerson} • {client.phone}
                      </span>
                      <div className="flex items-center justify-between font-mono text-[11px] text-ink-muted tabular-nums">
                        <span className="font-bold text-ink-primary">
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

        <Card className="hidden py-0 lg:sticky lg:top-24 lg:block lg:self-start">
          {selectedClient ? (
            <ClientDetail
              client={selectedClient}
              quotations={quotations}
              projects={projects}
              totalValue={valueByClient.get(selectedClient.id) ?? 0}
            />
          ) : (
            <CardHeader className="items-center py-14 text-center">
              <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-sky-100/90 text-brand-cyan">
                <Building2 className="size-5" />
              </span>
              <CardTitle className="mt-2 text-sm font-bold text-ink-primary">
                Pilih klien untuk melihat detail
              </CardTitle>
              <p className="max-w-xs text-xs text-ink-secondary">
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
          <SheetHeader className="border-b border-slate-200/80 bg-white/75 px-5 py-4 backdrop-blur-md">
            <SheetTitle className="flex items-center gap-2 text-base font-extrabold text-ink-primary">
              <span className="flex size-8 items-center justify-center rounded-xl bg-sky-100 text-brand-cyan">
                <Building2 className="size-4" />
              </span>
              Tambah Klien Baru
            </SheetTitle>
            <SheetDescription className="text-xs text-ink-secondary">
              Klien baru otomatis ditugaskan ke akun Sales yang sedang login.
            </SheetDescription>
          </SheetHeader>

          <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-5 py-4">
            {/* Group 1: Identitas Perusahaan */}
            <section className="glass-mini flex flex-col gap-3 rounded-2xl p-4">
              <div className="flex items-center gap-2.5 border-b border-slate-200/70 pb-2.5">
                <Building2 className="size-4 text-brand-cyan" />
                <div>
                  <h3 className="text-xs font-bold tracking-wider text-ink-primary uppercase">
                    Identitas Perusahaan
                  </h3>
                  <p className="text-[11px] text-ink-muted">
                    Nama entitas perusahaan, klasifikasi klien, dan alamat
                    gedung.
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label
                  htmlFor="client-company"
                  className="text-xs font-bold text-ink-secondary"
                >
                  Nama Perusahaan <span className="text-sem-danger">*</span>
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
                  className="h-10 rounded-xl bg-white/95"
                />
                <FieldError message={errors.companyName} />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label className="text-xs font-bold text-ink-secondary">
                  Tipe Klien
                </Label>
                <Select
                  items={CREATE_CLIENT_TYPE_ITEMS}
                  value={clientType}
                  onValueChange={(value) => {
                    if (typeof value === 'string') {
                      setClientType(value as ClientType)
                    }
                  }}
                >
                  <SelectTrigger className="h-10 w-full rounded-xl bg-white/95">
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
                <p className="text-[11px] text-ink-muted">
                  Tipe Retainer tidak tersedia untuk Sales karena melewati
                  approval kontrak (Gerbang 1). Hubungi Owner bila klien perlu
                  ditetapkan sebagai Retainer.
                </p>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label
                  htmlFor="client-address"
                  className="text-xs font-bold text-ink-secondary"
                >
                  Alamat Kantor / Gedung
                </Label>
                <Textarea
                  id="client-address"
                  rows={2}
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                  placeholder="Alamat gedung, kawasan industri, atau kantor klien"
                  className="rounded-xl bg-white/95"
                />
              </div>
            </section>

            {/* Group 2: Kontak PIC Gedung */}
            <section className="glass-mini flex flex-col gap-3 rounded-2xl p-4">
              <div className="flex items-center gap-2.5 border-b border-slate-200/70 pb-2.5">
                <UserRound className="size-4 text-brand-cyan" />
                <div>
                  <h3 className="text-xs font-bold tracking-wider text-ink-primary uppercase">
                    Kontak PIC Gedung
                  </h3>
                  <p className="text-[11px] text-ink-muted">
                    Narahubung engineering, building management, atau
                    procurement.
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label
                  htmlFor="client-pic"
                  className="text-xs font-bold text-ink-secondary"
                >
                  Nama PIC Gedung <span className="text-sem-danger">*</span>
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
                  className="h-10 rounded-xl bg-white/95"
                />
                <FieldError message={errors.contactPerson} />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="client-phone"
                    className="text-xs font-bold text-ink-secondary"
                  >
                    Telepon / WhatsApp <span className="text-sem-danger">*</span>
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
                    className="h-10 rounded-xl bg-white/95"
                  />
                  <FieldError message={errors.phone} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="client-email"
                    className="text-xs font-bold text-ink-secondary"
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
                    className="h-10 rounded-xl bg-white/95"
                  />
                  <FieldError message={errors.email} />
                </div>
              </div>
            </section>

            <FieldError message={errors.submit} />
          </div>

          <SheetFooter className="flex-row justify-end gap-2 border-t border-slate-200/80 bg-white/75 px-5 py-3.5 backdrop-blur-md">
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
              className="gap-1.5"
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
