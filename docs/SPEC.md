```markdown
# Technical Specification (SPEC.md)
**Proyek:** Operational & Financial Command Center (KaryaOps)  
**Arsitektur:** Monorepo (`docs/`, `backend/`, `frontend/`)  
**Prinsip Utama:** Backend-First, Single Source of Truth (`Project`/SPK), Atomic Transactions, RBAC 4 Role.

---

## 1. Tech Stack & Installed Libraries
*(Semua library di bawah ini SUDAH terpasang secara manual. Jangan jalankan `npm install` atau `npx shadcn` tanpa izin).*

### Backend (`backend/`)
- **Framework:** NestJS (TypeScript)
- **Database & ORM:** PostgreSQL (Supabase) + Prisma ORM (`@prisma/client`, konfigurasi koneksi di `prisma7.config.ts` & `.env`)
- **Auth & Security:** `@nestjs/jwt`, `@nestjs/passport`, `passport`, `passport-jwt`, `bcrypt`
- **Validation & Config:** `class-validator`, `class-transformer`, `@nestjs/config`

### Frontend (`frontend/`)
- **Framework:** React + Vite (TypeScript SPA)
- **Styling & UI:** Tailwind CSS v4 (`@tailwindcss/vite`), `lucide-react`, Shadcn UI
- **Shadcn Components Installed:** `button`, `card`, `input`, `label`, `badge`, `table`, `dialog`, `sheet`, `tabs`, `select`, `textarea`, `separator`, `avatar`, `dropdown-menu`, `progress`, `sonner`
- **Routing & Data:** `react-router-dom`, `@tanstack/react-query`, `axios`
- **Forms & Validation:** `react-hook-form`, `zod`, `@hookform/resolvers`
- **Visuals & Utilities:** `recharts` (Chart), `leaflet` & `react-leaflet` (Map), `react-to-print` (PDF Print)

---

## 2. Database Schema (`backend/prisma/schema.prisma`)

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL") // Transaction Pooler (Port 6543)
  directUrl = env("DIRECT_URL")   // Direct Connection (Port 5432)
}

enum Role {
  OWNER
  SALES
  FIELD_STAFF
  FINANCE
}

enum ClientType {
  NEW_LEAD
  ONE_TIME
  RETAINER
}

enum QuotationStatus {
  DRAFT
  SENT
  NEGOTIATION
  WON
  LOST
}

enum ContractStatus {
  DRAFT
  PENDING_APPROVAL
  APPROVED
  SIGNED
  REJECTED
}

enum ProjectStatus {
  PENDING_APPROVAL
  APPROVED
  SURVEY
  IN_PROGRESS
  COMPLETED
  CANCELLED
}

enum ExpenseStatus {
  PENDING
  APPROVED
  REJECTED
}

enum InvoiceStatus {
  UNPAID
  PARTIAL
  PAID
  OVERDUE
}

model User {
  id        String   @id @default(uuid())
  email     String   @unique
  password  String
  fullName  String
  role      Role
  isActive  Boolean  @default(true)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  assignedClients   Client[]     @relation("SalesClients")
  quotations        Quotation[]
  approvedContracts Contract[]   @relation("ContractApprover")
  assignedProjects  Project[]    @relation("FieldLeadProjects")
  projectLogs       ProjectLog[]
  submittedExpenses Expense[]    @relation("ExpenseSubmitter")
  approvedExpenses  Expense[]    @relation("ExpenseApprover")
  verifiedPayments  Payment[]
  auditLogs         AuditLog[]

  @@index([role, isActive])
  @@map("users")
}

model Client {
  id              String     @id @default(uuid())
  companyName     String
  contactPerson   String
  phone           String
  email           String?
  address         String?
  type            ClientType @default(NEW_LEAD)
  assignedSalesId String
  createdAt       DateTime   @default(now())
  updatedAt       DateTime   @updatedAt

  assignedSales User        @relation("SalesClients", fields: [assignedSalesId], references: [id])
  quotations    Quotation[]
  contracts     Contract[]
  projects      Project[]

  @@index([assignedSalesId, type])
  @@map("clients")
}

model Quotation {
  id            String          @id @default(uuid())
  quotationCode String          @unique // QT-2026-001
  clientId      String
  salesId       String
  title         String
  scopeOfWork   String          @db.Text
  totalAmount   Decimal         @db.Decimal(15, 2)
  status        QuotationStatus @default(DRAFT)
  validUntil    DateTime?
  createdAt     DateTime        @default(now())
  updatedAt     DateTime        @updatedAt

  client   Client    @relation(fields: [clientId], references: [id])
  sales    User      @relation(fields: [salesId], references: [id])
  contract Contract?

  @@index([salesId, status])
  @@index([clientId])
  @@map("quotations")
}

model Contract {
  id              String         @id @default(uuid())
  contractNumber  String         @unique // CTR-2026-001
  quotationId     String         @unique
  clientId        String
  termsAndCond    String         @db.Text
  totalValue      Decimal        @db.Decimal(15, 2)
  status          ContractStatus @default(PENDING_APPROVAL)
  approvedById    String?
  approvedAt      DateTime?
  signedDocUrl    String?
  rejectionReason String?
  createdAt       DateTime       @default(now())
  updatedAt       DateTime       @updatedAt

  quotation  Quotation @relation(fields: [quotationId], references: [id])
  client     Client    @relation(fields: [clientId], references: [id])
  approvedBy User?     @relation("ContractApprover", fields: [approvedById], references: [id])
  project    Project?

  @@index([status])
  @@map("contracts")
}

model Project {
  id              String        @id @default(uuid())
  projectCode     String        @unique // SPK-2026-001
  clientId        String
  contractId      String?       @unique // Nullable untuk Repeat Order klien RETAINER
  fieldLeadId     String?
  title           String
  contractValue   Decimal       @db.Decimal(15, 2)
  estimatedCost   Decimal       @default(0) @db.Decimal(15, 2)
  progressPercent Int           @default(0)
  status          ProjectStatus @default(PENDING_APPROVAL)
  locationAddress String?
  province        String?       // Contoh: "Sulawesi Selatan"
  city            String?       // Contoh: "Kota Makassar"
  latitude        Float?
  longitude       Float?
  startDate       DateTime?
  deadline        DateTime?
  createdAt       DateTime      @default(now())
  updatedAt       DateTime      @updatedAt

  client    Client       @relation(fields: [clientId], references: [id])
  contract  Contract?    @relation(fields: [contractId], references: [id])
  fieldLead User?        @relation("FieldLeadProjects", fields: [fieldLeadId], references: [id])
  logs      ProjectLog[]
  expenses  Expense[]
  invoices  Invoice[]

  @@index([status, deadline])
  @@index([province, city, status])
  @@index([fieldLeadId, status])
  @@map("projects")
}

model ProjectLog {
  id              String   @id @default(uuid())
  projectId       String
  fieldStaffId    String
  progressPercent Int
  notes           String   @db.Text
  photoUrl        String?
  createdAt       DateTime @default(now())

  project    Project @relation(fields: [projectId], references: [id], onDelete: Cascade)
  fieldStaff User    @relation(fields: [fieldStaffId], references: [id])

  @@index([projectId, createdAt])
  @@map("project_logs")
}

model Expense {
  id              String        @id @default(uuid())
  projectId       String
  submittedById   String
  category        String
  description     String
  amount          Decimal       @db.Decimal(15, 2)
  receiptUrl      String?
  status          ExpenseStatus @default(PENDING)
  approvedById    String?
  rejectionReason String?
  expenseDate     DateTime      @default(now())
  createdAt       DateTime      @default(now())
  updatedAt       DateTime      @updatedAt

  project     Project @relation(fields: [projectId], references: [id], onDelete: Cascade)
  submittedBy User    @relation("ExpenseSubmitter", fields: [submittedById], references: [id])
  approvedBy  User?   @relation("ExpenseApprover", fields: [approvedById], references: [id])

  @@index([projectId, status])
  @@index([status, createdAt])
  @@map("expenses")
}

model Invoice {
  id            String        @id @default(uuid())
  invoiceNumber String        @unique // INV-2026-001
  projectId     String
  amount        Decimal       @db.Decimal(15, 2)
  dueDate       DateTime
  status        InvoiceStatus @default(UNPAID)
  createdAt     DateTime      @default(now())
  updatedAt     DateTime      @updatedAt

  project  Project   @relation(fields: [projectId], references: [id])
  payments Payment[]

  @@index([status, dueDate])
  @@index([projectId])
  @@map("invoices")
}

model Payment {
  id           String   @id @default(uuid())
  invoiceId    String
  amountPaid   Decimal  @db.Decimal(15, 2)
  paymentDate  DateTime @default(now())
  method       String
  proofUrl     String?
  verifiedById String
  createdAt    DateTime @default(now())

  invoice    Invoice @relation(fields: [invoiceId], references: [id])
  verifiedBy User    @relation(fields: [verifiedById], references: [id])

  @@index([invoiceId])
  @@index([paymentDate])
  @@map("payments")
}

model AuditLog {
  id         String   @id @default(uuid())
  userId     String
  entityName String
  entityId   String
  action     String
  oldValue   Json?
  newValue   Json?
  createdAt  DateTime @default(now())

  user User @relation(fields: [userId], references: [id])

  @@index([entityName, entityId])
  @@index([createdAt])
  @@map("audit_logs")
}

```

