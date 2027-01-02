# Shift Log & Active Progress (PROGRESS.md)
> **Aturan File Ini:** Khusus buku catatan shift aktif (**maksimal ~50 baris**). Peta fase & riwayat checklist berada di [`ROADMAP.md`](ROADMAP.md); detail per tugas berada di [`docs/tasks/`](docs/tasks/).

## Fokus Aktif (Urutan Eksekusi Menuju Deploy Pertama)
- **Prioritas #1 (Keamanan Pra-Deploy):** Audit keamanan (`security-audit`) & penambalan celah Critical/High (`security-fix`) + test RBAC/IDOR → [`docs/tasks/001-pre-deploy-security-hardening.md`](docs/tasks/001-pre-deploy-security-hardening.md).
- **Prioritas #2 (UX QA 4 Role):** Uji alur pengguna lintas 4 role pada UI/UX v2 (*Luminous Bento Glass*) → [`docs/tasks/002-frontend-ux-qa-4-roles.md`](docs/tasks/002-frontend-ux-qa-4-roles.md).
- **Prioritas #3 (Staging & Deploy Produksi):** Migrasi Prisma + seed staging & verifikasi [`docs/DEPLOY_CHECKLIST.md`](docs/DEPLOY_CHECKLIST.md).

## Baru Selesai
- **UI/UX v2 — Luminous Bento Glass (Tasks `004`, `005`, `006` selesai via `/swarm`, 68 file frontend):**
  - **Task `004` (Suite Owner & Map — 7 layar):** Executive Dashboard 4 zona + Recharts pill bars, Approval Center (Gerbang 1 & 2 + Riwayat), Command Center Map (`z-index` terisolasi di bawah rail `z-40` & modal `z-50`), Daftar/Detail Proyek + Checklist MEP, Ringkasan Keuangan Owner, dan Audit Trail.
  - **Task `005` (Suite Sales & Finance — 12 layar + Detail Quotation):** Sales Action Hub, 4-kolom Kanban glass, Master Klien + Drawer, Quotation List/Detail & Split-Panel RAB/BOQ Builder (PPN 11% utuh), Kontrak + Upload TTD signed URL, 3-Step SPK Wizard + Repeat Order; Finance Dashboard + Cash Flow Chart, Approval Biaya (*soft warning* budget), Invoice Termin + Payment Sheet, Piutang AR Aging, & Profit Proyek.
  - **Task `006` (Field Staff Mobile, Print A4 & Polish — 6 layar + shared):** 3 layar mobile `FIELD_STAFF` (`.mobile-glass`, target sentuh `h-12`), 3 template Print A4 (`Invoice`, `Kontrak`, `SPK`) + Print Dialog + `@media print` bersih di `index.css`, pembersihan `App.css`, dan restyle `DealWorkflowStepper`, `FullScreenLoader`, `FullscreenPhotoViewer`.
  - **Verifikasi `frontend/`:** `npm run lint` (0 error, 57 warning warisan Fase 6), `npx tsc --noEmit` (0 error), `npm run build` (0 error, 2.29s).
- **Task `003` (Fondasi Design System v2, Glass Shell, Login & Profil):** Sudah di-merge ke `main` (PR #4).

## Kendala / Catatan Aktif
- Perubahan Tasks `004`–`006` diajukan via PR dari branch `fromAntiGravityRemote` ke `main`.
- Verifikasi visual browser lintas 4 role dilakukan saat review PR & dilanjutkan bersama Task `002`.
- Migrasi DB `20261227000000_mep_hvac_domain` & laporan `security-audit` terbaru tetap menjadi prasyarat deploy produksi.

## Langkah Berikutnya (Next Actions)
1. Review & merge PR Tasks `004`–`006` dari `fromAntiGravityRemote` ke `main`.
2. Jalankan Task `001` (`security-audit` → `security-fix` + test RBAC/IDOR).
3. Jalankan Task `002` (Frontend & UX QA 4 role) lalu selesaikan [`docs/DEPLOY_CHECKLIST.md`](docs/DEPLOY_CHECKLIST.md).