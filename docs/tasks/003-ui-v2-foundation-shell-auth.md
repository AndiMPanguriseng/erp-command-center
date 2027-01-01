# 003 — UI/UX v2: Fondasi Design System, Luminous Glass Shell, Login & Profil

- **Status:** `todo`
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

## Spesifikasi Teknis & Token Kunci
- **Tipografi:** Muat Google Fonts `Plus Jakarta Sans` (400–800) & `JetBrains Mono` (500–700) di `frontend/index.html` (tanpa mengubah `package.json`). Pertahankan `tabular-nums` pada angka/nominal & `font-mono` pada kode dokumen (`QT-`, `CTR-`, `SPK-`, `INV-`).
- **Ikon:** Tetap gunakan `lucide-react` yang dipetakan 1:1 terhadap ikon di mockup v2.
- **Styling Engine:** Definisikan seluruh token & utility v2 secara bersih di `frontend/src/index.css` (Tailwind v4 `@theme inline` + `@layer components`, tanpa membuat CSS kustom yang bertabrakan dengan Tailwind v4):
  - Warna: `canvas-base` `#F4F7FB`, `brand-cyan` `#0369A1`, `brand-cobalt` `#1D4ED8`, `brand-glow` `#38BDF8`, `ink-primary` `#0F172A`, `ink-secondary` `#475569`, `ink-muted` `#4E5D73`, `sem-success` `#047857`, `sem-warning` `#D97706`, `sem-danger` `#E11D48`.
  - Kelas inti: `.ambient-canvas`, `.bento-glass`, `.mobile-glass`, `.floating-rail` (`68px → 248px` overlay hover-expand), `.bottom-dock`, `.brand-grad` (`135deg, #0369A1 → #1D4ED8`), radius `bento` (`24px` / `rounded-3xl`), `sub` (`16px` / `rounded-2xl`), `pill` (`9999px` / `rounded-full`), shadow `glass`, `rail`, `cta`.
- **Batasan Backend:** Murni `frontend/` — semua hook React Query, RBAC guard, validasi Zod, dan kontrak API tidak diubah.

## Checklist Pekerjaan
- [ ] **Update `docs/DESIGN_SYSTEM.md`:** Perbarui spesifikasi Design System resmi dari tema lama ke **v2 Luminous Bento Glass** sebagai *single source of truth* baru.
- [ ] **Tipografi & Token CSS:**
  - Tambah Google Fonts `Plus Jakarta Sans` & `JetBrains Mono` + update `<meta name="theme-color" content="#F4F7FB" />` di `frontend/index.html`.
  - Konfigurasi `@theme inline`, variabel `:root`, dan utility glass/rail/canvas/brand-grad di `frontend/src/index.css`.
- [ ] **Shadcn UI Primitives (`frontend/src/components/ui/`):** Sesuaikan default visual `card`, `button` (pill & `.brand-grad` primary), `badge` (pill semantik v2), `input`, `select`, `textarea`, `table`, `dialog`, `sheet` (glass backdrop), `tabs`, `progress`, `dropdown-menu`, `avatar` (inisial gradasi brand v2), dan `sonner` agar seragam dengan v2.
- [ ] **Reusable Form Kit (`frontend/src/components/forms/`):** Restyle `currency-input.tsx`, `date-preset-input.tsx`, `field-error.tsx`, `budget-absorption-bar.tsx`, `checklist-editor.tsx`, dan `wizard-step-header.tsx` ke gaya rounded/glass/pill v2 tanpa mengubah props atau kontrak validasinya.
- [ ] **Luminous Glass App Shell (`frontend/src/components/layout/`):**
  - Desktop (`>=1024px`, role `OWNER`/`SALES`/`FINANCE`): **Detached Floating Hover-Expand Glass Icon Rail** (`fixed left-4 top-4 bottom-4`, `68px → 248px` overlay, tidak menggeser bento grid, main content `lg:pl-[104px]`), dengan pill aktif `.brand-grad`, badge antrean dari `useNavBadges`, dan user/logout footer.
  - Tablet/Mobile (`<1024px`, role `OWNER`/`SALES`/`FINANCE`): Floating top glass bar + tombol menu membuka slide-out Glass Drawer (`Sheet`).
  - Mobile-First (`FIELD_STAFF`): Ambient canvas, compact frosted top header (role pill, tanggal, sapaan, avatar inisial), dan **Floating Bottom Dock** v2 (`bottom-dock rounded-full`).
- [ ] **Widget Header Client-Side (100% Fungsional tanpa Backend Baru):**
  - **Command Palette (`⌘K` / klik Search bar):** Modal glass pencarian cepat untuk lompat ke rute sesuai role dan filter cepat data/aksi aktif.
  - **Notification Bell Popover:** Glass popover menampilkan ringkasan antrean nyata dari `useNavBadges` (pending approval kontrak/SPK, klaim biaya menunggu, invoice jatuh tempo, dll.) lengkap dengan tautan langsung ke modulnya.
  - **User Pill & Avatar:** Inisial nama dengan gradasi brand v2 menuju `/profile` & menu logout.
- [ ] **Halaman Auth, Profil & 404:**
  - Rombak `frontend/src/pages/login-page.tsx` persis `v2_login_luminous_bento_glass` (split editorial showcase + 3 floating glass mini-previews + frosted login card). **Wajib pertahankan guard `VITE_ENABLE_DEMO_LOGIN === 'true'`** pada tombol Demo Cepat agar kredensial uji tidak bocor di produksi.
  - Rombak `frontend/src/pages/profile/profile-page.tsx` persis `v2_shared_profil_sesi` (centered bento 2 kolom: kartu identitas + kartu keamanan sesi & hak akses).
  - Restyle `frontend/src/pages/not-found-page.tsx` dan `frontend/src/pages/module-placeholder.tsx` ke gaya bento glass v2.
- [ ] **Verifikasi Otomatis (`frontend/`):** Jalankan `npm run lint`, `npx tsc --noEmit`, dan `npm run build` hingga 0 error. *(Verifikasi visual browser dilakukan oleh user).*

## Catatan & Risiko
- **Prasyarat Mutlak:** Task `004`, `005`, dan `006` bergantung pada token CSS, shell, dan komponen UI dari task ini — selesaikan dan merge `003` dulu sebelum memulai `004`–`006`.
- Jangan ubah `frontend/package.json` atau `package-lock.json` (file terkunci).
- Perhatikan kontras teks WCAG AA di atas permukaan frosted glass (`rgba(255,255,255,0.74–0.92)`).

## Retro Singkat (Diisi Saat Selesai)
- **Pelajaran:** _(isi setelah selesai)_
- **Tindakan Deterministik:** _(isi setelah selesai)_
> *Setelah selesai, pindahkan file ini ke `docs/tasks/archive/`.*