---

## 3. Standar Response & Keamanan API

* **Base URL:** `/api/v1`
* **Global Response Format:**
```json
{ "success": true, "data": {}, "meta": {} }

```


* **Error Format:**
```json
{ "success": false, "statusCode": 400, "message": "Validation failed" }

```


* **Auth:** Bearer JWT (`Authorization: Bearer <token>`, default TTL `15m`). Payload JWT menyimpan `{ sub: userId, email, role, tokenVersion }`. Refresh token disimpan ter-hash (`SHA-256`) di tabel `refresh_tokens` dan dikirim via `httpOnly` cookie (`karyaops_refresh_token`, path `/api/v1/auth`).
* **RBAC:** Semua endpoint (kecuali `/auth/login`, `/auth/refresh`, `/auth/logout`) wajib dilindungi `JwtAuthGuard` dan `RolesGuard` dengan decorator `@Roles(...)`.

---

## 4. Kontrak API (Endpoints per Modul)

### A. Auth & Users

| Method | Endpoint | Roles | Deskripsi |
| --- | --- | --- | --- |
| `POST` | `/auth/login` | Public | Login email & password, set `httpOnly` refresh cookie, return `{ accessToken, user }`. |
| `POST` | `/auth/refresh` | Public (Cookie) | Rotasi refresh token (dengan deteksi *reuse*), perbarui `httpOnly` cookie, return `{ accessToken, user }`. |
| `POST` | `/auth/logout` | Public (Cookie) | Revoke refresh token sesi saat ini & hapus `httpOnly` cookie. |
| `POST` | `/auth/logout-all` | All | Inkremen `user.tokenVersion` & revoke seluruh refresh token aktif user. |
| `GET` | `/auth/me` | All | Ambil profil user yang sedang login. |
| `GET` | `/users?role=FIELD_STAFF` | `OWNER`, `SALES` | Daftar karyawan (untuk dropdown pilih PIC Lapangan / Sales). |

