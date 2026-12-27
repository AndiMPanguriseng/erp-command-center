/**
 * KaryaOps — Database Seeder (idempotent)
 * Showcase: PT KaryaOps Teknik Nusantara (MEP & HVAC Engineering Services — B2B)
 *
 * Semua record di-`upsert` menggunakan kunci natural (`email`, `quotationCode`,
 * `contractNumber`, `projectCode`, `invoiceNumber`) atau UUID deterministik
 * (untuk model tanpa kolom unik natural), sehingga aman dijalankan berulang kali.
 *
 * Tanggal dihitung relatif terhadap waktu eksekusi agar logika warna pin peta
 * (GREEN / AMBER / RED) & alert dashboard selalu konsisten setiap seed dijalankan.
 */
import 'dotenv/config';
import bcrypt from 'bcrypt';
import { PrismaPg } from '@prisma/adapter-pg';
import { Prisma, PrismaClient } from '../src/generated/prisma/client.js';

const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DIRECT_URL / DATABASE_URL belum di-set di file .env');
}

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

// ---------------------------------------------------------------------------
// Helpers & Types
// ---------------------------------------------------------------------------
type Role = 'OWNER' | 'SALES' | 'FIELD_STAFF' | 'FINANCE';
type ClientType = 'NEW_LEAD' | 'ONE_TIME' | 'RETAINER';
type ServiceType = 'INSTALLATION' | 'PREVENTIVE_MAINTENANCE';
type RabItemCategory = 'JASA' | 'MATERIAL';
type QuotationStatus = 'DRAFT' | 'SENT' | 'NEGOTIATION' | 'WON' | 'LOST';
type ContractStatus =
  | 'DRAFT'
  | 'PENDING_APPROVAL'
  | 'APPROVED'
  | 'SIGNED'
  | 'REJECTED';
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
const day = (offset: number): Date => new Date(NOW + offset * DAY_MS);

/** UUID v4-format deterministik -> kunci upsert untuk model tanpa kolom unik natural. */
const sid = (prefix: number, n: number): string =>
  `00000000-0000-4000-8000-${(prefix * 1_000_000 + n).toString().padStart(12, '0')}`;

