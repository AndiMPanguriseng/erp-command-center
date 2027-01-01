# Shift Log & Active Progress (PROGRESS.md)
> **Aturan File Ini:** Khusus buku catatan shift aktif (**maksimal ~50 baris**). Peta fase & riwayat checklist berada di [`ROADMAP.md`](ROADMAP.md); detail per tugas berada di [`docs/tasks/`](docs/tasks/).

## Fokus Aktif (Urutan Eksekusi Menuju Deploy Pertama)
- **Prioritas #1 (Perombakan UI/UX v2 — Eksekusi Pertama):** Migrasi total frontend ke desain **Luminous Bento Glass** (`docs/stitch_field_service_erp_suite_new/`) dalam 4 tahap modular:
  - [`docs/tasks/003-ui-v2-foundation-shell-auth.md`](docs/tasks/003-ui-v2-foundation-shell-auth.md) — Fondasi Design System v2, Shell Glass Rail/Dock, Login & Profil *(mulai di sini)*.
  - [`docs/tasks/004-ui-v2-owner-suite-map.md`](docs/tasks/004-ui-v2-owner-suite-map.md) — Suite Owner & Command Center Map (7 layar).
  - [`docs/tasks/005-ui-v2-sales-finance-suites.md`](docs/tasks/005-ui-v2-sales-finance-suites.md) — Suite Sales & Finance (12 layar + Detail Quotation).
  - [`docs/tasks/006-ui-v2-field-mobile-print-polish.md`](docs/tasks/006-ui-v2-field-mobile-print-polish.md) — Suite Field Staff Mobile, Print A4 & Polish (6 layar).
- **Prioritas #2 (Keamanan):** Audit keamanan & penambalan celah pra-deploy → [`docs/tasks/001-pre-deploy-security-hardening.md`](docs/tasks/001-pre-deploy-security-hardening.md).
- **Prioritas #3 (UX QA 4 Role):** Uji alur pengguna lintas 4 role setelah UI v2 selesai → [`docs/tasks/002-frontend-ux-qa-4-roles.md`](docs/tasks/002-frontend-ux-qa-4-roles.md).

## Baru Selesai
- Implementasi penuh 4 Fase MEP & HVAC Command Center (`PT KaryaOps Teknik Nusantara`) sudah tergabung di `main` (PR #1 + fix `tsc --noEmit`).
- Pembenahan setup alur kerja AI & otomatisasi kualitas:
  - Perbaikan `backend/.gitignore` (file test `*.spec.ts` kini ter-track; `backend/dist/` & `tsbuildinfo` dikeluarkan dari Git).
  - Pembersihan 228 file duplikat skill Prisma & perampingan `.agent/skills/` menjadi 4 skill inti.
  - Penambahan rule keamanan ESLint/Oxlint, static guardrail test (`backend/src/guardrails.spec.ts`), dan GitHub Actions CI.
  - Pemisahan dokumen 3 lapis (`ROADMAP.md`, `docs/tasks/`, `PROGRESS.md`) + `docs/GLOSSARY.md` & `docs/DEPLOY_CHECKLIST.md`.

## Kendala / Catatan Aktif
- Validasi manual end-to-end lintas 4 role di browser (termasuk mobile `FIELD_STAFF` & cetak A4) belum seluruhnya selesai.
- Migrasi DB `20261227000000_mep_hvac_domain` & seed perlu diverifikasi ulang di lingkungan staging sebelum deploy produksi.
- Laporan `security-audit` terbaru belum dibuat di `docs/security/` untuk mengecek kode setelah penggabungan Fase 1–4.

## Langkah Berikutnya (Next Actions)
1. Mulai eksekusi Task `003` (`/plan` fondasi Design System v2, Luminous Glass Shell, Login & Profil), lalu lanjutkan `004` → `005` → `006` (verifikasi `lint`, `tsc`, `build` per task; cek visual browser oleh user).
2. Jalankan `security-audit` & `security-fix` untuk temuan Critical/High (`docs/tasks/001-pre-deploy-security-hardening.md`).
3. Uji alur UX 4 role pasca-v2 (`docs/tasks/002-frontend-ux-qa-4-roles.md`) dan selesaikan [`docs/DEPLOY_CHECKLIST.md`](docs/DEPLOY_CHECKLIST.md) sebelum deploy produksi.