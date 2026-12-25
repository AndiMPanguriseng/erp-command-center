# Project Progress & Execution Tracker (KaryaOps)
**Lokasi:** Root Monorepo (sejajar dengan `backend/` dan `frontend/`)  
**Tujuan:** Titik masuk pertama AI Agent untuk mengetahui status pengerjaan saat ini dan target sesi berikutnya sesuai timeline 1 minggu.

---

## Status Saat Ini (Current State)
- **Fase Aktif:** Perbaikan Alur Bisnis 3A & 3B + UI/UX Lintas 4 Role (2026-12-26, via `/swarm`) — integrasi & verifikasi build/test selesai, menunggu validasi manual di browser.
- **Perbaikan Alur 3A & 3B 2026-12-26 (Swarm):**
  - **Backend (32/32 unit test swarm, 8/8 E2E workflow test 3A/3B, & `nest build` lolos):** `PATCH /contracts/:id/resubmit` (`REJECTED → PENDING_APPROVAL` + IDOR guard + AuditLog), auto-upgrade `NEW_LEAD → ONE_TIME` saat `upload-signed`, `PATCH /projects/:id/reject-spk` (`CANCELLED` + `AuditLog` `REJECT_SPK`), `PATCH /projects/:id/resubmit-spk` (revisi SPK ditolak), batch `rejectionReason` di `GET /projects` tanpa N+1, `POST /projects` khusus `OWNER` klien `RETAINER` + `fieldLeadId` langsung `APPROVED`, wajib `photoUrl` saat progres `100%`, serta validasi atomik *over-invoicing* (`FOR UPDATE` + `Prisma.Decimal`) di `POST /invoices`. Test end-to-end stateful 3A & 3B + edge cases di `backend/test/workflow-3a-3b.e2e.spec.ts`. Tanpa perubahan `schema.prisma`.
  - **Frontend Sales & Komponen Bersama:** `DealWorkflowStepper` (6 tahap end-to-end) dan `RetainerSpkForm` bersama (toggle lokasi proyek terakhir vs `LocationPickerMap`, `startDate`, indikator selisih harga vs order terakhir); revisi & ajukan ulang Kontrak `REJECTED` dan SPK `CANCELLED`; konsolidasi `/sales/repeat-order` & `/sales/projects`; stepper + CTA kontekstual di Detail Quotation & Kontrak.
  - **Frontend Owner & Navigasi:** Tombol **Tolak SPK** + dialog alasan di `ApprovalCenterPage`; tombol **"Buat SPK Retainer"** khusus Owner di `/projects` (memakai `RetainerSpkForm mode="owner"` + pilih PIC Lapangan); `DealWorkflowStepper` & banner alasan tolak di `/projects/:id`; badge angka antrean di sidebar/drawer/bottom-nav lintas 4 role (`useNavBadges` dengan query ketat per role).
  - **Frontend Field Staff (Mobile):** Preset progres `25/50/75/100%` + slider, komponen `PhotoUploadField` dengan preview foto & cleanup `URL.revokeObjectURL` aman `<StrictMode>`, validasi wajib foto saat `100%`, dan pintasan **Ajukan Klaim Biaya** ke `/field/expenses?projectId=...`.
  - **Dokumen:** `AGENTS.md` (Protokol Mode Swarm & kebijakan verifikasi terminal), `docs/PRD.md` (3A & 3B), dan `docs/SPEC.md` (kontrak API) telah disinkronkan.
