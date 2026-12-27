# Project Progress & Execution Tracker (KaryaOps)
**Lokasi:** Root Monorepo (sejajar dengan `backend/` dan `frontend/`)  
**Tujuan:** Titik masuk pertama AI Agent untuk mengetahui status pengerjaan saat ini dan target sesi berikutnya sesuai timeline 1 minggu.

---

## Status Saat Ini (Current State)
- **Fase Aktif:** Transformasi MEP & HVAC Industrial Command Center (`PT KaryaOps Teknik Nusantara`) — **Fase 1 & Fase 2 selesai ditulis**, menunggu eksekusi Fase 3 (Upgrade 4 Dashboard Role) & Fase 4 (Perombakan Semua Form + Print A4) serta verifikasi build/test/migrasi DB.
- **Fase 1 — Docs, Schema DB, Backend API & Seed MEP/HVAC (2026-12-27):**
  - **Dokumen:** `docs/PRD.md`, `docs/SPEC.md`, dan `docs/DESIGN_SYSTEM.md` disinkronkan ke domain MEP & HVAC (`INSTALLATION` & `PREVENTIVE_MAINTENANCE`), RAB/BOQ + PPN 11%, Checklist Teknis, Foto Before/After, serta tema *Industrial Command Center*.
  - **Prisma & Migrasi Additive:** `backend/prisma/schema.prisma` + `backend/prisma/migrations/20261227000000_mep_hvac_domain/migration.sql` menambahkan enum `ServiceType` & `RabItemCategory`, tabel `quotation_items` & `project_checklist_items` (lengkap dengan Supabase RLS), serta kolom additive pada `quotations`, `projects`, `project_logs` (`beforePhotoUrl`), dan `invoices` (`termLabel`, `subtotal`, `taxRate`, `taxAmount`).
  - **Backend Modules & Seed:** `quotations` (RAB line-items & kalkulasi `Decimal` PPN 11%), `contracts` (detail RAB & klausul MEP), `projects` (preset checklist MEP, `PATCH /projects/:id/checklist/:itemId`, `beforePhotoUrl`, `checkedItemIds` sync), `expenses` (kategori MEP allow-list + batch `projectBudgetSummary`), `finance` (`termLabel` + split DPP/PPN `Decimal`), `dashboard` (`pendingApprovalSummary`, `serviceTypeBreakdown`, `burnRateAlerts`, `unbilledProjects`, `budgetAbsorptionPercent` di peta), unit test (`quotations`, `projects`, `finance`), serta rombak penuh `backend/prisma/seed.ts` ke skenario MEP & HVAC B2B.
- **Fase 2 — Industrial Command Center Theme & Reusable Form Kit (2026-12-27):**
  - **Theme Shell:** `frontend/src/index.css`, `sidebar-nav.tsx`, `app-layout.tsx`, `user-menu.tsx`, `login-page.tsx`, `index.html`, `lib/role.ts`, dan `lib/status.ts` diperbarui ke gaya *Dark Command Sidebar* (`slate-950`) + *High-Contrast Industrial Light Canvas* + aksen `sky-700`/`sky-400`.
  - **Reusable Form Kit & Types:** `lib/mep-presets.ts`, `hooks/use-field.ts`, pembaruan seluruh kontrak tipe di `src/types/*`, dan 6 komponen form baru di `src/components/forms/`: `CurrencyInput`, `DatePresetInput`, `FieldError`, `BudgetAbsorptionBar`, `ChecklistEditor`, dan `WizardStepHeader`.
- **Riwayat Sebelumnya (2026-12-23 s/d 2026-12-26):**
  - Perbaikan alur 3A & 3B via `/swarm`, perbaikan Finance penagihan & `InvoiceA4`, perbaikan Sales pagination/filter, serta implementasi JWT Refresh & Revoke Token (`refresh_tokens`).
- **Fokus Berikutnya (NEXT ACTION):**
  1. Lanjutkan **Fase 3** (Upgrade 4 Dashboard Role: Owner Decision Queue + Burn-Rate + Mini Map, Sales Action Hub, Finance Unbilled/Top Overdue/Budget Watch, Field Daily Dispatch Hub) dan **Fase 4** (Quotation RAB Split-Panel, SPK 3-Step Wizard, semua Slide-over Drawer form, Print A4 *PT KaryaOps Teknik Nusantara*).
  2. Di lingkungan lokal/staging (`backend/` & `frontend/`): jalankan `npm ci`, `npx prisma generate --config prisma7.config.ts`, `npx prisma migrate deploy --config prisma7.config.ts`, `npx prisma db seed --config prisma7.config.ts`, lalu verifikasi `npx tsc --noEmit`, `npm test`, dan `npm run build`.

