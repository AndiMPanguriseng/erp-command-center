# Project Roadmap (KaryaOps)
Peta target besar per fase untuk **PT KaryaOps Teknik Nusantara** (*MEP & HVAC Industrial Command Center*).
- Status shift aktif harian → [`PROGRESS.md`](PROGRESS.md)
- Kartu tugas rinci aktif → [`docs/tasks/`](docs/tasks/)

---

## Fase 1–4: Fondasi, Fitur Inti & Upgrade Domain MEP/HVAC *(Selesai Implementasi)*

### Fase 1 — Fondasi, Database, Auth & Domain MEP/HVAC
- [x] Setup monorepo (`backend/`, `frontend/`, `docs/`), dokumentasi inti (`PRD.md`, `SPEC.md`, `DESIGN_SYSTEM.md`, `AGENTS.md`).
- [x] Skema PostgreSQL Supabase + Prisma 7 (`prisma7.config.ts`), migrasi additive `20261227000000_mep_hvac_domain` (`ServiceType`, `RabItemCategory`, `quotation_items`, `project_checklist_items`, termin invoice, foto Before/After) + seed MEP/HVAC.
- [x] Backend hardening dasar: `APP_GUARD` (`JwtAuthGuard` + `RolesGuard`), `ValidationPipe` (`whitelist`, `forbidNonWhitelisted`), `useSecurityHeaders()`, `validateEnv`, dan upload file via backend signed URL (`POST /storage/upload-ticket`).

### Fase 2 — Backend Modul Bisnis & Theme Shell Frontend
- [x] Modul `auth`, `users`, `clients`, `quotations` (RAB + PPN 11% `Decimal`), `contracts` (Approval Gerbang 1 + resubmit + upload TTD), `projects` (Approval Gerbang 2 + checklist MEP + progress log atomik), `expenses`, `finance` (`invoices` termin + `payments` atomik), `dashboard` (`/summary` & `/map`), `audit`, `storage`.
- [x] Industrial Command Center theme shell (`slate-950` sidebar + light canvas + `sky-700`) & 6 komponen Reusable Form Kit (`CurrencyInput`, `DatePresetInput`, `FieldError`, `BudgetAbsorptionBar`, `ChecklistEditor`, `WizardStepHeader`).

### Fase 3–4 — Suite 4 Role & Dokumen Cetak A4
- [x] **Owner Suite:** Executive Dashboard 3 zona, Decision Queue, Burn-Rate Alerts, Command Center Map (`react-leaflet`), Daftar/Detail Proyek, Approval Center, & Print A4 Kontrak/SPK.
- [x] **Sales Suite:** Action Hub, Kanban Pipeline, Master Klien, Split-Panel RAB Builder + PPN 11%, 3-Step SPK Wizard (Standard & Retainer), & revisi/upload TTD Kontrak.
- [x] **Finance Suite:** Finance Dashboard, Unbilled Revenue & Overdue Cards, Expense Approval dengan *soft warning* serapan budget, Invoice Termin + Print A4, Payment Sheet, Piutang AR, & Profit Proyek.
- [x] **Field Suite (Mobile-First):** Daily Dispatch Summary, TasksPage dengan 1-tap Maps & PIC, checklist MEP interaktif, foto Before/After, & Klaim Biaya.

---

## Fase 5: Pra-Deploy — Perombakan UI v2, Security Hardening, UX QA & Rilis Pertama *(Aktif)*
- [x] Pembenahan alur kerja AI, `backend/.gitignore`, linter keamanan, static guardrail test, dan GitHub Actions CI.
- [x] **Perombakan UI/UX v2 — Luminous Bento Glass (Prioritas #1 — Selesai):** Migrasi penuh seluruh 27 layar + `DESIGN_SYSTEM.md` ke acuan `docs/stitch_field_service_erp_suite_new/` (frontend-only, `Two-Way Door`):
  - [x] Fondasi Design System v2, Luminous Glass Shell, Login & Profil → [`docs/tasks/archive/003-ui-v2-foundation-shell-auth.md`](docs/tasks/archive/003-ui-v2-foundation-shell-auth.md).
  - [x] Suite Owner & Command Center Map (7 layar) → [`docs/tasks/archive/004-ui-v2-owner-suite-map.md`](docs/tasks/archive/004-ui-v2-owner-suite-map.md).
  - [x] Suite Sales & Finance (12 layar + Detail Quotation) → [`docs/tasks/archive/005-ui-v2-sales-finance-suites.md`](docs/tasks/archive/005-ui-v2-sales-finance-suites.md).
  - [x] Suite Field Staff Mobile, Print A4 & Final Polish (6 layar) → [`docs/tasks/archive/006-ui-v2-field-mobile-print-polish.md`](docs/tasks/archive/006-ui-v2-field-mobile-print-polish.md).
- [ ] **Keamanan (Prioritas #2):** Jalankan `security-audit`, tutup semua temuan Critical/High via `security-fix`, dan tambahkan test RBAC/IDOR (401/403/404) di backend → [`docs/tasks/001-pre-deploy-security-hardening.md`](docs/tasks/001-pre-deploy-security-hardening.md).
- [ ] **Frontend & UX QA (Prioritas #3):** Perbaikan ergonomi, responsif desktop/mobile, validasi error/empty state, dan tes end-to-end 4 role di browser → [`docs/tasks/002-frontend-ux-qa-4-roles.md`](docs/tasks/002-frontend-ux-qa-4-roles.md).
- [ ] **Staging & Deploy Produksi:** Jalankan migrasi Prisma + seed staging, verifikasi seluruh [`docs/DEPLOY_CHECKLIST.md`](docs/DEPLOY_CHECKLIST.md), lalu deploy Frontend & Backend.

---

## Fase 6: Pasca-Deploy — Stabilisasi & Kualitas Jangka Panjang
- [ ] Pasang `@playwright/test` dan bangun suite E2E otomatis lintas 4 role (aktifkan kembali pola Playwright E2E).
- [ ] Perketat `@typescript-eslint/no-explicit-any` di `backend/oxlint.json` dari `"warn"` menjadi `"error"`, serta rapikan warning ESLint komponen lama (`react-hooks/set-state-in-effect`, `react-hooks/refs`, `react-refresh/only-export-components`, `innerHTML`) agar kembali ke `"error"`.
- [ ] Mulai dokumentasi `docs/adr/` secara bertahap untuk setiap keputusan arsitektur baru pasca-live.
- [ ] Buat `README.md` root yang ringkas & bersihkan template bawaan `backend/README.md` dan `frontend/README.md`.
- [ ] Evaluasi performa query & indeks PostgreSQL berdasarkan data produksi aktual.