### B. Clients & Quotations (Sales)

| Method | Endpoint | Roles | Deskripsi |
| --- | --- | --- | --- |
| `GET` | `/clients` | `OWNER`, `SALES`, `FINANCE` | List klien + filter `type` (`NEW_LEAD`, `RETAINER`). |
| `POST` | `/clients` | `OWNER`, `SALES` | Tambah klien baru. |
| `GET` | `/quotations` | `OWNER`, `SALES` | List penawaran (untuk Kanban Sales Pipeline). |
| `POST` | `/quotations` | `SALES` | Buat penawaran baru (auto-generate `QT-YYYY-XXX`). |
| `PATCH` | `/quotations/:id/status` | `SALES` | Update status (`DRAFT` → `SENT` → `NEGOTIATION` → `LOST`). |

### C. Contracts (Approval Gerbang 1)

| Method | Endpoint | Roles | Deskripsi |
| --- | --- | --- | --- |
| `POST` | `/contracts/from-quotation/:quotationId` | `SALES` | **Transaksi Atomik:** Ubah Quotation jadi `WON` + buat `Contract` status `PENDING_APPROVAL` (`CTR-YYYY-XXX`). |
| `GET` | `/contracts?status=PENDING_APPROVAL` | `OWNER`, `SALES` | List kontrak (untuk Approval Center Owner & daftar kontrak Sales). |
| `PATCH` | `/contracts/:id/approve` | `OWNER` | Ubah status jadi `APPROVED` + catat `AuditLog`. |
| `PATCH` | `/contracts/:id/reject` | `OWNER` | Ubah status jadi `REJECTED` + simpan `rejectionReason` + catat `AuditLog`. |
| `PATCH` | `/contracts/:id/resubmit` | `SALES` | Revisi & ajukan ulang kontrak `REJECTED` → `PENDING_APPROVAL` (ubah `termsAndCond`/`totalValue`, reset `rejectionReason`, IDOR guard) + catat `AuditLog`. |
| `PATCH` | `/contracts/:id/upload-signed` | `SALES` | Simpan `signedDocUrl` (path objek folder `contracts` dari Supabase Storage) + ubah status `APPROVED` → `SIGNED` secara atomik + otomatis promosikan klien `NEW_LEAD` → `ONE_TIME` + catat `AuditLog`. Sales hanya boleh untuk kontrak miliknya. |