---

## Timeline & Checklist 1 Minggu

### Hari 1: Fondasi & Database
- [x] Setup Monorepo (`backend/`, `frontend/`, `docs/`) & Push ke GitHub (`main`)
- [x] Finalisasi 4 dokumen panduan (`PRD.md`, `SPEC.md`, `DESIGN_SYSTEM.md`, `AGENTS.md`)
- [x] Instalasi manual library Backend (NestJS, Prisma, JWT) & Frontend (Vite, Tailwind v4, Shadcn UI, Leaflet)
- [x] Konfigurasi Supabase (`DIRECT_URL` di `prisma7.config.ts`, `DATABASE_URL` untuk runtime)
- [x] Prisma Migrate & Seeding (`backend/prisma/seed.ts`: 4 akun role, 4 klien, 6 proyek berkoordinat Makassar/Jakarta/Surabaya)

### Hari 2: Backend — Core, Auth, Sales & Kontrak
- [x] **Sesi 1:** `PrismaModule`, `ResponseInterceptor`, `HttpExceptionFilter`, `JwtAuthGuard`, `RolesGuard`, Modul `auth` & `users`
- [x] **Sesi 2:** Modul `clients`, `quotations`, dan `contracts` (transaksi atomik `from-quotation`, Approval Gerbang 1, `AuditLog`)
- [x] Validasi Manual: `npm run test`, `npm run build`, dan 9 skenario Postman

### Hari 3: Backend — Proyek/SPK, Lapangan, Finance & Dashboard Map
- [x] **Sesi 3A:** Modul `projects` (Ajukan SPK, Approval Gerbang 2 oleh Owner, `POST /projects/:id/logs` atomik) & `expenses` (submit & approve/reject)
- [x] **Sesi 3B:** Modul `finance` (`invoices`, `payments` atomik), `dashboard` (`/summary` KPI & `/map` dengan logika `pinColor`), dan `audit`
- [ ] Validasi Manual: Tes seluruh endpoint Sesi 3 di Postman

### Hari 4: Frontend — Setup, Auth, Executive Dashboard, Command Map & Approvals
- [x] **Sesi 4A (Fondasi & Auth):**
  - Baca `docs/stitch-refs/karyaops_design_system.md` & `login_karyaops_desktop/code.html`.
  - Setup `src/lib/api.ts` (Axios + Bearer token), `src/lib/supabase.ts`, Auth Context, halaman Login, halaman 404 (`404_halaman_tidak_ditemukan`), dan Layout Sidebar/Topbar responsif per Role.
- [x] **Sesi 4B (Owner Dashboard & Approval Center):**
  - Acuan Stitch (`docs/stitch_field_service_erp_suite/`): `executive_dashboard_owner/code.html`, `approval_center_contracts_spk/code.html`, `print_preview_kontrak_a4/code.html`, `print_preview_spk_a4/code.html`.
  - Bangun Executive Dashboard (4 KPI Cards, Recharts Estimasi vs Profit Riil, Status Proyek, Perlu Perhatian + Cek Anggaran, Top Proyek, Audit Feed) & Approval Center (tab Kontrak/SPK/Riwayat, Approve/Reject Kontrak, Approve SPK + pilih Field PIC, Print A4 via `react-to-print`).
- [x] **Sesi 4C (Command Center Map & Daftar/Detail Proyek):**
  - Acuan Stitch: `operational_command_center_map/code.html`, `daftar_proyek_owner_desktop/code.html`, `detail_proyek_owner_desktop/code.html`, `fullscreen_photo_viewer_shared/code.html`.
  - Bangun Command Center Map (`react-leaflet` + CartoDB Positron, filter area/status/sales + `flyTo`, Custom Pins, Slide-over Drawer / Sheet mobile), Daftar Proyek (search + filter + tabel desktop + card mobile), Detail Proyek bertab (Ringkasan, Progres & Foto, Biaya, Invoice, Dokumen, Aktivitas), dan Fullscreen Photo Viewer.
  - File utama: `pages/map/command-center-page.tsx`, `components/map/*`, `pages/projects/projects-page.tsx`, `pages/projects/project-detail-page.tsx`, `components/projects/project-detail-content.tsx`, `components/common/fullscreen-photo-viewer.tsx`.
- [ ] Validasi Manual 4C: build/dev, login OWNER, buka `/map` (filter + pin + drawer), `/projects` (search/filter), `/projects/:id` (tab + print + viewer foto).

