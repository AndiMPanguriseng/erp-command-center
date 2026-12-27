import { ServiceType } from '../../generated/prisma/enums.js';

export interface MepChecklistPresetItem {
  unitTag: string | null;
  label: string;
}

const INSTALLATION_CHECKLIST_PRESET: MepChecklistPresetItem[] = [
  { unitTag: 'Persiapan', label: 'Survey jalur pipa, ducting & titik panel' },
  { unitTag: 'Unit Utama', label: 'Pemasangan & leveling unit Indoor / Outdoor' },
  { unitTag: 'Pemipaan', label: 'Instalasi pipa refrigerant, isolasi & drain' },
  { unitTag: 'Elektrikal', label: 'Penarikan kabel power, kontrol & terminasi MCB' },
  { unitTag: 'Uji Tekan', label: 'Flushing nitrogen, vacuum & leak test sistem' },
  { unitTag: 'Refrigerant', label: 'Pengisian freon sesuai spesifikasi pabrikan' },
  {
    unitTag: 'Commissioning',
    label: 'Test run: ukur ampere kompresor, tekanan & delta-T',
  },
  {
    unitTag: 'Serah Terima',
    label: 'Pembersihan area kerja & penandatanganan BAST',
  },
];

const PREVENTIVE_MAINTENANCE_CHECKLIST_PRESET: MepChecklistPresetItem[] = [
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
];

export function getMepChecklistPreset(
  serviceType: ServiceType,
): MepChecklistPresetItem[] {
  return serviceType === ServiceType.PREVENTIVE_MAINTENANCE
    ? PREVENTIVE_MAINTENANCE_CHECKLIST_PRESET
    : INSTALLATION_CHECKLIST_PRESET;
}