### D. Projects / SPK & Field Operations (Approval Gerbang 2)

| Method | Endpoint | Roles | Deskripsi |
| --- | --- | --- | --- |
| `POST` | `/projects` | `OWNER`, `SALES` | Ajukan SPK (dari `contractId` berstatus `SIGNED`, atau langsung `clientId` untuk `RETAINER`). Status awal `PENDING_APPROVAL`; khusus `OWNER` pada klien `RETAINER` dengan `fieldLeadId` valid langsung berstatus `APPROVED` + `AuditLog`. |
| `GET` | `/projects` | All | List proyek + `rejectionReason` dari `AuditLog` `REJECT_SPK` terbaru untuk SPK `CANCELLED`. (`FIELD_STAFF` hanya melihat proyek miliknya yang statusnya `!= PENDING_APPROVAL`). |
| `GET` | `/projects/:id` | All | Detail lengkap proyek + `rejectionReason`, `logs`, `expenses`, `invoices`, dan kalkulasi `realProfit`. |
| `PATCH` | `/projects/:id/approve-spk` | `OWNER` | Pilih `fieldLeadId`, ubah status jadi `APPROVED` + catat `AuditLog`. |
| `PATCH` | `/projects/:id/reject-spk` | `OWNER` | Tolak SPK `PENDING_APPROVAL` → `CANCELLED` dengan `rejectionReason` wajib + catat `AuditLog` (`REJECT_SPK`). |
| `PATCH` | `/projects/:id/resubmit-spk` | `SALES` | Revisi & ajukan ulang SPK `CANCELLED` (belum pernah dieksekusi: `fieldLeadId === null`, 0 logs/expenses/invoices) → `PENDING_APPROVAL` + catat `AuditLog` (`RESUBMIT_SPK`). |
| `POST` | `/projects/:id/logs` | `FIELD_STAFF` | **Transaksi Atomik:** Tambah `ProjectLog` (progress, notes, `photoUrl` — wajib saat `progressPercent === 100`) + update `progressPercent` & `status` pada `Project`. |

### E. Expenses & Finance

