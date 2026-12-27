import { Plus, RotateCcw, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { getChecklistPreset } from '@/lib/mep-presets'
import type { ServiceType } from '@/types/contracts'
import type { ProjectChecklistItemInput } from '@/types/sales'

export function ChecklistEditor({
  items,
  serviceType,
  onChange,
  disabled = false,
}: {
  items: ProjectChecklistItemInput[]
  serviceType: ServiceType
  onChange: (next: ProjectChecklistItemInput[]) => void
  disabled?: boolean
}) {
  const handleAdd = () => {
    onChange([...items, { unitTag: '', label: '' }])
  }

  const handleLoadPreset = () => {
    onChange(getChecklistPreset(serviceType))
  }

  const handleUpdate = (
    index: number,
    patch: Partial<ProjectChecklistItemInput>,
  ) => {
    onChange(
      items.map((item, idx) => (idx === index ? { ...item, ...patch } : item)),
    )
  }

  const handleRemove = (index: number) => {
    onChange(items.filter((_, idx) => idx !== index))
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold text-slate-900">
            Checklist Teknis MEP / HVAC ({items.length} item)
          </p>
          <p className="text-[11px] text-slate-500">
            Teknisi lapangan akan mencentang item ini sebagai bukti inspeksi.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled}
            onClick={handleLoadPreset}
            className="h-8 gap-1.5 text-xs"
          >
            <RotateCcw className="size-3.5" />
            Muat Preset{' '}
            {serviceType === 'PREVENTIVE_MAINTENANCE' ? 'PM' : 'Instalasi'}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled || items.length >= 50}
            onClick={handleAdd}
            className="h-8 gap-1.5 border-sky-200 bg-sky-50 text-xs text-sky-800 hover:bg-sky-100"
          >
            <Plus className="size-3.5" />
            Tambah Item
          </Button>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-center text-xs text-slate-500">
          Belum ada item checklist. Klik &ldquo;Muat Preset&rdquo; atau
          &ldquo;Tambah Item&rdquo;.
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {items.map((item, idx) => (
            <div
              key={idx}
              className="grid grid-cols-1 gap-2 rounded-lg border border-slate-200 bg-slate-50/70 p-2 sm:grid-cols-[150px_1fr_auto]"
            >
              <Input
                value={item.unitTag ?? ''}
                disabled={disabled}
                placeholder="Tag Unit (mis. AHU #1)"
                onChange={(e) =>
                  handleUpdate(idx, { unitTag: e.target.value })
                }
                className="h-9 bg-white text-xs"
              />
              <Input
                value={item.label}
                disabled={disabled}
                placeholder="Pekerjaan / poin pengecekan teknis..."
                onChange={(e) => handleUpdate(idx, { label: e.target.value })}
                className="h-9 bg-white text-xs"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                disabled={disabled}
                aria-label={`Hapus item ${idx + 1}`}
                onClick={() => handleRemove(idx)}
                className="size-9 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