const ID_PREFIX = {
  client: 1,
  log: 2,
  expense: 3,
  payment: 4,
  audit: 5,
  qItem: 6,
  checklist: 7,
} as const;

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
    {
      email: 'field@karyaops.id',
      fullName: 'Andi Pratama',
      role: 'FIELD_STAFF',
    },
    { email: 'finance@karyaops.id', fullName: 'Dewi Lestari', role: 'FINANCE' },
  ];

  const result = {} as Record<Role, string>;
  for (const u of users) {
    const user = await prisma.user.upsert({
      where: { email: u.email },
      update: {
        fullName: u.fullName,
        role: u.role,
        password: passwordHash,
        isActive: true,
      },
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
  console.log('🌱 Seeding KaryaOps (PT KaryaOps Teknik Nusantara — MEP & HVAC)...');
  const U = await seedUsers();
  console.log('  ✔ 4 users');

  // -------------------------------------------------------------------------
  // 2. Clients (MEP & HVAC B2B)
  // -------------------------------------------------------------------------
  const clients: Record<
    'celebes' | 'graha' | 'surya' | 'losari' | 'maros',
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
      companyName: 'PT Celebes Graha Medika (RS Care Panakkukang)',
      contactPerson: 'H. Muhammad Syarif',
      phone: '+62 811-4420-1188',
      email: 'engineering@celebesmedika.co.id',
      address:
        'Jl. Boulevard Raya No. 88, Masale, Panakkukang, Kota Makassar, Sulawesi Selatan 90231',
      type: 'RETAINER',
      createdAt: day(-260),
    },
    graha: {
      companyName: 'PT Graha Kuningan Propertindo',
      contactPerson: 'Ibu Maya Kartika',
      phone: '+62 812-8890-3421',
      email: 'building.ops@grahakuningan.co.id',
      address:
        'Menara Rasuna Lt. 17, Jl. H.R. Rasuna Said Kav. C-5, Kuningan, Jakarta Selatan 12940',
      type: 'RETAINER',
      createdAt: day(-140),
    },
    surya: {
      companyName: 'PT Surya Coldchain Logistik',
      contactPerson: 'Bapak Hendra Wijaya',
      phone: '+62 813-3015-7762',
      email: 'plant.manager@suryacoldchain.co.id',
      address:
        'Jl. Rungkut Industri Raya No. 21, SIER, Rungkut, Kota Surabaya, Jawa Timur 60293',
      type: 'ONE_TIME',
      createdAt: day(-180),
    },
    losari: {
      companyName: 'PT Losari Hospitality Group',
      contactPerson: 'Bapak Arief Rahman',
      phone: '+62 852-5512-9034',
      email: 'chief.eng@losarihospitality.id',
      address:
        'Jl. Penghibur No. 12, Losari, Ujung Pandang, Kota Makassar, Sulawesi Selatan 90111',
      type: 'NEW_LEAD',
      createdAt: day(-18),
    },
    maros: {
      companyName: 'PT Bosowa Agro Industri',
      contactPerson: 'Ibu Nadia Kusuma',
      phone: '+62 811-4109-8821',
      email: 'procurement@bosowaagro.co.id',
      address:
        'Kawasan Pergudangan & Industri KIMA Kav. 14, Tamalanrea, Kota Makassar 90245',
      type: 'ONE_TIME',
      createdAt: day(-45),
    },
  };

  const C = {} as Record<keyof typeof clients, string>;
  let clientIdx = 0;
  for (const [key, data] of Object.entries(clients) as [
    keyof typeof clients,
    (typeof clients)[keyof typeof clients],
  ][]) {
    const id = sid(ID_PREFIX.client, ++clientIdx);
    await prisma.client.upsert({
      where: { id },
      update: { ...data, assignedSalesId: U.SALES },
      create: { id, ...data, assignedSalesId: U.SALES },
    });
    C[key] = id;
  }
  console.log(`  ✔ ${Object.keys(C).length} clients`);

  // -------------------------------------------------------------------------
  // 3. Quotations (RAB/BOQ + PPN 11%) & Contracts
  // -------------------------------------------------------------------------
  type RabItemSeed = {
    category: RabItemCategory;
    description: string;
    quantity: string;
    unit: string;
    unitPrice: string;
  };

  type QuotationSeed = {
    code: string;
    client: keyof typeof C;
    serviceType: ServiceType;
    title: string;
    scope: string;
    taxRate: number;
    items: RabItemSeed[];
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
      serviceType: 'INSTALLATION',
      title: 'Instalasi Chiller Sentral 2x250 TR & AHU Ruang Operasi',
      scope:
        'Pengadaan & instalasi 2 unit Water-Cooled Chiller 250 TR, 4 unit AHU HEPA filter ruang bedah, pemipaan chilled water isolasi Armaflex, serta panel kontrol DDC & Test Commissioning.',
      taxRate: 11,
      items: [
        {
          category: 'MATERIAL',
          description: 'Unit Water-Cooled Chiller 250 TR + Cooling Tower',
          quantity: '2',
          unit: 'Unit',
          unitPrice: '310000000',
        },
        {
          category: 'MATERIAL',
          description: 'Air Handling Unit (AHU) Medical Grade HEPA Filter',
          quantity: '4',
          unit: 'Unit',
          unitPrice: '45000000',
        },
        {
          category: 'MATERIAL',
          description: 'Pipa Chilled Water Sch.40 + Isolasi & Valve Set',
          quantity: '1',
          unit: 'Lot',
          unitPrice: '115000000',
        },
        {
          category: 'JASA',
          description: 'Jasa Instalasi, Flushing, Balancing & Commissioning',
          quantity: '1',
          unit: 'Lot',
          unitPrice: '85000000',
        },
      ],
      status: 'WON',
      createdOffset: -80,
      validOffset: -50,
      contract: {
        number: 'CTR-2026-001',
        status: 'SIGNED',
        createdOffset: -72,
        approvedOffset: -70,
      },
    },
    {
      code: 'QT-2026-002',
      client: 'graha',
      serviceType: 'INSTALLATION',
      title: 'Retrofit Sistem HVAC VRV IV & Panel Kontrol Lt. 18–19',
      scope:
        'Pembongkaran unit split eksisting, instalasi 4 unit Outdoor VRV IV, 28 unit Indoor Cassette, pemipaan tembaga refrigran, drainase, dan integrasi central controller.',
      taxRate: 11,
      items: [
        {
          category: 'MATERIAL',
          description: 'Outdoor Unit VRV IV 20 HP High Efficiency',
          quantity: '4',
          unit: 'Unit',
          unitPrice: '145000000',
        },
        {
          category: 'MATERIAL',
          description: 'Indoor Unit Ceiling Cassette 4-Way + Remote Wired',
          quantity: '28',
          unit: 'Unit',
          unitPrice: '16500000',
        },
        {
          category: 'MATERIAL',
          description: 'Pipa Tembaga ASTM B280, Refnet Joint & Kabel Kontrol',
          quantity: '1',
          unit: 'Lot',
          unitPrice: '198000000',
        },
        {
          category: 'JASA',
          description: 'Jasa Pemasangan, Vacuum, Charging Freon R410A & Testing',
          quantity: '1',
          unit: 'Lot',
          unitPrice: '160000000',
        },
      ],
      status: 'WON',
      createdOffset: -100,
      validOffset: -70,
      contract: {
        number: 'CTR-2026-002',
        status: 'SIGNED',
        createdOffset: -86,
        approvedOffset: -84,
      },
    },
    {
      code: 'QT-2026-003',
      client: 'surya',
      serviceType: 'INSTALLATION',
      title: 'Instalasi Sistem Cold Storage -20°C & Panel LVMDP 800A',
      scope:
        'Instalasi condensing unit bitzer 40 HP, evaporator blast freezer, panel LVMDP 800A dengan ATS/AMF, dan instalasi sensor monitoring suhu digital.',
      taxRate: 11,
      items: [
        {
          category: 'MATERIAL',
          description: 'Condensing Unit Semi-Hermetic 40 HP + Evaporator',
          quantity: '3',
          unit: 'Set',
          unitPrice: '195000000',
        },
        {
          category: 'MATERIAL',
          description: 'Panel LVMDP 800A Schneider + Kapasitor Bank',
          quantity: '1',
          unit: 'Unit',
          unitPrice: '215000000',
        },
        {
          category: 'JASA',
          description: 'Jasa Instalasi Mekanikal, Elektrikal & Uji Beban',
          quantity: '1',
          unit: 'Lot',
          unitPrice: '145000000',
        },
      ],
      status: 'WON',
      createdOffset: -175,
      validOffset: -145,
      contract: {
        number: 'CTR-2026-003',
        status: 'SIGNED',
        createdOffset: -165,
        approvedOffset: -163,
      },
    },
    {
      code: 'QT-2026-004',
      client: 'graha',
      serviceType: 'INSTALLATION',
      title: 'Ekspansi Sistem VRV & Fresh Air AHU Lantai 20 Menara Rasuna',
      scope:
        'Instalasi 2 unit Outdoor VRV 16 HP, 14 unit Indoor Ducted, 1 unit Fresh Air AHU 4000 CFM, dan balancing damper seluruh ruang meeting.',
      taxRate: 11,
      items: [
        {
          category: 'MATERIAL',
          description: 'Outdoor VRV 16 HP & 14 Indoor Concealed Duct',
          quantity: '1',
          unit: 'Lot',
          unitPrice: '485000000',
        },
        {
          category: 'MATERIAL',
          description: 'Fresh Air AHU 4000 CFM + Ducting BJLS Terisolasi',
          quantity: '1',
          unit: 'Set',
          unitPrice: '165000000',
        },
        {
          category: 'JASA',
          description: 'Jasa Instalasi Ducting, Kelistrikan & Balancing Udara',
          quantity: '1',
          unit: 'Lot',
          unitPrice: '110000000',
        },
      ],
      status: 'WON',
      createdOffset: -10,
      validOffset: 20,
      // Owner Approval Center Demo (Gerbang 1)
      contract: {
        number: 'CTR-2026-004',
        status: 'PENDING_APPROVAL',
        createdOffset: -2,
      },
    },
    {
      code: 'QT-2026-005',
      client: 'maros',
      serviceType: 'INSTALLATION',
      title: 'Instalasi Exhaust Ducting & Dust Collector Area Produksi',
      scope:
        'Fabrikasi & pemasangan ducting BJLS 1.0 mm sepanjang 180 m, 2 unit Centrifugal Blower 15 kW, dan panel inverter VSD.',
      taxRate: 11,
      items: [
        {
          category: 'MATERIAL',
          description: 'Centrifugal Blower 15 kW + Inverter Panel VSD',
          quantity: '2',
          unit: 'Set',
          unitPrice: '95000000',
        },
        {
          category: 'MATERIAL',
          description: 'Ducting BJLS 1.0mm + Support Hanger Galvanis',
          quantity: '180',
          unit: 'm',
          unitPrice: '850000',
        },
        {
          category: 'JASA',
          description: 'Jasa Fabrikasi, Pemasangan & Uji Airflow (CFM)',
          quantity: '1',
          unit: 'Lot',
          unitPrice: '72000000',
        },
      ],
      status: 'WON',
      createdOffset: -15,
      validOffset: 15,
      // Sales Action Hub Demo: Kontrak APPROVED menunggu Upload TTD
      contract: {
        number: 'CTR-2026-005',
        status: 'APPROVED',
        createdOffset: -7,
        approvedOffset: -3,
      },
    },
    {
      code: 'QT-2026-006',
      client: 'losari',
      serviceType: 'INSTALLATION',
      title: 'Pengadaan & Instalasi 24 Unit AC Cassette & VRF Hotel Losari',
      scope:
        'Penggantian AC kamar & ballroom lantai 1–3 dengan sistem VRF inverter hemat energi, lengkap dengan instalasi pipa drain & panel kontrol.',
      taxRate: 11,
      items: [
        {
          category: 'MATERIAL',
          description: 'Sistem VRF Inverter 48 HP + 24 Indoor Unit',
          quantity: '1',
          unit: 'Lot',
          unitPrice: '540000000',
        },
        {
          category: 'JASA',
          description: 'Jasa Bongkar Pasang Malam & Commissioning',
          quantity: '1',
          unit: 'Lot',
          unitPrice: '115000000',
        },
      ],
      status: 'NEGOTIATION',
      createdOffset: -14,
      validOffset: 4, // Hampir expired <= 7 hari!
    },
    {
      code: 'QT-2026-007',
      client: 'losari',
      serviceType: 'PREVENTIVE_MAINTENANCE',
      title: 'Kontrak Preventive Maintenance Chiller & Pompa Hydrant (1 Tahun)',
      scope:
        'Kunjungan servis rutin bulanan (12x/tahun) mencakup pembersihan kondensor/evaporator, pengecekan panel listrik, uji pompa hydrant & laporan checklist teknis.',
      taxRate: 11,
      items: [
        {
          category: 'JASA',
          description: 'Jasa Maintenance Bulanan Chiller, AHU & Pompa Hydrant',
          quantity: '12',
          unit: 'Bulan',
          unitPrice: '14500000',
        },
        {
          category: 'MATERIAL',
          description: 'Paket Chemical Descaling, Filter & Consumables',
          quantity: '12',
          unit: 'Bulan',
          unitPrice: '3500000',
        },
      ],
      status: 'SENT',
      createdOffset: -5,
      validOffset: 3, // Hampir expired <= 7 hari!
    },
  ];

  const termsTemplate = (title: string, totalNum: number, taxRate: number) =>
    [
      `1. Lingkup Pekerjaan MEP/HVAC: ${title} sesuai Rencana Anggaran Biaya (RAB/BOQ) terlampir oleh PT KaryaOps Teknik Nusantara.`,
      `2. Nilai Kontrak: Rp ${totalNum.toLocaleString('id-ID')} (${taxRate > 0 ? `sudah termasuk PPN ${taxRate}%` : 'nett'}).`,
      '3. Termin Pembayaran: DP 30% setelah SPK terbit, termin progres 50% sesuai Berita Acara Pemeriksaan Pekerjaan, pelunasan 20% setelah BAST & Test Commissioning.',
      '4. Garansi & Pemeliharaan: 90 (sembilan puluh) hari kalender untuk jasa instalasi dan sesuai garansi pabrikan untuk unit/sparepart resmi.',
      '5. K3 & Akses Lapangan: Pihak Kedua menyediakan akses ruang mesin/panel/shaft serta izin kerja gedung selama jam operasional teknis.',
      '6. Perselisihan diselesaikan secara musyawarah, atau melalui Pengadilan Negeri domisili Pihak Pertama.',
    ].join('\n');

  const contractIds: Record<string, string> = {};
  for (const [qIdx, q] of quotations.entries()) {
    const zero = new Prisma.Decimal(0);
    const computedItems = q.items.map((item, idx) => {
      const qty = new Prisma.Decimal(item.quantity);
      const price = new Prisma.Decimal(item.unitPrice);
      const lineTotal = qty.mul(price).toDecimalPlaces(2);
      return {
        id: sid(ID_PREFIX.qItem, (qIdx + 1) * 100 + idx + 1),
        category: item.category,
        description: item.description,
        quantity: qty,
        unit: item.unit,
        unitPrice: price,
        lineTotal,
        sortOrder: idx,
      };
    });

    const subtotalDec = computedItems.reduce(
      (sum, item) => sum.add(item.lineTotal),
      zero,
    );
    const taxRateDec = new Prisma.Decimal(q.taxRate);
    const taxAmountDec = subtotalDec
      .mul(taxRateDec)
      .div(100)
      .toDecimalPlaces(2);
    const totalDec = subtotalDec.add(taxAmountDec);

    const quotation = await prisma.quotation.upsert({
      where: { quotationCode: q.code },
      update: {
        clientId: C[q.client],
        salesId: U.SALES,
        serviceType: q.serviceType,
        title: q.title,
        scopeOfWork: q.scope,
        subtotal: subtotalDec,
        taxRate: taxRateDec,
        taxAmount: taxAmountDec,
        totalAmount: totalDec,
        status: q.status,
        validUntil: day(q.validOffset),
      },
      create: {
        quotationCode: q.code,
        clientId: C[q.client],
        salesId: U.SALES,
        serviceType: q.serviceType,
        title: q.title,
        scopeOfWork: q.scope,
        subtotal: subtotalDec,
        taxRate: taxRateDec,
        taxAmount: taxAmountDec,
        totalAmount: totalDec,
        status: q.status,
        validUntil: day(q.validOffset),
        createdAt: day(q.createdOffset),
      },
    });

    await prisma.quotationItem.deleteMany({
      where: { quotationId: quotation.id },
    });
    await prisma.quotationItem.createMany({
      data: computedItems.map((item) => ({
        ...item,
        quotationId: quotation.id,
      })),
    });

    if (!q.contract) continue;
    const ct = q.contract;
    const isApproved = ct.approvedOffset !== undefined;
    const contractData = {
      quotationId: quotation.id,
      clientId: C[q.client],
      termsAndCond: termsTemplate(q.title, totalDec.toNumber(), q.taxRate),
      totalValue: totalDec,
      status: ct.status,
      approvedById: isApproved ? U.OWNER : null,
      approvedAt: isApproved ? day(ct.approvedOffset!) : null,
      signedDocUrl: null,
      rejectionReason: null,
    };
    const contract = await prisma.contract.upsert({
      where: { contractNumber: ct.number },
      update: contractData,
      create: {
        contractNumber: ct.number,
        ...contractData,
        createdAt: day(ct.createdOffset),
      },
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
  console.log(
    `  ✔ ${quotations.length} quotations (with RAB items), ${Object.keys(contractIds).length} contracts`,
  );

  // -------------------------------------------------------------------------
  // 4. Projects (SPK) + Checklists + Logs + MEP Expenses + Invoices + Payments
  // -------------------------------------------------------------------------
  type ChecklistSeed = {
    unitTag: string;
    label: string;
    isChecked: boolean;
  };

  type ProjectSeed = {
    code: string;
    client: keyof typeof C;
    contractNumber: string | null; // null = Repeat Order klien RETAINER
    serviceType: ServiceType;
    title: string;
    unitSummary: string;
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
    approvedOffset?: number;
    checklist: ChecklistSeed[];
    logs: { offset: number; progress: number; notes: string }[];
    expenses: {
      category:
        | 'SPAREPART'
        | 'CONSUMABLES'
        | 'EQUIPMENT_RENTAL'
        | 'TRANSPORT'
        | 'SUBCONTRACTOR'
        | 'OTHER';
      description: string;
      amount: string;
      status: ExpenseStatus;
      offset: number;
      approver?: 'FINANCE' | 'OWNER';
      rejectionReason?: string;
    }[];
    invoices: {
      number: string;
      termLabel: string;
      taxRate: number;
      amount: string;
      dueOffset: number;
      status: InvoiceStatus;
      createdOffset: number;
      payments: { amount: string; offset: number; method: string }[];
    }[];
  };

  const projects: ProjectSeed[] = [
    // 🟢 GREEN — Makassar / Panakkukang: Instalasi Chiller & AHU on track
    {
      code: 'SPK-2026-001',
      client: 'celebes',
      contractNumber: 'CTR-2026-001',
      serviceType: 'INSTALLATION',
      title: 'Instalasi Chiller Sentral 2x250 TR & AHU Ruang Operasi',
      unitSummary: '2x Water-Cooled Chiller 250 TR, 4x AHU Medical Grade',
      contractValue: '1110000000',
      estimatedCost: '740000000',
      progress: 65,
      status: 'IN_PROGRESS',
      address:
        'Jl. Boulevard Raya No. 88, Masale, Panakkukang, Kota Makassar',
      province: 'Sulawesi Selatan',
      city: 'Kota Makassar',
      lat: -5.153,
      lng: 119.4462,
      startOffset: -45,
      deadlineOffset: 30,
      approvedOffset: -47,
      checklist: [
        {
          unitTag: 'Persiapan',
          label: 'Survey jalur pipa chilled water & titik panel kontrol',
          isChecked: true,
        },
        {
          unitTag: 'Chiller #1-#2',
          label: 'Rigging & leveling 2 unit Water-Cooled Chiller di rooftop',
          isChecked: true,
        },
        {
          unitTag: 'AHU 1-4',
          label: 'Pemasangan 4 unit AHU + dudukan anti-vibration',
          isChecked: true,
        },
        {
          unitTag: 'Pemipaan',
          label: 'Pengelasan pipa Sch.40 & pemasangan isolasi Armaflex',
          isChecked: true,
        },
        {
          unitTag: 'Uji Tekan',
          label: 'Hydrostatic pressure test pipa 10 bar (lulus 24 jam)',
          isChecked: true,
        },
        {
          unitTag: 'Elektrikal',
          label: 'Terminasi panel DDC, VSD pompa & interlock BAS',
          isChecked: false,
        },
        {
          unitTag: 'Commissioning',
          label: 'Test run Chiller, ukur flow rate & delta-T ruang OK',
          isChecked: false,
        },
        {
          unitTag: 'Serah Terima',
          label: 'Training operator RS & penandatanganan BAST',
          isChecked: false,
        },
      ],
      logs: [
        {
          offset: -40,
          progress: 20,
          notes:
            'Rigging 2 unit Chiller 250 TR ke dek rooftop selesai menggunakan crane 50 ton.',
        },
        {
          offset: -24,
          progress: 45,
          notes:
            'Pemasangan 4 unit AHU HEPA selesai dan jalur pipa chilled water terhubung 80%.',
        },
        {
          offset: -5,
          progress: 65,
          notes:
            'Hydrotest pipa chilled water di tekanan 10 bar lulus tanpa kebocoran. Lanjut isolasi & terminasi panel.',
        },
      ],
      expenses: [
        {
          category: 'EQUIPMENT_RENTAL',
          description: 'Sewa Mobile Crane 50 Ton & alat rigging chiller rooftop',
          amount: '42500000',
          status: 'APPROVED',
          offset: -40,
        },
        {
          category: 'SPAREPART',
          description: 'Motorized 2-way valve, strainer & flexible joint',
          amount: '168000000',
          status: 'APPROVED',
          offset: -32,
        },
        {
          category: 'SUBCONTRACTOR',
          description: 'Jasa pengelasan pipa chilled water & isolasi thermal',
          amount: '195000000',
          status: 'APPROVED',
          offset: -18,
        },
        {
          category: 'TRANSPORT',
          description: 'Mobilisasi tim teknisi & pengiriman aksesoris AHU',
          amount: '14200000',
          status: 'APPROVED',
          offset: -8,
        },
      ],
      invoices: [
        {
          number: 'INV-2026-001',
          termLabel: 'DP 30%',
          taxRate: 11,
          amount: '333000000',
          dueOffset: -35,
          status: 'PAID',
          createdOffset: -45,
          payments: [
            {
              amount: '333000000',
              offset: -37,
              method: 'Transfer Bank BCA',
            },
          ],
        },
      ],
    },

    // 🟢 GREEN (COMPLETED & UNBILLED REVENUE DEMO) — Makassar / Losari
    {
      code: 'SPK-2026-002',
      client: 'celebes',
      contractNumber: null, // Repeat Order RETAINER
      serviceType: 'PREVENTIVE_MAINTENANCE',
      title: 'Preventive Maintenance Triwulan I — Chiller & 12 Unit AHU',
      unitSummary: '2x Chiller York 200 TR, 12x AHU Gedung Utama',
      contractValue: '180000000',
      estimatedCost: '95000000',
      progress: 100,
      status: 'COMPLETED',
      address:
        'Jl. Metro Tanjung Bunga Kav. 3, Tanjung Merdeka, Tamalate, Makassar',
      province: 'Sulawesi Selatan',
      city: 'Kota Makassar',
      lat: -5.1618,
      lng: 119.3945,
      startOffset: -55,
      deadlineOffset: -10,
      approvedOffset: -57,
      checklist: [
        {
          unitTag: 'Panel & Kontrol',
          label: 'Cek arus kompresor, kontaktor & kekencangan terminal LVMDP',
          isChecked: true,
        },
        {
          unitTag: 'Condenser',
          label: 'Tube brushing condenser & chemical descaling cooling tower',
          isChecked: true,
        },
        {
          unitTag: 'AHU 1-12',
          label: 'Pembersihan coil evaporator, ganti pre-filter & cek V-belt',
          isChecked: true,
        },
        {
          unitTag: 'Refrigerant',
          label: 'Cek tekanan suction/discharge & top-up oil separator',
          isChecked: true,
        },
        {
          unitTag: 'Drainase',
          label: 'Flushing drain pan & pembersihan pipa kondensat',
          isChecked: true,
        },
        {
          unitTag: 'Performance',
          label: 'Ukur suhu supply/return & serah terima Berita Acara PM',
          isChecked: true,
        },
      ],
      logs: [
        {
          offset: -45,
          progress: 35,
          notes: 'Descaling cooling tower & tube brushing condenser Chiller #1 selesai.',
        },
        {
          offset: -28,
          progress: 70,
          notes: 'Pembersihan 12 unit AHU & penggantian V-belt + filter medium selesai.',
        },
        {
          offset: -12,
          progress: 100,
          notes:
            'Test performa seluruh unit normal (delta-T 5.4°C). Berita Acara PM ditandatangani engineering RS.',
        },
      ],
      expenses: [
        {
          category: 'CONSUMABLES',
          description: 'Chemical descaler cooling tower, biocide & coil cleaner',
          amount: '24500000',
          status: 'APPROVED',
          offset: -42,
        },
        {
          category: 'SPAREPART',
          description: 'Penggantian 24 pcs Pre-Filter AHU & V-Belt B52',
          amount: '38200000',
          status: 'APPROVED',
          offset: -30,
        },
        {
          category: 'TRANSPORT',
          description: 'Operasional tim PM & angkut chemical',
          amount: '6800000',
          status: 'APPROVED',
          offset: -15,
        },
      ],
      invoices: [
        // Baru ditagih DP 30% (54 jt), sisa 126 jt siap ditagih (Unbilled Revenue Demo!)
        {
          number: 'INV-2026-002',
          termLabel: 'DP 30%',
          taxRate: 11,
          amount: '54000000',
          dueOffset: -40,
          status: 'PAID',
          createdOffset: -52,
          payments: [
            {
              amount: '54000000',
              offset: -42,
              method: 'Transfer Bank Mandiri',
            },
          ],
        },
      ],
    },

    // 🟡 AMBER (BURN-RATE WARNING >=80% + PENDING EXPENSE + PARTIAL INVOICE) — Jakarta / Kuningan
    {
      code: 'SPK-2026-003',
      client: 'graha',
      contractNumber: 'CTR-2026-002',
      serviceType: 'INSTALLATION',
      title: 'Retrofit Sistem HVAC VRV IV & Panel Kontrol Lt. 18–19',
      unitSummary: '4x Outdoor VRV IV 20 HP, 28x Indoor Cassette',
      contractValue: '1556220000',
      estimatedCost: '850000000',
      progress: 45,
      status: 'IN_PROGRESS',
      address:
        'Menara Rasuna Lt. 18–19, Jl. H.R. Rasuna Said Kav. C-5, Kuningan',
      province: 'DKI Jakarta',
      city: 'Kota Jakarta Selatan',
      lat: -6.2297,
      lng: 106.8295,
      startOffset: -65,
      deadlineOffset: 40,
      approvedOffset: -67,
      checklist: [
        {
          unitTag: 'Persiapan',
          label: 'Dismantling unit lama & marking jalur pipa tembaga',
          isChecked: true,
        },
        {
          unitTag: 'Indoor 1-28',
          label: 'Penggantungan 28 unit Indoor Ceiling Cassette',
          isChecked: true,
        },
        {
          unitTag: 'Outdoor 1-4',
          label: 'Penempatan 4 unit Outdoor VRV IV di lantai service',
          isChecked: true,
        },
        {
          unitTag: 'Pemipaan',
          label: 'Brazing pipa tembaga dengan nitrogen purging',
          isChecked: false,
        },
        {
          unitTag: 'Uji Tekan',
          label: 'Pressure test 40 bar & vacuum test 24 jam',
          isChecked: false,
        },
        {
          unitTag: 'Commissioning',
          label: 'Auto-charging R410A & setting central controller',
          isChecked: false,
        },
      ],
      logs: [
        {
          offset: -55,
          progress: 15,
          notes:
            'Pembongkaran sistem split lama selesai; proteksi area kerja malam berjalan.',
        },
        {
          offset: -30,
          progress: 30,
          notes:
            '28 unit indoor cassette dan 4 unit outdoor VRV terpasang di posisi bracket.',
        },
        {
          offset: -7,
          progress: 45,
          notes:
            'Brazing jalur riser utama berjalan. Ada penambahan panjang pipa tembaga akibat relokasi shaft.',
        },
      ],
      expenses: [
        {
          category: 'SPAREPART',
          description: 'Pembelian pipa tembaga ASTM tambahan, refnet & armacell',
          amount: '412000000',
          status: 'APPROVED',
          offset: -45,
        },
        {
          category: 'SUBCONTRACTOR',
          description: 'Upah tim brazing & instalasi indoor kerja malam gedung',
          amount: '268000000',
          status: 'APPROVED',
          offset: -22,
        },
        {
          category: 'CONSUMABLES',
          description: 'Gas Nitrogen UHP, perak brazing & freon R410A',
          amount: '46000000',
          status: 'APPROVED',
          offset: -12,
        },
        // Burn rate approved = 726 jt / 850 jt = 85% (Amber Alert!) + Pending 95 jt!
        {
          category: 'EQUIPMENT_RENTAL',
          description: 'Sewa lift barang malam & vacuum pump heavy duty',
          amount: '58500000',
          status: 'PENDING',
          offset: -2,
        },
        {
          category: 'OTHER',
          description: 'Biaya izin kerja lembur gedung & pengawasan K3',
          amount: '36500000',
          status: 'PENDING',
          offset: -1,
        },
      ],
      invoices: [
        {
          number: 'INV-2026-003',
          termLabel: 'DP 30%',
          taxRate: 11,
          amount: '466866000',
          dueOffset: -50,
          status: 'PAID',
          createdOffset: -60,
          payments: [
            {
              amount: '466866000',
              offset: -52,
              method: 'Transfer Bank Mandiri',
            },
          ],
        },
        {
          number: 'INV-2026-004',
          termLabel: 'Termin Progres 30%',
          taxRate: 11,
          amount: '466866000',
          dueOffset: 5, // Jatuh tempo minggu ini!
          status: 'PARTIAL',
          createdOffset: -10,
          payments: [
            {
              amount: '200000000',
              offset: -4,
              method: 'Transfer Bank Mandiri',
            },
          ],
        },
      ],
    },

    // ⏳ PENDING_APPROVAL — Jakarta / TB Simatupang: Owner Approval Center Demo (SPK Retainer)
    {
      code: 'SPK-2026-004',
      client: 'graha',
      contractNumber: null,
      serviceType: 'PREVENTIVE_MAINTENANCE',
      title: 'Preventive Maintenance 16 Unit AHU & Chiller Gedung TB Simatupang',
      unitSummary: '2x Chiller Carrier 180 TR, 16x AHU Lantai 1–12',
      contractValue: '145000000',
      estimatedCost: '82000000',
      progress: 0,
      status: 'PENDING_APPROVAL',
      address: 'Jl. TB Simatupang Kav. 18, Cilandak Barat, Jakarta Selatan',
      province: 'DKI Jakarta',
      city: 'Kota Jakarta Selatan',
      lat: -6.292,
      lng: 106.809,
      startOffset: 3,
      deadlineOffset: 35,
      checklist: [
        {
          unitTag: 'Panel & Kontrol',
          label: 'Pengecekan panel starter chiller, sensor aliran & proteksi',
          isChecked: false,
        },
        {
          unitTag: 'AHU 1-16',
          label: 'Pembersihan coil evaporator, blower & penggantian filter',
          isChecked: false,
        },
        {
          unitTag: 'Chiller 1-2',
          label: 'Cek tekanan refrigerant, oil level & kebersihan condenser',
          isChecked: false,
        },
        {
          unitTag: 'Laporan',
          label: 'Pengukuran delta-T & laporan rekomendasi sparepart',
          isChecked: false,
        },
      ],
      logs: [],
      expenses: [],
      invoices: [],
    },

    // 🔴 RED — Surabaya / SIER: OVERDUE + OVER BUDGET (>100%) + INVOICE OVERDUE
    {
      code: 'SPK-2026-005',
      client: 'surya',
      contractNumber: 'CTR-2026-003',
      serviceType: 'INSTALLATION',
      title: 'Instalasi Sistem Cold Storage -20°C & Panel LVMDP 800A',
      unitSummary: '3x Condensing Unit Bitzer 40 HP, 1x Panel LVMDP 800A',
      contractValue: '1048950000',
      estimatedCost: '650000000',
      progress: 75,
      status: 'IN_PROGRESS',
      address: 'Jl. Rungkut Industri Raya No. 21, Kawasan SIER, Surabaya',
      province: 'Jawa Timur',
      city: 'Kota Surabaya',
      lat: -7.3305,
      lng: 112.759,
      startOffset: -140,
      deadlineOffset: -10, // Overdue 10 hari!
      approvedOffset: -143,
      checklist: [
        {
          unitTag: 'Mesin Pendingin',
          label: 'Pemasangan 3x Condensing Unit & Evaporator Blast Freezer',
          isChecked: true,
        },
        {
          unitTag: 'Panel LVMDP',
          label: 'Instalasi Panel LVMDP 800A, ATS & Kapasitor Bank',
          isChecked: true,
        },
        {
          unitTag: 'Pemipaan',
          label: 'Instalasi pipa tembaga, TXV & solenoid valve ruang -20°C',
          isChecked: true,
        },
        {
          unitTag: 'Uji Tekan',
          label: 'Flushing nitrogen & vacuum sistem 3 ruang cold storage',
          isChecked: true,
        },
        {
          unitTag: 'Pull-Down Test',
          label: 'Uji penurunan suhu target -20°C selama 48 jam nonstop',
          isChecked: false,
        },
        {
          unitTag: 'Serah Terima',
          label: 'Kalibrasi alarm suhu digital & BAST',
          isChecked: false,
        },
      ],
      logs: [
        {
          offset: -120,
          progress: 25,
          notes:
            'Pemasangan dudukan condensing unit & tarikan kabel feeder NYY 4x240mm selesai.',
        },
        {
          offset: -75,
          progress: 55,
          notes:
            'Panel LVMDP 800A terpasang dan 3 evaporator cold storage selesai digantung.',
        },
        {
          offset: -14,
          progress: 75,
          notes:
            'Ditemukan kebocoran mikro pada header ruang 2 saat uji tekan; dilakukan penggantian valve ekspansi.',
        },
      ],
      expenses: [
        {
          category: 'SPAREPART',
          description:
            'Komponen LVMDP, kabel NYY 4x240mm & penggantian TXV Darurat',
          amount: '385000000',
          status: 'APPROVED',
          offset: -100,
        },
        {
          category: 'CONSUMABLES',
          description: 'Pengisian Freon R404A (24 tabung) & oli kompresor',
          amount: '118000000',
          status: 'APPROVED',
          offset: -60,
        },
        {
          category: 'SUBCONTRACTOR',
          description: 'Tim panel maker & pemipaan cold storage overtime',
          amount: '192000000',
          status: 'APPROVED',
          offset: -25,
          approver: 'OWNER',
        },
        // Total approved = 695 jt > estimatedCost 650 jt (107% -> OVER BUDGET RED!)
        {
          category: 'EQUIPMENT_RENTAL',
          description: 'Sewa genset 250 kVA untuk uji beban pull-down test',
          amount: '28500000',
          status: 'PENDING',
          offset: -3,
        },
      ],
      invoices: [
        {
          number: 'INV-2026-005',
          termLabel: 'DP 30%',
          taxRate: 11,
          amount: '314685000',
          dueOffset: -110,
          status: 'PAID',
          createdOffset: -135,
          payments: [
            {
              amount: '314685000',
              offset: -115,
              method: 'Transfer Bank BRI',
            },
          ],
        },
        {
          number: 'INV-2026-006',
          termLabel: 'Termin Progres 40%',
          taxRate: 11,
          amount: '419580000',
          dueOffset: -8, // OVERDUE!
          status: 'OVERDUE',
          createdOffset: -38,
          payments: [],
        },
      ],
    },

    // 🟢 GREEN — Makassar / Tamalanrea: PM Retainer aktif (Daily Dispatch Field Staff Demo)
    {
      code: 'SPK-2026-006',
      client: 'celebes',
      contractNumber: null,
      serviceType: 'PREVENTIVE_MAINTENANCE',
      title: 'Preventive Maintenance Rutin — Panel Genset & 8 Unit VRV Poliklinik',
      unitSummary: '1x Genset 500 kVA + ATS, 8x Indoor VRV Poliklinik',
      contractValue: '120000000',
      estimatedCost: '65000000',
      progress: 50,
      status: 'IN_PROGRESS',
      address:
        'Jl. Perintis Kemerdekaan Km. 10, Tamalanrea Indah, Kota Makassar',
      province: 'Sulawesi Selatan',
      city: 'Kota Makassar',
      lat: -5.1306,
      lng: 119.4879,
      startOffset: -12,
      deadlineOffset: 4, // Deadline dekat (fokus Daily Dispatch teknisi)
      approvedOffset: -14,
      checklist: [
        {
          unitTag: 'Genset 500 kVA',
          label: 'Cek aki starter, level oli, coolant & simulasi ATS',
          isChecked: true,
        },
        {
          unitTag: 'Panel LVMDP',
          label: 'Thermal imaging busbar & cek kekencangan MCB feeder',
          isChecked: true,
        },
        {
          unitTag: 'VRV Poli 1-4',
          label: 'Cleaning evaporator, filter & drain pan unit 1–4',
          isChecked: true,
        },
        {
          unitTag: 'VRV Poli 5-8',
          label: 'Cleaning evaporator, filter & drain pan unit 5–8',
          isChecked: false,
        },
        {
          unitTag: 'Refrigerant',
          label: 'Ukur tekanan kerja & ampere kompresor seluruh outdoor',
          isChecked: false,
        },
        {
          unitTag: 'BAST',
          label: 'Serah terima logsheet pemeriksaan & foto after 100%',
          isChecked: false,
        },
      ],
      logs: [
        {
          offset: -6,
          progress: 50,
          notes:
            'Pengecekan genset 500 kVA, thermal imaging panel & cleaning 4 unit VRV poli selesai.',
        },
      ],
      expenses: [
        {
          category: 'CONSUMABLES',
          description: 'Filter oli genset, cairan pembersih coil & majun',
          amount: '12400000',
          status: 'APPROVED',
          offset: -7,
        },
        {
          category: 'TRANSPORT',
          description: 'Transport teknisi & pengiriman alat ukur thermal camera',
          amount: '2150000',
          status: 'PENDING',
          offset: -1,
        },
      ],
      invoices: [
        {
          number: 'INV-2026-007',
          termLabel: 'Pelunasan 100% PM',
          taxRate: 11,
          amount: '120000000',
          dueOffset: 15,
          status: 'UNPAID',
          createdOffset: -5,
          payments: [],
        },
      ],
    },
  ];

  let checklistCount = 0;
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
      serviceType: p.serviceType,
      title: p.title,
      unitSummary: p.unitSummary,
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
        createdAt: day(
          p.approvedOffset !== undefined ? p.approvedOffset - 2 : -1,
        ),
      },
    });

    if (p.approvedOffset !== undefined) {
      auditQueue.push({
        userId: U.OWNER,
        entityName: 'Project',
        entityId: project.id,
        action: 'APPROVE_SPK',
        oldValue: { status: 'PENDING_APPROVAL', fieldLeadId: null },
        newValue: {
          status: 'APPROVED',
          fieldLeadId: U.FIELD_STAFF,
          projectCode: p.code,
        },
        createdAt: day(p.approvedOffset),
      });
    }

    // --- Technical Checklist Items ---
    await prisma.projectChecklistItem.deleteMany({
      where: { projectId: project.id },
    });
    for (const [cIdx, item] of p.checklist.entries()) {
      const id = sid(ID_PREFIX.checklist, (pIdx + 1) * 100 + cIdx + 1);
      await prisma.projectChecklistItem.create({
        data: {
          id,
          projectId: project.id,
          unitTag: item.unitTag,
          label: item.label,
          isChecked: item.isChecked,
          checkedAt: item.isChecked ? day(-3) : null,
          checkedById: item.isChecked ? U.FIELD_STAFF : null,
          sortOrder: cIdx,
        },
      });
      checklistCount++;
    }

    // --- Project Logs ---
    for (const [i, log] of p.logs.entries()) {
      const id = sid(ID_PREFIX.log, (pIdx + 1) * 100 + i + 1);
      const data = {
        projectId: project.id,
        fieldStaffId: U.FIELD_STAFF,
        progressPercent: log.progress,
        notes: log.notes,
        beforePhotoUrl: null,
        photoUrl: null,
        createdAt: day(log.offset),
      };
      await prisma.projectLog.upsert({
        where: { id },
        update: data,
        create: { id, ...data },
      });
      logCount++;
    }

    // --- Expenses (MEP Categories) ---
    for (const [i, e] of p.expenses.entries()) {
      const id = sid(ID_PREFIX.expense, (pIdx + 1) * 100 + i + 1);
      const approverId =
        e.status === 'PENDING'
          ? null
          : e.approver === 'OWNER'
            ? U.OWNER
            : U.FINANCE;
      const data = {
        projectId: project.id,
        submittedById: U.FIELD_STAFF,
        category: e.category,
        description: e.description,
        amount: e.amount,
        receiptUrl: null,
        status: e.status,
        approvedById: approverId,
        rejectionReason: e.rejectionReason ?? null,
        expenseDate: day(e.offset),
        createdAt: day(e.offset),
      };
      await prisma.expense.upsert({
        where: { id },
        update: data,
        create: { id, ...data },
      });
      expenseCount++;

      if (e.status !== 'PENDING' && approverId) {
        auditQueue.push({
          userId: approverId,
          entityName: 'Expense',
          entityId: id,
          action:
            e.status === 'APPROVED' ? 'APPROVE_EXPENSE' : 'REJECT_EXPENSE',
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
      const amountDec = new Prisma.Decimal(inv.amount);
      const taxRateDec = new Prisma.Decimal(inv.taxRate);
      const subtotalDec =
        inv.taxRate > 0
          ? amountDec
              .div(new Prisma.Decimal(1).add(taxRateDec.div(100)))
              .toDecimalPlaces(2)
          : amountDec;
      const taxAmountDec = amountDec.sub(subtotalDec);

      const invData = {
        projectId: project.id,
        termLabel: inv.termLabel,
        subtotal: subtotalDec,
        taxRate: taxRateDec,
        taxAmount: taxAmountDec,
        amount: amountDec,
        dueDate: day(inv.dueOffset),
        status: inv.status,
      };
      const invoice = await prisma.invoice.upsert({
        where: { invoiceNumber: inv.number },
        update: invData,
        create: {
          invoiceNumber: inv.number,
          ...invData,
          createdAt: day(inv.createdOffset),
        },
      });
      invoiceCount++;

      let paidSoFar = 0;
      for (const [j, pay] of inv.payments.entries()) {
        const id = sid(
          ID_PREFIX.payment,
          (pIdx + 1) * 100 + (i + 1) * 10 + j + 1,
        );
        const data = {
          invoiceId: invoice.id,
          amountPaid: pay.amount,
          paymentDate: day(pay.offset),
          method: pay.method,
          proofUrl: null,
          verifiedById: U.FINANCE,
          createdAt: day(pay.offset),
        };
        await prisma.payment.upsert({
          where: { id },
          update: data,
          create: { id, ...data },
        });
        paymentCount++;

        const before = paidSoFar;
        paidSoFar += Number(pay.amount);
        const statusAfter =
          paidSoFar >= Number(inv.amount) ? 'PAID' : 'PARTIAL';
        auditQueue.push({
          userId: U.FINANCE,
          entityName: 'Payment',
          entityId: id,
          action: 'RECORD_PAYMENT',
          oldValue: {
            invoiceNumber: inv.number,
            totalPaid: before,
            status: before === 0 ? 'UNPAID' : 'PARTIAL',
          },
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
    `  ✔ ${projects.length} projects, ${checklistCount} checklist items, ${logCount} logs, ${expenseCount} expenses, ${invoiceCount} invoices, ${paymentCount} payments`,
  );

  // -------------------------------------------------------------------------
  // 5. Audit Logs (urut kronologis, ID deterministik)
  // -------------------------------------------------------------------------
  auditQueue.sort(
    (a, b) =>
      a.createdAt.getTime() - b.createdAt.getTime() ||
      a.action.localeCompare(b.action),
  );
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
    await prisma.auditLog.upsert({
      where: { id },
      update: data,
      create: { id, ...data },
    });
  }
  console.log(`  ✔ ${auditQueue.length} audit logs`);
  console.log(
    '✅ Seed MEP & HVAC selesai. Login: owner|sales|field|finance@karyaops.id / password123',
  );
}

main()
  .catch((error) => {
    console.error('❌ Seed gagal:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
