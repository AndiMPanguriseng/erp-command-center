import { Plus, Sparkles, Trash2 } from 'lucide-react'
import { CurrencyInput } from '@/components/forms/currency-input'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { formatCurrency } from '@/lib/format'
import {
  INSTALLATION_RAB_SAMPLE,
  PM_RAB_SAMPLE,
  RAB_UNITS,
} from '@/lib/mep-presets'
import { RAB_CATEGORY_LABELS } from '@/lib/status'
import type { RabItemCategory, ServiceType } from '@/types/contracts'

export interface RabItemDraft {
  id: string
  category: RabItemCategory
  description: string
  quantity: number
  unit: string
  unitPrice: number | null
}

const RAB_CATEGORY_ITEMS: Record<RabItemCategory, string> = {
  JASA: RAB_CATEGORY_LABELS.JASA,
  MATERIAL: RAB_CATEGORY_LABELS.MATERIAL,
}

let draftCounter = 0

export function createRabDraftId(): string {
  draftCounter += 1
  return `rab-${Date.now()}-${draftCounter}`
}

export function createEmptyRabItem(
  category: RabItemCategory = 'MATERIAL',
): RabItemDraft {
  return {
    id: createRabDraftId(),
    category,
    description: '',
    quantity: 1,
    unit: 'Unit',
    unitPrice: null,
  }
}

export function getSampleRabItems(serviceType: ServiceType): RabItemDraft[] {
  const source =
    serviceType === 'PREVENTIVE_MAINTENANCE'
      ? PM_RAB_SAMPLE
      : INSTALLATION_RAB_SAMPLE
  return source.map((item) => ({
    id: createRabDraftId(),
    category: item.category,
    description: item.description,
    quantity: item.quantity,
    unit: item.unit,
    unitPrice: item.unitPrice,
  }))
}

export function computeRabLineTotal(item: RabItemDraft): number {
  const qty = Number.isFinite(item.quantity) && item.quantity > 0 ? item.quantity : 0
  const price =
    item.unitPrice !== null && Number.isFinite(item.unitPrice) && item.unitPrice > 0
      ? item.unitPrice
      : 0
  return Math.round(qty * price)
}

