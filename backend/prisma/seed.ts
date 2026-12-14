/**
 * KaryaOps — Database Seeder (idempotent)
 *
 * Semua record di-`upsert` menggunakan kunci natural (`email`, `quotationCode`,
 * `contractNumber`, `projectCode`, `invoiceNumber`) atau UUID deterministik
 * (untuk model tanpa kolom unik natural), sehingga aman dijalankan berulang kali.
 *
 * Tanggal dihitung relatif terhadap waktu eksekusi agar logika warna pin peta
 * (GREEN / AMBER / RED) selalu konsisten setiap kali seed dijalankan ulang.
 */
import 'dotenv/config';
import bcrypt from 'bcrypt';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient, type Prisma } from '../src/generated/prisma/client.js';

const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DIRECT_URL / DATABASE_URL belum di-set di file .env');
}

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
type Role = 'OWNER' | 'SALES' | 'FIELD_STAFF' | 'FINANCE';
type ClientType = 'NEW_LEAD' | 'ONE_TIME' | 'RETAINER';
type QuotationStatus = 'DRAFT' | 'SENT' | 'NEGOTIATION' | 'WON' | 'LOST';
type ContractStatus = 'DRAFT' | 'PENDING_APPROVAL' | 'APPROVED' | 'SIGNED' | 'REJECTED';
type ProjectStatus =
  | 'PENDING_APPROVAL'
  | 'APPROVED'
  | 'SURVEY'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED';
type ExpenseStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
type InvoiceStatus = 'UNPAID' | 'PARTIAL' | 'PAID' | 'OVERDUE';

const DAY_MS = 24 * 60 * 60 * 1000;
const NOW = Date.now();
/** Offset hari relatif dari sekarang (negatif = masa lalu). */
const day = (offset: number): Date => new Date(NOW + offset * DAY_MS);

/** UUID v4-format deterministik → kunci upsert untuk model tanpa kolom unik natural. */
const sid = (prefix: number, n: number): string =>
  `00000000-0000-4000-8000-${(prefix * 1_000_000 + n).toString().padStart(12, '0')}`;

const ID_PREFIX = { client: 1, log: 2, expense: 3, payment: 4, audit: 5 } as const;

const STORAGE_BASE = `${process.env.SUPABASE_URL ?? 'https://your-project.supabase.co'}/storage/v1/object/public/karyaops-uploads`;
const photoUrl = (code: string, progress: number) =>
  `https://picsum.photos/seed/${code.toLowerCase()}-${progress}/800/600`;
const receiptUrl = (code: string, idx: number) =>
  `${STORAGE_BASE}/receipts/${code}-nota-${String(idx).padStart(2, '0')}.jpg`;

// Audit log dikumpulkan selama proses seed, lalu di-upsert di akhir.
type AuditSeed = {
  userId: string;
  entityName: string;
  entityId: string;
  action: string;
  oldValue?: Prisma.InputJsonObject;
  newValue?: Prisma.InputJsonObject;
  createdAt: Date;
};
const auditQueue: AuditSeed[] = [];

