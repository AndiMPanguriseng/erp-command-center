import type { ServiceType } from '@/types/contracts'
import type {
  CreateQuotationItemPayload,
  ProjectChecklistItemInput,
} from '@/types/sales'

export interface MepExpenseCategoryOption {
  value:
    | 'SPAREPART'
    | 'CONSUMABLES'
    | 'EQUIPMENT_RENTAL'
    | 'TRANSPORT'
    | 'SUBCONTRACTOR'
    | 'OTHER'
  label: string
  hint: string
}

export const MEP_EXPENSE_CATEGORY_OPTIONS: MepExpenseCategoryOption[] = [
  {
    value: 'SPAREPART',
    label: 'Sparepart',
    hint: 'Kompresor, valve, MCB, filter, belt, sensor',
  },
  {
    value: 'CONSUMABLES',
    label: 'Freon & Chemical',
    hint: 'R410A/R32/R404A, nitrogen, chemical descaler',
  },
  {
    value: 'EQUIPMENT_RENTAL',
    label: 'Sewa Alat',
    hint: 'Crane, scaffolding, lift barang, genset uji',
  },
  {
    value: 'TRANSPORT',
    label: 'Transport',
    hint: 'BBM, tol, mobilisasi teknisi & kirim unit',
  },
  {
    value: 'SUBCONTRACTOR',
    label: 'Subkon / Jasa Bantu',
    hint: 'Las pipa, helper rigging, panel maker',
  },
  {
    value: 'OTHER',
    label: 'Lainnya',
    hint: 'Izin kerja gedung, APD/K3, parkir proyek',
  },
]

export const RAB_UNITS = [
  'Unit',
  'Set',
  'Lot',
  'Titik',
  'm',
  'Bulan',
  'Paket',
] as const

export const INSTALLATION_RAB_SAMPLE: CreateQuotationItemPayload[] = [
  {
    category: 'MATERIAL',
    description: 'Outdoor & Indoor Unit HVAC VRV / Chiller (sesuai kapasitas)',
    quantity: 1,
    unit: 'Lot',
    unitPrice: 285000000,
  },
  {
    category: 'MATERIAL',
    description: 'Pipa Tembaga / Chilled Water, Isolasi Armaflex & Valve Set',
    quantity: 1,
    unit: 'Lot',
    unitPrice: 68000000,
  },
  {
    category: 'JASA',
    description: 'Jasa Instalasi, Vacuum, Pengisian Freon & Commissioning',
    quantity: 1,
    unit: 'Lot',
    unitPrice: 55000000,
  },
]

export const PM_RAB_SAMPLE: CreateQuotationItemPayload[] = [
  {
    category: 'JASA',
    description: 'Jasa Preventive Maintenance Bulanan (Chiller, AHU & Panel)',
    quantity: 12,
    unit: 'Bulan',
    unitPrice: 12500000,
  },
  {
    category: 'MATERIAL',
    description: 'Paket Chemical Descaling, Filter Udara & Consumables',
    quantity: 12,
    unit: 'Bulan',
    unitPrice: 3250000,
  },
]

export const INSTALLATION_CHECKLIST_PRESET: ProjectChecklistItemInput[] = [
  { unitTag: 'Persiapan', label: 'Survey jalur pipa, ducting & titik panel' },
  {
    unitTag: 'Unit Utama',
    label: 'Pemasangan & leveling unit Indoor / Outdoor',
  },
  {
    unitTag: 'Pemipaan',
    label: 'Instalasi pipa refrigerant, isolasi & drain',
  },
  {
    unitTag: 'Elektrikal',
    label: 'Penarikan kabel power, kontrol & terminasi MCB',
  },
  {
    unitTag: 'Uji Tekan',
    label: 'Flushing nitrogen, vacuum & leak test sistem',
  },
  {
    unitTag: 'Refrigerant',
    label: 'Pengisian freon sesuai spesifikasi pabrikan',
  },
  {
    unitTag: 'Commissioning',
    label: 'Test run: ukur ampere kompresor, tekanan & delta-T',
  },
  {
    unitTag: 'Serah Terima',
    label: 'Pembersihan area kerja & penandatanganan BAST',
  },
]

export const PREVENTIVE_MAINTENANCE_CHECKLIST_PRESET: ProjectChecklistItemInput[] =
  [
    {
      unitTag: 'Panel & Kontrol',
      label: 'Cek tegangan, arus (Ampere) & kekencangan terminal panel',
    },
    {
      unitTag: 'Evaporator / AHU',
      label: 'Pembersihan coil evaporator, blower & filter udara',
    },
    {
      unitTag: 'Condenser / Chiller',
      label: 'Pembersihan sirip condenser & cek motor fan',
    },
    {
      unitTag: 'Sistem Refrigerant',
      label: 'Cek tekanan suction/discharge & deteksi kebocoran pipa',
    },
    {
      unitTag: 'Drainase',
      label: 'Flushing drain pan & pembersihan jalur pipa kondensat',
    },
    {
      unitTag: 'Performance Check',
      label: 'Kalibrasi thermostat, ukur suhu supply/return & laporan',
    },
  ]

export function getChecklistPreset(
  serviceType: ServiceType,
): ProjectChecklistItemInput[] {
  const source =
    serviceType === 'PREVENTIVE_MAINTENANCE'
      ? PREVENTIVE_MAINTENANCE_CHECKLIST_PRESET
      : INSTALLATION_CHECKLIST_PRESET
  return source.map((item) => ({ ...item }))
}

export const FIELD_NOTE_QUICK_TAGS = [
  'Survey & marking jalur selesai',
  'Pemasangan unit indoor/outdoor selesai',
  'Vacuum & pressure test OK',
  'Cleaning coil, blower & filter selesai',
  'Menunggu kedatangan sparepart',
  'Test commissioning & BAST selesai',
] as const

export const INVOICE_TERM_PRESETS = [
  { key: 'DP_30', label: 'DP 30%', ratio: 0.3 },
  { key: 'PROGRES_50', label: 'Termin Progres 50%', ratio: 0.5 },
  { key: 'PELUNASAN', label: 'Pelunasan Sisa', ratio: 1 },
  { key: 'CUSTOM', label: 'Custom', ratio: null },
] as const
