# Shift Log & Active Progress (PROGRESS.md)
> **Aturan File Ini:** Khusus buku catatan shift aktif (**maksimal ~50 baris**). Peta fase & riwayat checklist berada di [`ROADMAP.md`](ROADMAP.md); detail per tugas berada di [`docs/tasks/`](docs/tasks/).

## Fokus Aktif (Menuju Deploy Pertama — Target 1 Minggu)
- **Prioritas #1 (Keamanan):** Audit keamanan menyeluruh & penambalan celah pra-deploy → [`docs/tasks/001-pre-deploy-security-hardening.md`](docs/tasks/001-pre-deploy-security-hardening.md).
- **Prioritas #2 (Frontend & UX):** Perbaikan UI/UX dan pengujian alur pengguna lintas 4 role (`OWNER`, `SALES`, `FINANCE`, `FIELD_STAFF`) → [`docs/tasks/002-frontend-ux-qa-4-roles.md`](docs/tasks/002-frontend-ux-qa-4-roles.md).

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
1. Review & merge PR pembenahan workflow AI (`chore/ai-workflow-audit-cleanup`).
2. Jalankan `security-audit` (read-only) untuk menghasilkan `docs/security/audit-YYYY-MM-DD.md`, lalu lanjutkan `security-fix` untuk temuan Critical/High (`docs/tasks/001-pre-deploy-security-hardening.md`).
3. Uji alur UX 4 role di browser & perbaiki temuan frontend memakai skill `karyaops-ui-ux-qa` (`docs/tasks/002-frontend-ux-qa-4-roles.md`).
4. Jalankan seluruh item di [`docs/DEPLOY_CHECKLIST.md`](docs/DEPLOY_CHECKLIST.md) sebelum deploy produksi.