export function RabItemsBuilder({
  items,
  serviceType,
  onChange,
  disabled = false,
}: {
  items: RabItemDraft[]
  serviceType: ServiceType
  onChange: (next: RabItemDraft[]) => void
  disabled?: boolean
}) {
  const handleLoadSample = () => {
    onChange(getSampleRabItems(serviceType))
  }

  const handleAddRow = () => {
    const nextCategory: RabItemCategory =
      serviceType === 'PREVENTIVE_MAINTENANCE' ? 'JASA' : 'MATERIAL'
    onChange([...items, createEmptyRabItem(nextCategory)])
  }

  const handleUpdate = (id: string, patch: Partial<RabItemDraft>) => {
    onChange(
      items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    )
  }

  const handleRemove = (id: string) => {
    onChange(items.filter((item) => item.id !== id))
  }

  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-ink-primary">
            Rincian Item RAB / BOQ ({items.length} baris)
          </h3>
          <p className="text-xs text-ink-secondary">
            Pisahkan komponen Jasa Teknisi dan Material / Unit agar perhitungan
            DPP &amp; PPN 11% transparan.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={disabled}
            onClick={handleLoadSample}
            className="h-8 gap-1.5 text-xs font-bold"
          >
            <Sparkles className="size-3.5" />
            Muat Contoh RAB{' '}
            {serviceType === 'PREVENTIVE_MAINTENANCE' ? 'PM' : 'Instalasi'}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled || items.length >= 100}
            onClick={handleAddRow}
            className="h-8 gap-1.5 text-xs font-bold"
          >
            <Plus className="size-3.5" />
            Tambah Baris
          </Button>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-slate-300 bg-white/60 px-4 py-8 text-center">
          <p className="text-xs font-bold text-ink-primary">
            Belum ada baris item RAB
          </p>
          <p className="max-w-sm text-[11px] text-ink-muted">
            Klik &ldquo;Muat Contoh RAB&rdquo; untuk memulai dari template MEP /
            HVAC atau tambahkan baris manual.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {items.map((item, index) => {
            const lineTotal = computeRabLineTotal(item)
            const unitItems: Record<string, string> = Object.fromEntries(
              RAB_UNITS.map((unit) => [unit, unit]),
            )
            if (item.unit && !unitItems[item.unit]) {
              unitItems[item.unit] = item.unit
            }

            return (
              <div
                key={item.id}
                className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white/80 p-3.5 shadow-xs transition-colors hover:border-sky-200"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold text-ink-muted">
                    Baris #{index + 1}
                    <span
                      className={
                        item.category === 'JASA'
                          ? 'rounded-full bg-emerald-100 px-2 py-0.5 font-sans text-[10px] font-bold text-emerald-900'
                          : 'rounded-full bg-sky-100 px-2 py-0.5 font-sans text-[10px] font-bold text-sky-900'
                      }
                    >
                      {item.category}
                    </span>
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-extrabold text-brand-cyan tabular-nums">
                      Subtotal: {formatCurrency(lineTotal)}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      disabled={disabled}
                      aria-label={`Hapus baris RAB ${index + 1}`}
                      onClick={() => handleRemove(item.id)}
                      className="size-7 text-ink-muted hover:bg-rose-50 hover:text-sem-danger"
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-[150px_minmax(0,1fr)]">
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] font-bold tracking-wider text-ink-muted uppercase">
                      Kategori
                    </span>
                    <Select
                      items={RAB_CATEGORY_ITEMS}
                      value={item.category}
                      disabled={disabled}
                      onValueChange={(value) => {
                        if (value === 'JASA' || value === 'MATERIAL') {
                          handleUpdate(item.id, { category: value })
                        }
                      }}
                    >
                      <SelectTrigger
                        aria-label={`Kategori baris ${index + 1}`}
                        className="h-10 w-full rounded-xl bg-white/95 text-xs font-semibold"
                      >
                        <SelectValue placeholder="Pilih kategori" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="JASA">
                          {RAB_CATEGORY_LABELS.JASA}
                        </SelectItem>
                        <SelectItem value="MATERIAL">
                          {RAB_CATEGORY_LABELS.MATERIAL}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] font-bold tracking-wider text-ink-muted uppercase">
                      Deskripsi Pekerjaan / Unit
                    </span>
                    <Input
                      value={item.description}
                      disabled={disabled}
                      placeholder="Contoh: Unit Outdoor VRV 18 PK / Jasa Vacuum & Commissioning"
                      onChange={(event) =>
                        handleUpdate(item.id, {
                          description: event.target.value,
                        })
                      }
                      className="h-10 rounded-xl bg-white/95 text-xs font-medium"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-[100px_120px_minmax(0,1fr)]">
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] font-bold tracking-wider text-ink-muted uppercase">
                      Qty
                    </span>
                    <Input
                      type="number"
                      min={0.01}
                      step="any"
                      disabled={disabled}
                      value={Number.isFinite(item.quantity) ? item.quantity : ''}
                      onChange={(event) => {
                        const raw = event.target.value
                        const parsed = raw === '' ? 0 : Number(raw)
                        handleUpdate(item.id, {
                          quantity: Number.isFinite(parsed) && parsed >= 0 ? parsed : 0,
                        })
                      }}
                      className="h-10 rounded-xl bg-white/95 text-right font-mono text-xs font-bold tabular-nums"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] font-bold tracking-wider text-ink-muted uppercase">
                      Satuan
                    </span>
                    <Select
                      items={unitItems}
                      value={item.unit}
                      disabled={disabled}
                      onValueChange={(value) => {
                        if (typeof value === 'string' && value.length > 0) {
                          handleUpdate(item.id, { unit: value })
                        }
                      }}
                    >
                      <SelectTrigger
                        aria-label={`Satuan baris ${index + 1}`}
                        className="h-10 w-full rounded-xl bg-white/95 text-xs font-semibold"
                      >
                        <SelectValue placeholder="Satuan" />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.keys(unitItems).map((unit) => (
                          <SelectItem key={unit} value={unit}>
                            {unit}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="col-span-2 flex flex-col gap-1 sm:col-span-1">
                    <span className="text-[10px] font-bold tracking-wider text-ink-muted uppercase">
                      Harga Satuan (Rp)
                    </span>
                    <CurrencyInput
                      value={item.unitPrice}
                      disabled={disabled}
                      placeholder="0"
                      onValueChange={(nextValue) =>
                        handleUpdate(item.id, { unitPrice: nextValue })
                      }
                      className="rounded-xl bg-white/95 text-xs"
                    />
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
