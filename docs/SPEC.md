# Technical Specification (SPEC.md)
**Proyek:** Operational & Financial Command Center (KaryaOps — PT KaryaOps Teknik Nusantara)  
**Arsitektur:** Monorepo (`docs/`, `backend/`, `frontend/`)  
**Prinsip Utama:** Backend-First, Single Source of Truth (`Project`/SPK), Atomic Transactions, RBAC 4 Role.

---

## 1. Tech Stack & Installed Libraries
*(Semua library di bawah ini SUDAH terpasang secara manual. Jangan jalankan `npm install` atau `npx shadcn` tanpa izin).*

### Backend (`backend/`)
- **Framework:** NestJS (TypeScript)
- **Database & ORM:** PostgreSQL (Supabase) + Prisma ORM 7 (`@prisma/client`, `@prisma/adapter-pg`, konfigurasi koneksi di `prisma7.config.ts` & `.env`)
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

enum ServiceType {
  INSTALLATION
  PREVENTIVE_MAINTENANCE
}

enum RabItemCategory {
  JASA
  MATERIAL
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
```

### Model & Kolom Tambahan MEP/HVAC (Additive)
- **`Quotation`:** `serviceType` (`ServiceType`, default `INSTALLATION`), `subtotal` (`Decimal(15,2)`), `taxRate` (`Decimal(5,2)`, default `11`), `taxAmount` (`Decimal(15,2)`), relasi `items QuotationItem[]`.
- **`QuotationItem` (`quotation_items`):** `id`, `quotationId`, `category` (`RabItemCategory`), `description`, `quantity` (`Decimal(12,2)`), `unit`, `unitPrice` (`Decimal(15,2)`), `lineTotal` (`Decimal(15,2)`), `sortOrder`.
- **`Project`:** `serviceType` (`ServiceType`, default `INSTALLATION`), `unitSummary` (`String?`), relasi `checklistItems ProjectChecklistItem[]`.
- **`ProjectChecklistItem` (`project_checklist_items`):** `id`, `projectId`, `unitTag`, `label`, `isChecked`, `checkedAt`, `checkedById`, `sortOrder`.
- **`ProjectLog`:** `beforePhotoUrl` (`String?`) sebagai foto kondisi awal opsional, mendampingi `photoUrl` (foto hasil/after, wajib saat `100%`).
- **`Invoice`:** `termLabel` (`String?`), `subtotal` (`Decimal(15,2)`), `taxRate` (`Decimal(5,2)`), `taxAmount` (`Decimal(15,2)`).

*(Seluruh nilai uang di backend menggunakan `Prisma.Decimal`, bukan `Float`, dan seluruh tabel di Supabase mengaktifkan RLS tanpa policy `anon`/`authenticated`).*

---

## 3. Standar Response & Keamanan API

* **Base URL:** `/api/v1`
* **Global Response Format:**
  `{ "success": true, "data": {}, "meta": {} }`
* **Error Format:**
  `{ "success": false, "statusCode": 400, "message": "Validation failed" }`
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
| `GET` | `/clients` | `OWNER`, `SALES`, `FINANCE` | List klien + filter `type` (`NEW_LEAD`, `ONE_TIME`, `RETAINER`). |
| `POST` | `/clients` | `OWNER`, `SALES` | Tambah klien baru. |
| `GET` | `/quotations` | `OWNER`, `SALES` | List penawaran (support pagination/search/status) beserta `serviceType`, `subtotal`, `taxRate`, `taxAmount`, `items[]`. |
| `GET` | `/quotations/:id` | `OWNER`, `SALES` | Detail penawaran + item RAB lengkap (dengan IDOR guard untuk `SALES`). |
| `POST` | `/quotations` | `SALES` | Buat penawaran baru (`QT-YYYY-XXX`). Jika `items[]` dikirim, server menghitung `lineTotal`, `subtotal`, `taxAmount`, dan `totalAmount` menggunakan `Prisma.Decimal`. |
| `PATCH` | `/quotations/:id/status` | `SALES` | Update status (`DRAFT` → `SENT` → `NEGOTIATION` → `LOST`). |

### C. Contracts (Approval Gerbang 1)

| Method | Endpoint | Roles | Deskripsi |
| --- | --- | --- | --- |
| `POST` | `/contracts/from-quotation/:quotationId` | `SALES` | **Transaksi Atomik:** Ubah Quotation jadi `WON` + buat `Contract` status `PENDING_APPROVAL` (`CTR-YYYY-XXX`). |
| `GET` | `/contracts?status=PENDING_APPROVAL` | `OWNER`, `SALES` | List kontrak beserta detail `quotation.items[]`, `serviceType`, `subtotal`, `taxRate`, `taxAmount`. |
| `PATCH` | `/contracts/:id/approve` | `OWNER` | Ubah status jadi `APPROVED` + catat `AuditLog`. |
| `PATCH` | `/contracts/:id/reject` | `OWNER` | Ubah status jadi `REJECTED` + simpan `rejectionReason` + catat `AuditLog`. |
| `PATCH` | `/contracts/:id/resubmit` | `SALES` | Revisi & ajukan ulang kontrak `REJECTED` → `PENDING_APPROVAL` (ubah `termsAndCond`/`totalValue`, reset `rejectionReason`, IDOR guard) + catat `AuditLog`. |
| `PATCH` | `/contracts/:id/upload-signed` | `SALES` | Simpan `signedDocUrl` + ubah status `APPROVED` → `SIGNED` atomik + promosikan klien `NEW_LEAD` → `ONE_TIME` + catat `AuditLog`. |

### D. Projects / SPK & Field Operations (Approval Gerbang 2)

| Method | Endpoint | Roles | Deskripsi |
| --- | --- | --- | --- |
| `POST` | `/projects` | `OWNER`, `SALES` | Ajukan SPK (`contractId` `SIGNED`, atau `clientId` `RETAINER`) dengan `serviceType`, `unitSummary`, dan `checklistItems[]` (otomatis terisi preset MEP/HVAC bila tidak dikirim). Khusus `OWNER` pada `RETAINER` dengan `fieldLeadId` langsung `APPROVED`. |
| `GET` | `/projects` | All | List proyek + `serviceType`, `unitSummary`, `checklistSummary { total, completed }`, serta `rejectionReason` untuk SPK `CANCELLED`. (`FIELD_STAFF` hanya melihat miliknya `!= PENDING_APPROVAL`). |
| `GET` | `/projects/:id` | All | Detail lengkap proyek + `checklistItems[]`, `checklistSummary`, `logs` (dengan `beforePhotoUrl` & `photoUrl`), `expenses`, `invoices`, dan `realProfit`. |
| `PATCH` | `/projects/:id/approve-spk` | `OWNER` | Pilih `fieldLeadId`, ubah status jadi `APPROVED` + catat `AuditLog`. |
| `PATCH` | `/projects/:id/reject-spk` | `OWNER` | Tolak SPK `PENDING_APPROVAL` → `CANCELLED` dengan `rejectionReason` wajib + catat `AuditLog`. |
| `PATCH` | `/projects/:id/resubmit-spk` | `SALES` | Revisi & ajukan ulang SPK `CANCELLED` (belum dieksekusi) termasuk `serviceType`, `unitSummary`, `checklistItems[]` → `PENDING_APPROVAL` + `AuditLog`. |
| `PATCH` | `/projects/:id/checklist/:itemId` | `FIELD_STAFF`, `OWNER` | Toggle centang item checklist teknis (`isChecked`) dengan IDOR guard `fieldLeadId` untuk `FIELD_STAFF`; mengembalikan item terupdate, ringkasan checklist, dan `suggestedProgressPercent`. |
| `POST` | `/projects/:id/logs` | `FIELD_STAFF` | **Transaksi Atomik:** Tambah `ProjectLog` (`progressPercent`, `notes`, `beforePhotoUrl` opsional, `photoUrl` wajib saat `100%`), opsional sinkronisasi `checkedItemIds[]`, + update `progressPercent` & `status` pada `Project`. |

### E. Expenses & Finance

| Method | Endpoint | Roles | Deskripsi |
| --- | --- | --- | --- |
| `POST` | `/expenses` | `FIELD_STAFF` | Submit klaim biaya lapangan kategori MEP/HVAC (`SPAREPART`, `CONSUMABLES`, `EQUIPMENT_RENTAL`, `TRANSPORT`, `SUBCONTRACTOR`, `OTHER`) + `receiptUrl`. Status: `PENDING`. |
| `GET` | `/expenses?status=PENDING` | `OWNER`, `FINANCE`, `FIELD_STAFF` | List klaim biaya + `projectBudgetSummary` (`estimatedCost`, `approvedExpensesTotal`, `pendingExpensesTotal`, `absorptionPercent`) untuk indikator *soft warning*. |
| `PATCH` | `/expenses/:id/approve` | `FINANCE`, `OWNER` | Ubah status jadi `APPROVED` + catat `AuditLog`. |
| `PATCH` | `/expenses/:id/reject` | `FINANCE`, `OWNER` | Ubah status jadi `REJECTED` + `rejectionReason` + catat `AuditLog`. |
| `POST` | `/invoices` | `FINANCE` | Buat tagihan (`INV-YYYY-XXX`) dengan `termLabel` opsional + kalkulasi `subtotal`, `taxRate`, `taxAmount` menggunakan `Prisma.Decimal` dan lock `FOR UPDATE` anti *over-invoicing*. |
| `GET` | `/invoices` | `OWNER`, `FINANCE` | List tagihan & status piutang beserta `termLabel`, `subtotal`, `taxRate`, `taxAmount`, dan kontak klien. |
| `POST` | `/payments` | `FINANCE` | **Transaksi Atomik:** Catat `Payment`, hitung total bayar pada `Invoice`, update status (`PARTIAL` / `PAID`), + `AuditLog`. |

### F. Executive Dashboard, Map & Audit

| Method | Endpoint | Roles | Deskripsi |
| --- | --- | --- | --- |
| `GET` | `/dashboard/summary` | `OWNER`, `FINANCE` | Return KPI inti (`totalRevenue`, `realNetProfit`, `pendingReceivables`, `activeProjectsCount`, `profitComparisonChart[]`) ditambah `pendingApprovalSummary`, `serviceTypeBreakdown`, `burnRateAlerts[]`, dan `unbilledProjects[]` + `unbilledRevenueTotal`. |
| `GET` | `/dashboard/map` | `OWNER` | Filter `?province=&city=&status=&salesId=`. Return proyek dengan koordinat, `pinColor`, `serviceType`, `unitSummary`, `budgetAbsorptionPercent`, `checklistSummary`, dan ringkasan finansial. |
| `GET` | `/audit-logs` | `OWNER` | 50 aktivitas terbaru beserta nama user & role. |

---

## 5. Aturan Teknis Khusus

### A. Logika Warna Pin Peta (`pinColor`)
Dihitung di Backend (`/dashboard/map`):
* **`RED`:** Jika `deadline < now()` dan status belum `COMPLETED`, ATAU `totalApprovedExpenses > estimatedCost`.
* **`AMBER`:** Jika tidak `RED`, tetapi ada `Expense` berstatus `PENDING` atau `Invoice` berstatus `UNPAID`/`PARTIAL`, ATAU serapan budget `>= 80%`.
* **`GREEN`:** Proyek *On Track*, budget `< 80%`, dan tidak ada kendala biaya/tagihan.

### B. Preset Koordinat Animasi `flyTo` (Frontend Leaflet)
Gunakan `map.flyTo([lat, lng], zoom, { duration: 1.5 })` saat dropdown lokasi berubah:
* **Semua Indonesia:** `[-2.5489, 118.0149]`, Zoom `5`
* **Sulawesi Selatan (Kota Makassar):** `[-5.1477, 119.4327]`, Zoom `12`
* **DKI Jakarta:** `[-6.2088, 106.8456]`, Zoom `12`
* **Jawa Timur (Kota Surabaya):** `[-7.2575, 112.7521]`, Zoom `12`

### C. Upload File (Supabase Storage)
* Gunakan **private bucket** `karyaops-uploads` di Supabase dengan folder: `/contracts`, `/progress`, `/receipts`.
* Alur: frontend meminta `POST /storage/upload-ticket`, mengunggah file ke signed upload URL, lalu mengirim **path objek** hasil upload ke endpoint NestJS (`signedDocUrl`, `beforePhotoUrl`, `photoUrl`, `receiptUrl`, `proofUrl`).