- **Perbaikan FINANCE 2026-12-26:** `INVOICE_INCLUDE` di backend menyertakan `phone`, `email`, dan `address` klien; tombol **Tagih** di Dashboard Keuangan mengarahkan ke `/finance/receivables?filter=overdue` dengan banner reset filter; tombol **Periksa** mengarahkan ke `/finance/invoices?due=week` untuk menyaring tagihan jatuh tempo ≤ 7 hari; kolom aksi tabel Piutang & Invoice menampilkan tombol **Tagih** eksplisit yang membuka `InvoiceBillingDialog` (info kontak klien + tombol salin telepon/email, tombol 1-klik **Salin Pesan Penagihan**, dan **Cetak / Simpan PDF**); template `InvoiceA4` adaptif menonjolkan **Nominal Sisa yang Harus Dibayar**, badge keterlambatan, dan tabel riwayat pembayaran diterima.
- **Perbaikan SALES 2026-12-23:** `GET /quotations` kini mendukung pagination (`page`/`limit` maks 100), filter `status`, `search`, dan urutan prioritas `SENT → NEGOTIATION → WON → LOST → DRAFT`; endpoint baru `GET /quotations/:id` dengan guard kepemilikan; transisi status quotation dibatasi state machine + audit log `UPDATE_QUOTATION_STATUS`; `GET /contracts` diurutkan `PENDING_APPROVAL → APPROVED → SIGNED → REJECTED`; halaman detail quotation `/sales/quotations/:id`; tombol Buat Quotation & Buat Pengajuan SPK membuka dialog; ringkasan status quotation jadi kartu horizontal; filter status + pagination + menu aksi titik tiga; map form SPK memakai konfigurasi tile CARTO bersama (`src/lib/map-tiles.ts`); pratinjau dokumen bertanda tangan via signed URL + dialog; penjelasan tipe klien & RETAINER khusus Owner. Laporan audit rencana: `docs/security/audit-2026-12-23.md`.
- **Terakhir Selesai:** Frontend **Sesi 6A** (Dashboard Keuangan + grafik arus kas, Approval Biaya + preview foto struk, Invoice & Pembayaran + upload bukti + Print A4 Invoice) dan **Sesi 6B** (Piutang AR + Aging Analysis interaktif, Profit Proyek, Ringkasan Keuangan Owner, Audit Trail dengan filter aksi/pelaku, Profil Pengguna read-only + daftar modul per role).
- **Implementasi JWT Refresh & Revoke Token (2026-12-26):**
  - **Prisma & Migrasi:** Menambahkan `tokenVersion` pada `User` dan tabel `RefreshToken` (`refresh_tokens` + RLS enabled) di `backend/prisma/schema.prisma` dan `backend/prisma/migrations/20261226000000_add_refresh_tokens/migration.sql`.
  - **Backend (`auth`):** Access token `15m` dengan klaim `tokenVersion` (diverifikasi di `JwtStrategy`), opaque refresh token ter-hash SHA-256 via `httpOnly` cookie (`karyaops_refresh_token`), rotasi atomik + deteksi *reuse* (`POST /auth/refresh`), `POST /auth/logout` (cabut sesi saat ini), dan `POST /auth/logout-all` (inkremen `tokenVersion` + cabut semua sesi). 8/8 unit test `auth.service.spec.ts` & `nest build` lolos.
  - **Frontend (`api.ts`, `auth-provider.tsx`):** `withCredentials: true`, interceptor `401` single-flight auto-refresh + retry request, sinkronisasi state via event `karyaops:session-refreshed`, serta `logout()` memanggil `POST /auth/logout` dan `logoutAll()` tersedia di `AuthContext`.
- **Fokus Berikutnya (NEXT ACTION):**
  1. Terapkan migrasi database (`npx prisma migrate deploy --config prisma7.config.ts` di `backend/`) sebelum menjalankan server/validasi browser.
  2. Validasi manual end-to-end 4 role di browser (`npm run dev` di `backend/` & `frontend/`): uji revisi Kontrak `REJECTED` & SPK `CANCELLED`, auto `NEW_LEAD → ONE_TIME`, buat SPK Retainer oleh Sales & Owner (langsung `APPROVED`), badge antrean sidebar di 4 role, mobile UX Field Staff (preset progres, preview & wajib foto 100%, pintasan klaim biaya), batas *over-invoicing* Finance, dialog penagihan Invoice A4, serta alur refresh/logout token.
  3. (Opsional terpisah) Perbaiki 2 issue pre-existing di luar scope: `baseUrl` deprecated pada `frontend/tsconfig*.json` (TS 6.0.3) dan 2 mock `$transaction` di `backend/src/modules/quotations/quotations.service.spec.ts`.
  4. Tes seluruh endpoint Sesi 3 di Postman (belum tervalidasi).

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