| Method | Endpoint | Roles | Deskripsi |
| --- | --- | --- | --- |
| `POST` | `/expenses` | `FIELD_STAFF` | Submit klaim biaya lapangan + `receiptUrl`. Status: `PENDING`. |
| `GET` | `/expenses?status=PENDING` | `OWNER`, `FINANCE`, `FIELD_STAFF` | List klaim biaya. |
| `PATCH` | `/expenses/:id/approve` | `FINANCE`, `OWNER` | Ubah status jadi `APPROVED` + catat `AuditLog`. |
| `PATCH` | `/expenses/:id/reject` | `FINANCE`, `OWNER` | Ubah status jadi `REJECTED` + `rejectionReason` + catat `AuditLog`. |
| `POST` | `/invoices` | `FINANCE` | Buat tagihan untuk `projectId` (`INV-YYYY-XXX`) dengan lock transaksi atomik agar total tagihan tidak melebihi `project.contractValue`. |
| `GET` | `/invoices` | `OWNER`, `FINANCE` | List tagihan & status piutang beserta kontak klien (`phone`, `email`, `address`). |
| `POST` | `/payments` | `FINANCE` | **Transaksi Atomik:** Catat `Payment`, hitung total bayar pada `Invoice`, otomatis update status Invoice (`PARTIAL` / `PAID`), + catat `AuditLog`. |

### F. Executive Dashboard, Map & Audit

| Method | Endpoint | Roles | Deskripsi |
| --- | --- | --- | --- |
| `GET` | `/dashboard/summary` | `OWNER`, `FINANCE` | Return: `totalRevenue`, `realNetProfit`, `pendingReceivables`, `activeProjectsCount`, `profitComparisonChart[]`. |
| `GET` | `/dashboard/map` | `OWNER` | Filter `?province=&city=&status=&salesId=`. Return array proyek dengan `latitude`, `longitude`, `pinColor` (`GREEN`/`AMBER`/`RED`), `salesName`, `fieldLeadName`, `progressPercent`, `latestPhotoUrl`, `contractValue`, `approvedExpenses`, `realNetProfit`, `paymentStatus`. |
| `GET` | `/audit-logs` | `OWNER` | 50 aktivitas terbaru beserta nama user & role. |

---

## 5. Aturan Teknis Khusus

### A. Logika Warna Pin Peta (`pinColor`)

Dihitung di Backend (`/dashboard/map`):

* **`RED`:** Jika `deadline < now()` dan status belum `COMPLETED`, ATAU `totalApprovedExpenses > estimatedCost`.
* **`AMBER`:** Jika tidak `RED`, tetapi ada `Expense` berstatus `PENDING` atau `Invoice` berstatus `UNPAID`/`PARTIAL`.
* **`GREEN`:** Proyek *On Track* dan tidak ada kendala biaya/tagihan.

### B. Preset Koordinat Animasi `flyTo` (Frontend Leaflet)

Gunakan `map.flyTo([lat, lng], zoom, { duration: 1.5 })` saat dropdown lokasi berubah:

* **Semua Indonesia:** `[-2.5489, 118.0149]`, Zoom `5`
* **Sulawesi Selatan (Kota Makassar):** `[-5.1477, 119.4327]`, Zoom `12`
* **DKI Jakarta:** `[-6.2088, 106.8456]`, Zoom `12`
* **Jawa Timur (Kota Surabaya):** `[-7.2575, 112.7521]`, Zoom `12`

### C. Upload File (Supabase Storage)

* Buat 1 **private bucket** bernama `karyaops-uploads` di Supabase dengan folder: `/contracts`, `/progress`, `/receipts`. Jangan aktifkan akses publik.
* Tutup seluruh policy `anon`/`authenticated` pada bucket. Hanya backend (service role) yang boleh membuat signed URL.
* Alur: frontend meminta `POST /storage/upload-ticket`, mengunggah file ke signed upload URL, lalu mengirim **path objek** hasil upload ke endpoint NestJS. Untuk melihat lampiran, frontend meminta `POST /storage/download-urls` dan membuka signed URL berumur pendek.
* Kunci `SUPABASE_SERVICE_ROLE_KEY` hanya ada di environment backend.

```

```