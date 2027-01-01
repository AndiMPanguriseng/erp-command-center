# Shift Log & Active Progress (PROGRESS.md)
> **Aturan File Ini:** Khusus buku catatan shift aktif (**maksimal ~50 baris**). Peta fase & riwayat checklist berada di [`ROADMAP.md`](ROADMAP.md); detail per tugas berada di [`docs/tasks/`](docs/tasks/).

## Fokus Aktif (Urutan Eksekusi Menuju Deploy Pertama)
- **Prioritas #1 (Perombakan UI/UX v2 — Luminous Bento Glass):** Fondasi Task `003` selesai; lanjut ke 3 suite layar:
  - [`docs/tasks/004-ui-v2-owner-suite-map.md`](docs/tasks/004-ui-v2-owner-suite-map.md) — Suite Owner & Command Center Map (7 layar) *(berikutnya)*.
  - [`docs/tasks/005-ui-v2-sales-finance-suites.md`](docs/tasks/005-ui-v2-sales-finance-suites.md) — Suite Sales & Finance (12 layar + Detail Quotation).
  - [`docs/tasks/006-ui-v2-field-mobile-print-polish.md`](docs/tasks/006-ui-v2-field-mobile-print-polish.md) — Suite Field Staff Mobile, Print A4 & Polish (6 layar).
- **Prioritas #2 (Keamanan):** Audit keamanan & penambalan celah pra-deploy → [`docs/tasks/001-pre-deploy-security-hardening.md`](docs/tasks/001-pre-deploy-security-hardening.md).
- **Prioritas #3 (UX QA 4 Role):** Uji alur pengguna lintas 4 role setelah UI v2 selesai → [`docs/tasks/002-frontend-ux-qa-4-roles.md`](docs/tasks/002-frontend-ux-qa-4-roles.md).

## Baru Selesai
- **Task `003` — UI/UX v2 Fondasi Design System, Luminous Glass Shell, Login & Profil (branch `fromAntiGravityRemote`):**
  - `docs/DESIGN_SYSTEM.md`, `frontend/index.html` (`Plus Jakarta Sans` & `JetBrains Mono`), dan `frontend/src/index.css` (token v2 + `.ambient-canvas`, `.bento-glass`, `.floating-rail`, `.bottom-dock`, `.brand-grad`).
  - Restyle seluruh 16 Shadcn UI primitives (`components/ui/*`) & 6 Reusable Form Kit (`components/forms/*`) ke gaya rounded/glass/pill v2.
  - Luminous Glass App Shell (`components/layout/*`): Floating Hover-Expand Rail (`68px → 248px`) desktop, Glass Drawer tablet/mobile, Floating Bottom Pill Dock `FIELD_STAFF`, Command Palette (`⌘K`), Notification Bell Popover (`useNavBadges`), dan User Pill.
  - Rombak `login-page.tsx` (tetap menjaga guard `VITE_ENABLE_DEMO_LOGIN === 'true'`), `profile-page.tsx`, `not-found-page.tsx`, dan `module-placeholder.tsx`.
- Pembenahan workflow AI + sinkronisasi mock Vitest backend (PR #2 & PR #3 sudah di-merge ke `main`).

## Kendala / Catatan Aktif
- Verifikasi visual browser Task `003` dilakukan user saat review PR sebelum lanjut ke `004`–`006`.
- Migrasi DB `20261227000000_mep_hvac_domain` & laporan `security-audit` terbaru tetap dijadwalkan sebelum deploy produksi.

## Langkah Berikutnya (Next Actions)
1. Review & merge PR Task `003` dari `fromAntiGravityRemote` ke `main`.
2. Lanjutkan eksekusi Task `004` (Suite Owner & Map), `005` (Suite Sales & Finance), dan `006` (Suite Field Mobile & Print A4).
3. Jalankan Task `001` (`security-audit` → `security-fix`), Task `002` (UX QA 4 role), dan [`docs/DEPLOY_CHECKLIST.md`](docs/DEPLOY_CHECKLIST.md).