### Hari 5: Frontend — Sales Pipeline & Field Operations (Mobile-First)
- [x] **Sesi 5A (Sales CRM, Quotation, Kontrak & SPK):**
  - Acuan Stitch: `sales_pipeline_crm_sales/code.html`, `master_klien_detail_sales_desktop/code.html`, `buat_daftar_quotation_sales_desktop/code.html`, `kontrak_tanda_tangan_sales_desktop/code.html`, `ajukan_daftar_spk_saya_sales_desktop/code.html`, `repeat_order_cepat_sales_desktop/code.html`.
  - Bangun Kanban Pipeline, Master Klien, Form Quotation, Generate Kontrak & Upload Signed PDF, serta Pengajuan SPK & Quick Repeat Order.
  - File utama: `pages/sales/sales-pipeline-page.tsx`, `pages/sales/clients-page.tsx`, `pages/sales/quotations-page.tsx`, `pages/sales/contracts-page.tsx`, `pages/sales/spk-page.tsx`, `pages/sales/repeat-order-page.tsx`, `components/sales/contract-sales-detail.tsx`, `components/sales/location-picker-map.tsx`, `hooks/use-sales.ts`, `types/sales.ts`, `lib/upload.ts`.
- [ ] Validasi Manual 5A: build/dev, login SALES, cek pipeline + drag kartu, tambah klien + filter, buat/kirim/negosiasi quotation + konversi kontrak, upload TTD SIGNED (Supabase Storage), cetak PDF kontrak, ajukan SPK + pin peta, repeat order klien retainer.
- [x] **Sesi 5B (Field Operations — Mobile-First):**
  - Acuan Stitch: `field_operations_app_technician/code.html`, `detail_tugas_staf_lapangan_mobile/code.html`, `update_progress_claim_expense/code.html`, `klaim_biaya_staf_lapangan_mobile/code.html`, `riwayat_profil_staf_lapangan_mobile/code.html`.
  - Bangun tampilan Mobile-First Staf Lapangan dengan Bottom Nav: Daftar Tugas SPK, Detail Tugas, Update Progres + upload foto, Klaim Biaya + foto struk, dan Riwayat.

### Hari 6: Frontend — Finance, Ringkasan Keuangan & Audit Trail
- [x] **Sesi 6A (Finance Operations):**
  - Acuan Stitch: `finance_reconciliation_admin_finance/code.html`, `approval_biaya_finance_desktop/code.html`, `invoice_buat_tagihan_finance_desktop/code.html`, `catat_pembayaran_finance_desktop/code.html`, `print_preview_invoice_a4/code.html`.
  - Bangun Antrean Approval Biaya (+ preview foto struk), Pembuatan Invoice (+ Print A4), dan Pencatatan Pembayaran.
  - File utama: `pages/finance/finance-dashboard-page.tsx`, `pages/finance/finance-expenses-page.tsx`, `pages/finance/invoices-page.tsx`, `components/finance/{cash-flow-chart,aging-buckets,payment-form-sheet,expense-approval-card,expense-detail-panel}.tsx`, `components/print/invoice-a4.tsx`, `hooks/use-finance.ts`, `lib/finance.ts`, `types/finance.ts`.
- [x] **Sesi 6B (Piutang AR, Profit Proyek, Audit & Profil):**
  - Acuan Stitch: `piutang_ar_finance_desktop/code.html`, `profit_proyek_finance_desktop/code.html`, `keuangan_ringkasan_owner_desktop/code.html`, `audit_trail_owner_desktop/code.html`, `profil_pengguna_shared/code.html`.
  - Bangun halaman Monitoring Piutang AR, Analisis Profit per Proyek, Ringkasan Keuangan Owner, Audit Logs, dan Profil Pengguna.
  - File utama: `pages/finance/{receivables-page,profit-page,owner-finance-summary-page}.tsx`, `pages/audit/audit-trail-page.tsx`, `pages/profile/profile-page.tsx`, wiring di `App.tsx`, `config/navigation.ts`, `components/layout/user-menu.tsx`.
- [ ] Validasi Manual 6A + 6B: build/dev, login FINANCE & OWNER, uji seluruh halaman finance, `/finance-summary`, `/audit`, dan `/profile` di semua role.

### Hari 7: Integrasi, Deploy & Rehearsal
- [ ] Tes End-to-End 4 Role (*Sales Deal → Owner Approve Kontrak → Sales Upload TTD & Ajukan SPK → Owner Approve SPK → Field Input Biaya → Finance Approve → Peta & Profit Owner berubah*)
- [ ] Perbaikan bug UI/responsif mobile
- [ ] Deploy Frontend & Backend + Latihan Skenario Demo