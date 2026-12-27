import type { LucideIcon } from 'lucide-react'
import {
  Banknote,
  Briefcase,
  ClipboardCheck,
  ClipboardList,
  FileSignature,
  FileText,
  FolderKanban,
  History,
  LayoutDashboard,
  Map,
  PieChart,
  ReceiptText,
  ScrollText,
  TrendingUp,
  Users,
  Wallet,
  Zap,
} from 'lucide-react'
import type { Role } from '@/types/auth'

export interface AppRoute {
  path: string
  title: string
  description: string
  icon: LucideIcon
  roles: Role[]
}

export const APP_ROUTES: AppRoute[] = [
  {
    path: '/dashboard',
    title: 'Executive Dashboard',
    description:
      'Ringkasan KPI, tren estimasi vs profit riil, dan aktivitas terbaru perusahaan.',
    icon: LayoutDashboard,
    roles: ['OWNER'],
  },
  {
    path: '/approvals',
    title: 'Approval Center',
    description:
      'Tinjau dan setujui kontrak serta SPK yang menunggu keputusan Owner.',
    icon: ClipboardCheck,
    roles: ['OWNER'],
  },
  {
    path: '/map',
    title: 'Command Center',
    description:
      'Peta interaktif seluruh proyek dengan status progres, biaya, dan pembayaran.',
    icon: Map,
    roles: ['OWNER'],
  },
  {
    path: '/projects',
    title: 'Daftar Proyek',
    description:
      'Pantau seluruh SPK, progres lapangan, dan kesehatan finansial proyek.',
    icon: FolderKanban,
    roles: ['OWNER'],
  },
  {
    path: '/finance-summary',
    title: 'Ringkasan Keuangan',
    description:
      'Gambaran kas masuk, kas keluar disetujui, dan piutang menunggak perusahaan.',
    icon: Wallet,
    roles: ['OWNER'],
  },
  {
    path: '/audit',
    title: 'Audit Trail',
    description:
      'Jejak aktivitas krusial lintas modul beserta pelaku dan waktunya.',
    icon: ScrollText,
    roles: ['OWNER'],
  },
  {
    path: '/finance',
    title: 'Dashboard Keuangan',
    description:
      'Ringkasan arus kas, piutang, dan profit riil untuk tim Finance.',
    icon: Wallet,
    roles: ['FINANCE'],
  },
  {
    path: '/finance/expenses',
    title: 'Approval Biaya',
    description:
      'Verifikasi klaim biaya lapangan beserta foto struk sebelum disetujui.',
    icon: ReceiptText,
    roles: ['FINANCE'],
  },
  {
    path: '/finance/invoices',
    title: 'Invoice & Pembayaran',
    description:
      'Buat tagihan proyek dan catat pembayaran yang masuk.',
    icon: FileText,
    roles: ['FINANCE'],
  },
  {
    path: '/finance/receivables',
    title: 'Piutang AR',
    description:
      'Pantau tagihan belum lunas, jatuh tempo, dan sisa piutang klien.',
    icon: Banknote,
    roles: ['FINANCE'],
  },
  {
    path: '/finance/profit',
    title: 'Profit Proyek',
    description:
      'Analisis estimasi vs realisasi profit untuk setiap proyek berjalan.',
    icon: PieChart,
    roles: ['FINANCE'],
  },
  {
    path: '/sales',
    title: 'Sales Pipeline',
    description:
      'Kelola peluang penjualan dari lead baru hingga deal dimenangkan.',
    icon: TrendingUp,
    roles: ['SALES'],
  },
  {
    path: '/sales/clients',
    title: 'Master Klien',
    description:
      'Direktori klien baru, one-time, dan retainer beserta riwayat proyeknya.',
    icon: Users,
    roles: ['SALES'],
  },
  {
    path: '/sales/quotations',
    title: 'Quotation',
    description:
      'Susun penawaran, pantau status negosiasi, dan konversi menjadi kontrak.',
    icon: FileText,
    roles: ['SALES'],
  },
  {
    path: '/sales/contracts',
    title: 'Kontrak',
    description:
      'Pantau approval kontrak, unggah dokumen bertanda tangan, dan cetak PDF.',
    icon: FileSignature,
    roles: ['SALES'],
  },
  {
    path: '/sales/projects',
    title: 'SPK Saya',
    description:
      'Ajukan SPK baru, pantau approval Owner, dan lihat progres proyek Anda.',
    icon: Briefcase,
    roles: ['SALES'],
  },
  {
    path: '/sales/repeat-order',
    title: 'Repeat Order Cepat',
    description:
      'Ajukan SPK ulang untuk klien retainer dengan tarif kontrak terakhir.',
    icon: Zap,
    roles: ['SALES'],
  },
  {
    path: '/field/tasks',
    title: 'Tugas Saya',
    description:
      'Daftar tugas lapangan yang ditugaskan kepada Anda beserta detail SPK.',
    icon: ClipboardList,
    roles: ['FIELD_STAFF'],
  },
  {
    path: '/field/expenses',
    title: 'Klaim Biaya',
    description:
      'Ajukan klaim biaya lapangan lengkap dengan foto struk pendukung.',
    icon: ReceiptText,
    roles: ['FIELD_STAFF'],
  },
  {
    path: '/field/history',
    title: 'Riwayat',
    description:
      'Riwayat progres, klaim biaya, dan profil akun staf lapangan.',
    icon: History,
    roles: ['FIELD_STAFF'],
  },
]

export function getNavigationForRole(role: Role): AppRoute[] {
  return APP_ROUTES.filter((route) => route.roles.includes(role))
}

export function getRoleHomePath(role: Role): string {
  return getNavigationForRole(role)[0]?.path ?? '/login'
}

export function getPageTitle(pathname: string): string {
  if (pathname === '/sales/quotations/new') {
    return 'Buat Quotation & RAB'
  }

  if (pathname.startsWith('/projects/')) {
    return 'Detail Proyek'
  }

  if (pathname === '/profile') {
    return 'Profil Pengguna'
  }

  const match = APP_ROUTES.filter(
    (route) =>
      pathname === route.path || pathname.startsWith(`${route.path}/`),
  ).sort((a, b) => b.path.length - a.path.length)[0]

  return match?.title ?? 'KaryaOps'
}
