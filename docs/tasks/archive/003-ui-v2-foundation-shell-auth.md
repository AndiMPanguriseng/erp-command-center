# 003 — UI/UX v2: Fondasi Design System, Luminous Glass Shell, Login & Profil

- **Status:** `done`
- **Prioritas:** `P0 (Eksekusi Pertama — Prasyarat Task 004–006)`
- **Klasifikasi Risiko:** `Two-Way Door`
- **Mode Disarankan:** `/plan`
- **Area Terkait:** `frontend/`, `docs/DESIGN_SYSTEM.md`

## Tujuan
Membangun seluruh fondasi visual **KaryaOps v2 (*Luminous Bento Glass*)** mengacu persis pada `docs/stitch_field_service_erp_suite_new/stitch_field_service_erp_suite/` (token warna, tipografi, glassmorphism, floating hover-expand rail desktop, mobile glass drawer, floating bottom dock teknisi, header widgets, UI primitives, Form Kit, serta halaman Login, Profil & 404). Selesai jika fondasi token/shell siap dipakai langsung oleh Task `004`–`006` tanpa perubahan backend, dan lolos `lint`, `tsc --noEmit`, serta `build`.

## Acuan Desain v2 (Otorisasi Eksplisit)
- Base folder: `docs/stitch_field_service_erp_suite_new/stitch_field_service_erp_suite/`
- Layar target di task ini (2 layar v2 + 404):
  - `v2_login_luminous_bento_glass` (`code.html`, `screen.png`) → `frontend/src/pages/login-page.tsx`
  - `v2_shared_profil_sesi` (`code.html`, `screen.png`) → `frontend/src/pages/profile/profile-page.tsx`
  - Shell Desktop & Header → mengacu `v2_owner_dashboard_hover_expand_rail`
  - Shell Mobile `FIELD_STAFF` → mengacu `v2_field_staff_dispatch_mobile`

## Checklist Pekerjaan
- [x] **Update `docs/DESIGN_SYSTEM.md`:** Diperbarui ke **v2 Luminous Bento Glass** sebagai *single source of truth* baru.
- [x] **Tipografi & Token CSS:** Google Fonts `Plus Jakarta Sans` & `JetBrains Mono` + `<meta name="theme-color" content="#F4F7FB" />` di `frontend/index.html`; token `@theme inline`, `:root`, dan utility `.ambient-canvas`, `.bento-glass`, `.glass-card`, `.glass-mini`, `.mobile-glass`, `.floating-rail`, `.bottom-dock`, `.brand-grad` di `frontend/src/index.css`.
- [x] **Shadcn UI Primitives (`frontend/src/components/ui/`):** Restyle `card`, `button`, `badge`, `input`, `select`, `textarea`, `table`, `dialog`, `sheet`, `tabs`, `progress`, `dropdown-menu`, `avatar`, dan `sonner` tanpa mengubah props/API.
- [x] **Reusable Form Kit (`frontend/src/components/forms/`):** Restyle `currency-input`, `date-preset-input`, `field-error`, `budget-absorption-bar`, `checklist-editor`, dan `wizard-step-header` tanpa mengubah kontrak validasi.
- [x] **Luminous Glass App Shell (`frontend/src/components/layout/`):** Floating Hover-Expand Rail (`68px → 248px`) desktop, Glass Drawer (`Sheet`) tablet/mobile, dan compact header + Floating Bottom Pill Dock khusus `FIELD_STAFF`.
- [x] **Widget Header Client-Side:** Command Palette (`⌘K`, `command-palette.tsx`), Notification Bell Popover (`notification-popover.tsx`, data nyata `useNavBadges`), dan User Pill (`user-menu.tsx`).
- [x] **Halaman Auth, Profil & 404:** Rombak `login-page.tsx` (tetap menjaga guard `VITE_ENABLE_DEMO_LOGIN === 'true'`), `profile-page.tsx`, `not-found-page.tsx`, dan `module-placeholder.tsx`.
- [x] **Verifikasi Otomatis (`frontend/`):** Terverifikasi hijau melalui GitHub Actions CI (`npm run lint`, `tsc -b` dengan `strict: true`, `vite build`). *(Verifikasi visual browser oleh user).*

## Retro Singkat (Diisi Saat Selesai)
- **Pelajaran:** Menjaga props & export Base UI primitives serta kontrak validasi Zod tetap utuh saat upgrade visual mencegah regresi lintas 40+ halaman yang belum dimigrasi (`004`–`006`).
- **Tindakan Deterministik:** Seluruh file baru/diubah diverifikasi langsung oleh CI ESLint (termasuk rule keamanan & React Hooks) dan TypeScript `strict: true`.