// ---------------------------------------------------------------------------
// 1. Users
// ---------------------------------------------------------------------------
async function seedUsers() {
  const passwordHash = await bcrypt.hash('password123', 10);
  const users: { email: string; fullName: string; role: Role }[] = [
    { email: 'owner@karyaops.id', fullName: 'Budi Santoso', role: 'OWNER' },
    { email: 'sales@karyaops.id', fullName: 'Rina Wulandari', role: 'SALES' },
    { email: 'field@karyaops.id', fullName: 'Andi Pratama', role: 'FIELD_STAFF' },
    { email: 'finance@karyaops.id', fullName: 'Dewi Lestari', role: 'FINANCE' },
  ];

  const result = {} as Record<Role, string>;
  for (const u of users) {
    const user = await prisma.user.upsert({
      where: { email: u.email },
      update: { fullName: u.fullName, role: u.role, password: passwordHash, isActive: true },
      create: { ...u, password: passwordHash },
    });
    result[u.role] = user.id;
  }
  return result;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
async function main() {
  console.log('🌱 Seeding KaryaOps...');
  const U = await seedUsers();
  console.log('  ✔ 4 users');

  // -------------------------------------------------------------------------
  // 2. Clients
  // -------------------------------------------------------------------------
  const clients: Record<
    'celebes' | 'graha' | 'surya' | 'losari',
    {
      companyName: string;
      contactPerson: string;
      phone: string;
      email: string;
      address: string;
      type: ClientType;
      createdAt: Date;
    }
  > = {
    celebes: {
      companyName: 'PT Celebes Properti Nusantara',
      contactPerson: 'H. Muhammad Syarif',
      phone: '+62 811-4420-1188',
      email: 'procurement@celebesproperti.co.id',
      address: 'Jl. Boulevard Raya No. 88, Masale, Panakkukang, Kota Makassar, Sulawesi Selatan 90231',
      type: 'RETAINER',
      createdAt: day(-260),
    },
    graha: {
      companyName: 'PT Graha Kuningan Investama',
      contactPerson: 'Ibu Maya Kartika',
      phone: '+62 812-8890-3421',
      email: 'facility@grahakuningan.co.id',
      address: 'Menara Rasuna Lt. 17, Jl. H.R. Rasuna Said Kav. C-5, Kuningan, Jakarta Selatan 12940',
      type: 'RETAINER',
      createdAt: day(-120),
    },
    surya: {
      companyName: 'PT Surya Bahari Logistik',
      contactPerson: 'Bapak Hendra Wijaya',
      phone: '+62 813-3015-7762',
      email: 'gm@suryabahari.co.id',
      address: 'Jl. Rungkut Industri Raya No. 21, SIER, Rungkut, Kota Surabaya, Jawa Timur 60293',
      type: 'ONE_TIME',
      createdAt: day(-200),
    },
    losari: {
      companyName: 'PT Losari Hospitality Group',
      contactPerson: 'Bapak Arief Rahman',
      phone: '+62 852-5512-9034',
      email: 'arief.rahman@losarihospitality.id',
      address: 'Jl. Penghibur No. 12, Losari, Ujung Pandang, Kota Makassar, Sulawesi Selatan 90111',
      type: 'NEW_LEAD',
      createdAt: day(-21),
    },
  };

  const C = {} as Record<keyof typeof clients, string>;
  let clientIdx = 0;
  for (const [key, data] of Object.entries(clients) as [keyof typeof clients, (typeof clients)[keyof typeof clients]][]) {
    const id = sid(ID_PREFIX.client, ++clientIdx);
    await prisma.client.upsert({
      where: { id },
      update: { ...data, assignedSalesId: U.SALES },
      create: { id, ...data, assignedSalesId: U.SALES },
    });
    C[key] = id;
  }
  console.log('  ✔ 4 clients');

  // -------------------------------------------------------------------------
  // 3. Quotations & Contracts
  // -------------------------------------------------------------------------
  type QuotationSeed = {
    code: string;
    client: keyof typeof C;
    title: string;
    scope: string;
    amount: string;
    status: QuotationStatus;
    createdOffset: number;
    validOffset: number;
    contract?: {
      number: string;
      status: ContractStatus;
      createdOffset: number;
      approvedOffset?: number;
    };
  };

  const quotations: QuotationSeed[] = [
    {
      code: 'QT-2026-001',
      client: 'celebes',
      title: 'Renovasi Fasad & Interior Ruko Boulevard Panakkukang',
      scope:
        'Pembongkaran fasad lama, pemasangan rangka hollow galvanis & panel ACP 4mm, kanopi baja ringan, plafon gypsum lantai 1–2, instalasi listrik & titik lampu, serta pengecatan interior/eksterior (3 unit ruko, 3 lantai).',
      amount: '850000000',
      status: 'WON',
      createdOffset: -80,
      validOffset: -50,
      contract: { number: 'CTR-2026-001', status: 'SIGNED', createdOffset: -72, approvedOffset: -70 },
    },
    {
      code: 'QT-2026-002',
      client: 'celebes',
      title: 'Pembangunan Gedung Kantor Cabang Tamalanrea (2 Lantai)',
      scope:
        'Pekerjaan persiapan & pematangan lahan, pondasi footplat, struktur beton bertulang K-300, atap baja ringan, dinding bata ringan, instalasi MEP, serta finishing lantai granit 60x60. Luas bangunan ±620 m².',
      amount: '1250000000',
      status: 'WON',
      createdOffset: -235,
      validOffset: -205,
      contract: { number: 'CTR-2026-002', status: 'SIGNED', createdOffset: -222, approvedOffset: -220 },
    },
    {
      code: 'QT-2026-003',
      client: 'graha',
      title: 'Fit-out Interior Kantor Lantai 18–19 Menara Rasuna',
      scope:
        'Partisi gypsum & kaca tempered, raised floor, ceiling akustik, instalasi listrik & data, tata udara VRV, pantry, serta furnitur custom untuk area kerja ±1.400 m².',
      amount: '1750000000',
      status: 'WON',
      createdOffset: -100,
      validOffset: -70,
      contract: { number: 'CTR-2026-003', status: 'SIGNED', createdOffset: -86, approvedOffset: -84 },
    },
    {
      code: 'QT-2026-004',
      client: 'surya',
      title: 'Perluasan Gudang & Perkerasan Yard Logistik Rungkut',
      scope:
        'Perluasan gudang struktur baja WF bentang 30 m (±1.800 m²), atap spandek & skylight, perkerasan rigid pavement yard K-350 tebal 25 cm (±2.500 m²), serta drainase keliling.',
      amount: '1380000000',
      status: 'WON',
      createdOffset: -185,
      validOffset: -155,
      contract: { number: 'CTR-2026-004', status: 'SIGNED', createdOffset: -172, approvedOffset: -170 },
    },
    {
      code: 'QT-2026-005',
      client: 'graha',
      title: 'Fit-out Interior Kantor Lantai 20 Menara Rasuna (Ekspansi)',
      scope:
        'Ekspansi area kerja lantai 20: partisi, ceiling, raised floor, ruang meeting kedap suara (4 unit), instalasi MEP, dan integrasi sistem akses kartu dengan lantai 18–19.',
      amount: '1120000000',
      status: 'WON',
      createdOffset: -12,
      validOffset: 18,
      // Kontrak menunggu persetujuan Owner (demo Approval Center).
      contract: { number: 'CTR-2026-005', status: 'PENDING_APPROVAL', createdOffset: -1 },
    },
    {
      code: 'QT-2026-006',
      client: 'losari',
      title: 'Renovasi Lobby & 120 Kamar Hotel Losari Beach',
      scope:
        'Renovasi lobby (lantai marmer, plafon dekoratif, front desk), renovasi 120 kamar (vinyl flooring, wallpaper, kamar mandi, furnitur built-in), serta penggantian sistem pencahayaan LED.',
      amount: '2150000000',
      status: 'NEGOTIATION',
      createdOffset: -14,
      validOffset: 16,
    },
    {
      code: 'QT-2026-007',
      client: 'losari',
      title: 'Instalasi MEP & Fire Protection Hotel Losari Beach',
      scope:
        'Penggantian panel listrik utama, instalasi sprinkler & hydrant sesuai SNI, fire alarm addressable, serta pompa hydrant 500 GPM.',
      amount: '785000000',
      status: 'SENT',
      createdOffset: -5,
      validOffset: 25,
    },
    {
      code: 'QT-2026-008',
      client: 'surya',
      title: 'Pemeliharaan Atap & Talang Gudang Eksisting',
      scope: 'Penggantian atap spandek bocor ±400 m², pembersihan & penggantian talang, serta coating anti karat rangka atap.',
      amount: '185000000',
      status: 'LOST',
      createdOffset: -60,
      validOffset: -30,
    },
  ];

  const termsTemplate = (title: string, value: string) =>
    [
      `1. Lingkup Pekerjaan: ${title} sesuai Rencana Anggaran Biaya (RAB) terlampir.`,
      `2. Nilai Kontrak: Rp ${Number(value).toLocaleString('id-ID')} (sudah termasuk PPN 11%).`,
      '3. Termin Pembayaran: DP 30% setelah SPK terbit, termin progres sesuai Berita Acara Kemajuan Pekerjaan, pelunasan setelah BAST.',
      '4. Masa Pemeliharaan: 90 (sembilan puluh) hari kalender setelah BAST.',
      '5. Denda Keterlambatan: 1‰ (satu per mil) dari nilai kontrak per hari, maksimal 5%.',
      '6. Perselisihan diselesaikan secara musyawarah, atau melalui Pengadilan Negeri domisili Pihak Pertama.',
    ].join('\n');

  const contractIds: Record<string, string> = {};
  for (const q of quotations) {
    const quotation = await prisma.quotation.upsert({
      where: { quotationCode: q.code },
      update: {
        clientId: C[q.client],
        salesId: U.SALES,
        title: q.title,
        scopeOfWork: q.scope,
        totalAmount: q.amount,
        status: q.status,
        validUntil: day(q.validOffset),
      },
      create: {
        quotationCode: q.code,
        clientId: C[q.client],
        salesId: U.SALES,
        title: q.title,
        scopeOfWork: q.scope,
        totalAmount: q.amount,
        status: q.status,
        validUntil: day(q.validOffset),
        createdAt: day(q.createdOffset),
      },
    });

    if (!q.contract) continue;
    const ct = q.contract;
    const isApproved = ct.approvedOffset !== undefined;
    const contractData = {
      quotationId: quotation.id,
      clientId: C[q.client],
      termsAndCond: termsTemplate(q.title, q.amount),
      totalValue: q.amount,
      status: ct.status,
      approvedById: isApproved ? U.OWNER : null,
      approvedAt: isApproved ? day(ct.approvedOffset!) : null,
      signedDocUrl: ct.status === 'SIGNED' ? `${STORAGE_BASE}/contracts/${ct.number}-signed.pdf` : null,
      rejectionReason: null,
    };
    const contract = await prisma.contract.upsert({
      where: { contractNumber: ct.number },
      update: contractData,
      create: { contractNumber: ct.number, ...contractData, createdAt: day(ct.createdOffset) },
    });
    contractIds[ct.number] = contract.id;

    if (isApproved) {
      auditQueue.push({
        userId: U.OWNER,
        entityName: 'Contract',
        entityId: contract.id,
        action: 'APPROVE_CONTRACT',
        oldValue: { status: 'PENDING_APPROVAL' },
        newValue: { status: 'APPROVED', contractNumber: ct.number },
        createdAt: day(ct.approvedOffset!),
      });
    }
  }
  console.log(`  ✔ ${quotations.length} quotations, ${Object.keys(contractIds).length} contracts`);

  // -------------------------------------------------------------------------
  // 4. Projects (SPK) + Logs + Expenses + Invoices + Payments
  // -------------------------------------------------------------------------
  type ProjectSeed = {
    code: string;
    client: keyof typeof C;
    contractNumber: string | null; // null = Repeat Order klien RETAINER
    title: string;
    contractValue: string;
    estimatedCost: string;
    progress: number;
    status: ProjectStatus;
    address: string;
    province: string;
    city: string;
    lat: number;
    lng: number;
    startOffset: number;
    deadlineOffset: number;
    approvedOffset?: number; // tanggal Owner meng-approve SPK
    logs: { offset: number; progress: number; notes: string }[];
    expenses: {
      category: string;
      description: string;
      amount: string;
      status: ExpenseStatus;
      offset: number;
      approver?: 'FINANCE' | 'OWNER';
      rejectionReason?: string;
    }[];
    invoices: {
      number: string;
      amount: string;
      dueOffset: number;
      status: InvoiceStatus;
      createdOffset: number;
      payments: { amount: string; offset: number; method: string }[];
    }[];
  };

  const projects: ProjectSeed[] = [
    // 🟢 GREEN — Makassar / Panakkukang: on track, semua tagihan lunas, biaya di bawah RAB.
    {
      code: 'SPK-2026-001',
      client: 'celebes',
      contractNumber: 'CTR-2026-001',
      title: 'Renovasi Fasad & Interior Ruko Boulevard Panakkukang',
      contractValue: '850000000',
      estimatedCost: '520000000',
      progress: 65,
      status: 'IN_PROGRESS',
      address: 'Jl. Boulevard Raya Ruko Jasper Blok D No. 7–9, Masale, Panakkukang',
      province: 'Sulawesi Selatan',
      city: 'Kota Makassar',
      lat: -5.153,
      lng: 119.4462,
      startOffset: -60,
      deadlineOffset: 45,
      approvedOffset: -62,
      logs: [
        { offset: -55, progress: 15, notes: 'Pembongkaran fasad lama dan pembersihan area kerja selesai. Scaffolding terpasang di sisi depan ruko.' },
        { offset: -38, progress: 35, notes: 'Pekerjaan rangka kanopi baja ringan selesai, pemasangan rangka hollow ACP mencapai 60%.' },
        { offset: -20, progress: 50, notes: 'Pemasangan panel ACP fasad selesai. Mulai pekerjaan plafon gypsum lantai 1–2.' },
        { offset: -3, progress: 65, notes: 'Instalasi listrik & titik lampu interior 80%. Pengecatan dinding interior lantai 1 dimulai.' },
      ],
      expenses: [
        { category: 'Sewa Alat', description: 'Sewa scaffolding 2 bulan (120 set)', amount: '18750000', status: 'APPROVED', offset: -56 },
        { category: 'Material', description: 'Rangka hollow galvanis & panel ACP 4mm (PVDF)', amount: '128500000', status: 'APPROVED', offset: -50 },
        { category: 'Upah Tenaga Kerja', description: 'Upah tukang & kenek periode 1 (12 orang × 30 hari)', amount: '96000000', status: 'APPROVED', offset: -30 },
        { category: 'Material', description: 'Gypsum board 9mm, rangka plafon, dan cat Jotun interior', amount: '42300000', status: 'APPROVED', offset: -18 },
      ],
      invoices: [
        {
          number: 'INV-2026-001',
          amount: '255000000',
          dueOffset: -50,
          status: 'PAID',
          createdOffset: -60,
          payments: [{ amount: '255000000', offset: -52, method: 'Transfer Bank BCA' }],
        },
      ],
    },

    // 🟢 GREEN — Makassar / Tamalanrea: COMPLETED & lunas (sumber utama realNetProfit).
    {
      code: 'SPK-2026-002',
      client: 'celebes',
      contractNumber: 'CTR-2026-002',
      title: 'Pembangunan Gedung Kantor Cabang Tamalanrea (2 Lantai)',
      contractValue: '1250000000',
      estimatedCost: '800000000',
      progress: 100,
      status: 'COMPLETED',
      address: 'Jl. Perintis Kemerdekaan Km. 10, Tamalanrea Indah, Tamalanrea',
      province: 'Sulawesi Selatan',
      city: 'Kota Makassar',
      lat: -5.1306,
      lng: 119.4879,
      startOffset: -210,
      deadlineOffset: -25,
      approvedOffset: -214,
      logs: [
        { offset: -200, progress: 10, notes: 'Pekerjaan persiapan, pematangan lahan, dan pemasangan bowplank selesai.' },
        { offset: -160, progress: 30, notes: 'Pengecoran pondasi footplat dan sloof selesai. Uji slump beton memenuhi syarat.' },
        { offset: -110, progress: 55, notes: 'Struktur kolom & balok lantai 2 selesai dicor. Bekisting mulai dibongkar.' },
        { offset: -65, progress: 80, notes: 'Atap baja ringan terpasang, dinding bata ringan selesai, instalasi MEP berjalan.' },
        { offset: -30, progress: 100, notes: 'Finishing selesai. Berita Acara Serah Terima (BAST) ditandatangani klien.' },
      ],
      expenses: [
        { category: 'Material', description: 'Besi beton, semen Tonasa, dan ready mix K-300', amount: '312000000', status: 'APPROVED', offset: -190 },
        { category: 'Sewa Alat', description: 'Sewa excavator PC200 & concrete pump', amount: '38000000', status: 'APPROVED', offset: -185 },
        { category: 'Upah Tenaga Kerja', description: 'Upah borongan struktur & arsitektur', amount: '228000000', status: 'APPROVED', offset: -120 },
        { category: 'Operasional', description: 'Mobilisasi alat, APD/K3, dan konsumsi pekerja', amount: '17500000', status: 'APPROVED', offset: -100, approver: 'OWNER' },
        { category: 'Operasional', description: 'Jamuan makan vendor', amount: '6500000', status: 'REJECTED', offset: -90, rejectionReason: 'Bukan biaya langsung proyek dan tidak disertai nota resmi.' },
        { category: 'Material', description: 'Atap baja ringan, bata ringan, dan granit 60x60', amount: '146500000', status: 'APPROVED', offset: -70 },
      ],
      invoices: [
        { number: 'INV-2026-002', amount: '500000000', dueOffset: -195, status: 'PAID', createdOffset: -208, payments: [{ amount: '500000000', offset: -197, method: 'Transfer Bank Mandiri' }] },
        { number: 'INV-2026-003', amount: '375000000', dueOffset: -95, status: 'PAID', createdOffset: -108, payments: [{ amount: '375000000', offset: -98, method: 'Transfer Bank Mandiri' }] },
        {
          number: 'INV-2026-004',
          amount: '375000000',
          dueOffset: -15,
          status: 'PAID',
          createdOffset: -29,
          payments: [
            { amount: '200000000', offset: -22, method: 'Transfer Bank Mandiri' },
            { amount: '175000000', offset: -16, method: 'Transfer Bank Mandiri' },
          ],
        },
      ],
    },

    // 🔴 RED — Makassar / Losari: OVER BUDGET (approved expenses 412,5 jt > RAB 380 jt).
    {
      code: 'SPK-2026-003',
      client: 'celebes',
      contractNumber: null, // Repeat Order klien RETAINER
      title: 'Revitalisasi Pedestrian & Landscape Kawasan Pantai Losari',
      contractValue: '600000000',
      estimatedCost: '380000000',
      progress: 80,
      status: 'IN_PROGRESS',
      address: 'Jl. Penghibur, Anjungan Pantai Losari, Losari, Ujung Pandang',
      province: 'Sulawesi Selatan',
      city: 'Kota Makassar',
      lat: -5.1437,
      lng: 119.407,
      startOffset: -90,
      deadlineOffset: 15,
      approvedOffset: -92,
      logs: [
        { offset: -85, progress: 20, notes: 'Pembongkaran paving lama & pekerjaan galian saluran drainase selesai.' },
        { offset: -60, progress: 45, notes: 'Pemasangan batu andesit pedestrian sisi utara selesai 70%.' },
        { offset: -35, progress: 65, notes: 'Harga batu andesit naik ±18%, pengadaan tambahan untuk sisi selatan. Biaya melebihi RAB.' },
        { offset: -6, progress: 80, notes: 'Pemasangan lampu taman & bangku beton selesai. Sisa pekerjaan: penanaman pohon peneduh.' },
      ],
      expenses: [
        { category: 'Material', description: 'Batu andesit bakar 30x60 & paving block K-400', amount: '162500000', status: 'APPROVED', offset: -80 },
        { category: 'Sewa Alat', description: 'Sewa dump truck & vibro roller 3 ton', amount: '45600000', status: 'APPROVED', offset: -70 },
        { category: 'Upah Tenaga Kerja', description: 'Upah tukang batu & tenaga landscape (15 orang)', amount: '118000000', status: 'APPROVED', offset: -50 },
        { category: 'Material', description: 'Lampu taman solar cell, bangku beton precast, pohon ketapang kencana', amount: '86400000', status: 'APPROVED', offset: -30, approver: 'OWNER' },
      ],
      invoices: [
        { number: 'INV-2026-005', amount: '300000000', dueOffset: -80, status: 'PAID', createdOffset: -90, payments: [{ amount: '300000000', offset: -82, method: 'Transfer Bank BNI' }] },
      ],
    },

    // 🟡 AMBER — Jakarta / Kuningan: ada Expense PENDING + Invoice PARTIAL.
    {
      code: 'SPK-2026-004',
      client: 'graha',
      contractNumber: 'CTR-2026-003',
      title: 'Fit-out Interior Kantor Lantai 18–19 Menara Rasuna',
      contractValue: '1750000000',
      estimatedCost: '1150000000',
      progress: 40,
      status: 'IN_PROGRESS',
      address: 'Menara Rasuna Lt. 18–19, Jl. H.R. Rasuna Said Kav. C-5, Karet Kuningan, Setiabudi',
      province: 'DKI Jakarta',
      city: 'Kota Jakarta Selatan',
      lat: -6.2297,
      lng: 106.8295,
      startOffset: -75,
      deadlineOffset: 90,
      approvedOffset: -78,
      logs: [
        { offset: -70, progress: 10, notes: 'Survey ulang dimensi lantai, marking layout partisi, dan proteksi area lift.' },
        { offset: -45, progress: 25, notes: 'Pemasangan raised floor lantai 18 selesai. Rangka partisi gypsum mulai dipasang.' },
        { offset: -10, progress: 40, notes: 'Instalasi kabel data & listrik lantai 18 selesai 70%. Kerja malam sesuai izin pengelola gedung.' },
      ],
      expenses: [
        { category: 'Material', description: 'Partisi gypsum, raised floor, dan ceiling akustik', amount: '285000000', status: 'APPROVED', offset: -60 },
        { category: 'Upah Tenaga Kerja', description: 'Upah tim interior & MEP periode 1–2', amount: '164000000', status: 'APPROVED', offset: -35 },
        { category: 'Material', description: 'Kabel NYM/UTP Cat6, panel listrik, dan lampu LED panel', amount: '72500000', status: 'APPROVED', offset: -20 },
        { category: 'Sewa Alat', description: 'Sewa lift barang & gondola 2 minggu', amount: '48000000', status: 'PENDING', offset: -2 },
        { category: 'Operasional', description: 'Biaya parkir, izin kerja malam, dan security gedung', amount: '7850000', status: 'PENDING', offset: -1 },
      ],
      invoices: [
        { number: 'INV-2026-006', amount: '525000000', dueOffset: -68, status: 'PAID', createdOffset: -75, payments: [{ amount: '525000000', offset: -70, method: 'Transfer Bank Mandiri' }] },
        { number: 'INV-2026-007', amount: '437500000', dueOffset: 10, status: 'PARTIAL', createdOffset: -8, payments: [{ amount: '200000000', offset: -4, method: 'Transfer Bank Mandiri' }] },
      ],
    },

    // ⏳ PENDING_APPROVAL — Jakarta / TB Simatupang: demo Approval SPK (belum ada PIC lapangan).
    {
      code: 'SPK-2026-005',
      client: 'graha',
      contractNumber: null, // Repeat Order klien RETAINER
      title: 'Renovasi Lobby & Area Publik Gedung Graha TB Simatupang',
      contractValue: '920000000',
      estimatedCost: '610000000',
      progress: 0,
      status: 'PENDING_APPROVAL',
      address: 'Jl. TB Simatupang Kav. 18, Cilandak Barat, Cilandak',
      province: 'DKI Jakarta',
      city: 'Kota Jakarta Selatan',
      lat: -6.292,
      lng: 106.809,
      startOffset: 14,
      deadlineOffset: 120,
      logs: [],
      expenses: [],
      invoices: [],
    },

    // 🔴 RED — Surabaya / Rungkut: DEADLINE LEWAT, belum selesai + invoice OVERDUE.
    {
      code: 'SPK-2026-006',
      client: 'surya',
      contractNumber: 'CTR-2026-004',
      title: 'Perluasan Gudang & Perkerasan Yard Logistik Rungkut',
      contractValue: '1380000000',
      estimatedCost: '900000000',
      progress: 70,
      status: 'IN_PROGRESS',
      address: 'Jl. Rungkut Industri Raya No. 21, Kawasan SIER, Rungkut',
      province: 'Jawa Timur',
      city: 'Kota Surabaya',
      lat: -7.3305,
      lng: 112.759,
      startOffset: -160,
      deadlineOffset: -12,
      approvedOffset: -165,
      logs: [
        { offset: -150, progress: 10, notes: 'Pembersihan lahan, pengukuran, dan pemasangan pondasi angkur kolom WF.' },
        { offset: -110, progress: 30, notes: 'Erection kolom & rafter baja WF bentang 30 m selesai 60%.' },
        { offset: -70, progress: 50, notes: 'Struktur baja selesai. Pengecoran rigid pavement yard zona A selesai.' },
        { offset: -30, progress: 62, notes: 'Pengiriman atap spandek tertunda 3 minggu dari supplier. Curah hujan tinggi menghambat pengecoran zona B.' },
        { offset: -8, progress: 70, notes: 'Atap spandek terpasang 50%. Proyek melewati deadline, diajukan lembur percepatan.' },
      ],
      expenses: [
        { category: 'Sewa Alat', description: 'Sewa mobile crane 25 ton (10 hari)', amount: '31500000', status: 'APPROVED', offset: -100 },
        { category: 'Material', description: 'Baja WF 400 & atap spandek 0,45 mm', amount: '268000000', status: 'APPROVED', offset: -120 },
        { category: 'Material', description: 'Beton ready mix K-350 untuk yard (±620 m³)', amount: '176000000', status: 'APPROVED', offset: -80 },
        { category: 'Upah Tenaga Kerja', description: 'Upah tim erection baja & tim pengecoran', amount: '142000000', status: 'APPROVED', offset: -60 },
        { category: 'Operasional', description: 'Biaya lembur percepatan pekerjaan (2 minggu)', amount: '22000000', status: 'PENDING', offset: -3 },
      ],
      invoices: [
        { number: 'INV-2026-008', amount: '414000000', dueOffset: -150, status: 'PAID', createdOffset: -160, payments: [{ amount: '414000000', offset: -152, method: 'Transfer Bank BRI' }] },
        { number: 'INV-2026-009', amount: '414000000', dueOffset: -5, status: 'OVERDUE', createdOffset: -35, payments: [] },
      ],
    },
  ];

  let logCount = 0;
  let expenseCount = 0;
  let invoiceCount = 0;
  let paymentCount = 0;

  for (const [pIdx, p] of projects.entries()) {
    const isApproved = p.status !== 'PENDING_APPROVAL';
    const projectData = {
      clientId: C[p.client],
      contractId: p.contractNumber ? contractIds[p.contractNumber] : null,
      fieldLeadId: isApproved ? U.FIELD_STAFF : null,
      title: p.title,
      contractValue: p.contractValue,
      estimatedCost: p.estimatedCost,
      progressPercent: p.progress,
      status: p.status,
      locationAddress: p.address,
      province: p.province,
      city: p.city,
      latitude: p.lat,
      longitude: p.lng,
      startDate: day(p.startOffset),
      deadline: day(p.deadlineOffset),
    };
    const project = await prisma.project.upsert({
      where: { projectCode: p.code },
      update: projectData,
      create: {
        projectCode: p.code,
        ...projectData,
        createdAt: day(p.approvedOffset !== undefined ? p.approvedOffset - 2 : -1),
      },
    });

    if (p.approvedOffset !== undefined) {
      auditQueue.push({
        userId: U.OWNER,
        entityName: 'Project',
        entityId: project.id,
        action: 'APPROVE_SPK',
        oldValue: { status: 'PENDING_APPROVAL', fieldLeadId: null },
        newValue: { status: 'APPROVED', fieldLeadId: U.FIELD_STAFF, projectCode: p.code },
        createdAt: day(p.approvedOffset),
      });
    }

    // --- Project Logs ---
    for (const [i, log] of p.logs.entries()) {
      const id = sid(ID_PREFIX.log, (pIdx + 1) * 100 + i + 1);
      const data = {
        projectId: project.id,
        fieldStaffId: U.FIELD_STAFF,
        progressPercent: log.progress,
        notes: log.notes,
        photoUrl: photoUrl(p.code, log.progress),
        createdAt: day(log.offset),
      };
      await prisma.projectLog.upsert({ where: { id }, update: data, create: { id, ...data } });
      logCount++;
    }

    // --- Expenses ---
    for (const [i, e] of p.expenses.entries()) {
      const id = sid(ID_PREFIX.expense, (pIdx + 1) * 100 + i + 1);
      const approverId =
        e.status === 'PENDING' ? null : e.approver === 'OWNER' ? U.OWNER : U.FINANCE;
      const data = {
        projectId: project.id,
        submittedById: U.FIELD_STAFF,
        category: e.category,
        description: e.description,
        amount: e.amount,
        receiptUrl: receiptUrl(p.code, i + 1),
        status: e.status,
        approvedById: approverId,
        rejectionReason: e.rejectionReason ?? null,
        expenseDate: day(e.offset),
        createdAt: day(e.offset),
      };
      await prisma.expense.upsert({ where: { id }, update: data, create: { id, ...data } });
      expenseCount++;

      if (e.status !== 'PENDING' && approverId) {
        auditQueue.push({
          userId: approverId,
          entityName: 'Expense',
          entityId: id,
          action: e.status === 'APPROVED' ? 'APPROVE_EXPENSE' : 'REJECT_EXPENSE',
          oldValue: { status: 'PENDING' },
          newValue: {
            status: e.status,
            projectCode: p.code,
            amount: Number(e.amount),
            ...(e.rejectionReason ? { rejectionReason: e.rejectionReason } : {}),
          },
          createdAt: day(e.offset + 1),
        });
      }
    }

    // --- Invoices & Payments ---
    for (const [i, inv] of p.invoices.entries()) {
      const invData = {
        projectId: project.id,
        amount: inv.amount,
        dueDate: day(inv.dueOffset),
        status: inv.status,
      };
      const invoice = await prisma.invoice.upsert({
        where: { invoiceNumber: inv.number },
        update: invData,
        create: { invoiceNumber: inv.number, ...invData, createdAt: day(inv.createdOffset) },
      });
      invoiceCount++;

      let paidSoFar = 0;
      for (const [j, pay] of inv.payments.entries()) {
        const id = sid(ID_PREFIX.payment, (pIdx + 1) * 100 + (i + 1) * 10 + j + 1);
        const data = {
          invoiceId: invoice.id,
          amountPaid: pay.amount,
          paymentDate: day(pay.offset),
          method: pay.method,
          proofUrl: `${STORAGE_BASE}/receipts/${inv.number}-bukti-transfer-${j + 1}.jpg`,
          verifiedById: U.FINANCE,
          createdAt: day(pay.offset),
        };
        await prisma.payment.upsert({ where: { id }, update: data, create: { id, ...data } });
        paymentCount++;

        const before = paidSoFar;
        paidSoFar += Number(pay.amount);
        const statusAfter = paidSoFar >= Number(inv.amount) ? 'PAID' : 'PARTIAL';
        auditQueue.push({
          userId: U.FINANCE,
          entityName: 'Payment',
          entityId: id,
          action: 'RECORD_PAYMENT',
          oldValue: { invoiceNumber: inv.number, totalPaid: before, status: before === 0 ? 'UNPAID' : 'PARTIAL' },
          newValue: {
            invoiceNumber: inv.number,
            amountPaid: Number(pay.amount),
            totalPaid: paidSoFar,
            status: statusAfter,
            method: pay.method,
          },
          createdAt: day(pay.offset),
        });
      }
    }
  }
  console.log(
    `  ✔ ${projects.length} projects, ${logCount} logs, ${expenseCount} expenses, ${invoiceCount} invoices, ${paymentCount} payments`,
  );

  // -------------------------------------------------------------------------
  // 5. Audit Logs (urut kronologis, ID deterministik)
  // -------------------------------------------------------------------------
  auditQueue.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime() || a.action.localeCompare(b.action));
  for (const [i, a] of auditQueue.entries()) {
    const id = sid(ID_PREFIX.audit, i + 1);
    const data = {
      userId: a.userId,
      entityName: a.entityName,
      entityId: a.entityId,
      action: a.action,
      oldValue: a.oldValue,
      newValue: a.newValue,
      createdAt: a.createdAt,
    };
    await prisma.auditLog.upsert({ where: { id }, update: data, create: { id, ...data } });
  }
  console.log(`  ✔ ${auditQueue.length} audit logs`);
  console.log('✅ Seed selesai. Login: owner|sales|field|finance@karyaops.id / password123');
}

main()
  .catch((error) => {
    console.error('❌ Seed gagal:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
