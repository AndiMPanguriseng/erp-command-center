# Design System & UI/UX Guidelines (KaryaOps v2)
**Identitas Visual:** **Luminous Bento Glass** (*Ambient Light Canvas + Frosted Bento Glass Cards + Floating Hover-Expand Rail*)  
**Styling Engine:** Tailwind CSS v4 (`@theme inline` + `@layer components` di `frontend/src/index.css`) + Shadcn UI  
**Font:** `Plus Jakarta Sans` (400–800) untuk UI & heading, `JetBrains Mono` (500–700) dengan `tabular-nums` untuk nominal, angka operasional, dan kode dokumen (`QT-`, `CTR-`, `SPK-`, `INV-`)  
**Iconography:** `lucide-react` (stroke width `1.75` atau `2`)

---

## 1. Color Palette & Semantic Tokens

| Token / Peran | Tailwind Token / Class | Hex / Value | Penggunaan |
| :--- | :--- | :--- | :--- |
| **Ambient Canvas Base** | `bg-canvas-base` / `.ambient-canvas` | `#F4F7FB` + radial cyan/cobalt glow | Latar belakang utama seluruh aplikasi |
| **Brand Cyan** | `brand-cyan` | `#0369A1` | Aksen primer, tautan aktif, highlight fokus |
| **Brand Cobalt** | `brand-cobalt` | `#1D4ED8` | Ujung gradasi brand CTA & highlight instalasi |
| **Brand Glow** | `brand-glow` | `#38BDF8` | Focus ring & kilau lembut ambient |
| **Brand Gradient** | `.brand-grad` + `shadow-cta` | `135deg, #0369A1 → #1D4ED8` | CTA utama pill, nav aktif, brand mark, ring avatar |
| **Ink Primary** | `text-ink-primary` | `#0F172A` | Judul, angka KPI, nama klien, teks utama |
| **Ink Secondary** | `text-ink-secondary` | `#475569` | Subjudul, deskripsi, item navigasi non-aktif |
| **Ink Muted** | `text-ink-muted` | `#4E5D73` | Label kecil, metadata, timestamp, placeholder |
| **Success / Profit / On Track** | `sem-success` / `bg-emerald-100 text-emerald-800` | `#047857` | Profit riil, Approved, Paid, Budget `<80%`, Pin Hijau |
| **Warning / Pending** | `sem-warning` / `bg-amber-100 text-amber-900` | `#D97706` | Pending Approval, Partial Paid, Budget `80–100%`, Pin Kuning |
| **Danger / Delayed / Over Budget** | `sem-danger` / `bg-rose-100 text-rose-800` | `#E11D48` | Overdue, Budget `>100%`, Rejected, Pin Merah |

---

## 2. Glass Surfaces, Radius & Elevation (`src/index.css`)
- **`.ambient-canvas`:** `#F4F7FB` dengan 2 radial gradient halus (`rgba(14,165,233,0.12)` kiri atas & `rgba(37,99,235,0.09)` kanan bawah).
- **`.bento-glass`:** `rgba(255,255,255,0.74)`, `backdrop-filter: blur(20px)`, border `rgba(255,255,255,0.92)`, shadow `glass` + hairline ring `rgba(148,163,184,0.20)`.
- **`.glass-card` / `.glass-mini`:** Varian permukaan kartu elevated untuk Login/Auth (`0.76`, blur `22px`) dan mini-widget (`0.72`, blur `18px`).
- **`.mobile-glass`:** Opacity lebih tinggi (`0.90`, blur `18px`) agar kontras terbaca jelas di luar ruangan untuk `FIELD_STAFF`.
- **`.floating-rail`:** Rail desktop mengambang `68px → 248px` (overlay saat hover/focus-within, tidak menggeser bento grid).
- **`.bottom-dock`:** Floating bottom navigation pill (`0.94`, blur `22px`, `rounded-full`) khusus `FIELD_STAFF`.
- **Border Radius:** `rounded-bento` / `rounded-3xl` (`24px`) untuk kartu utama, `rounded-sub` / `rounded-2xl` (`16px`) untuk sub-kartu/baris, `rounded-full` untuk tombol CTA, badge, nav item, dan search pill.
- **Shadows:** `shadow-glass`, `shadow-rail`, `shadow-cta`.

---

## 3. Format Data & Tipografi
- **Mata Uang:** Selalu format ke Rupiah Indonesia (`Rp 150.000.000`) menggunakan `Intl.NumberFormat('id-ID')` dengan `font-mono tabular-nums`.
- **Kode Dokumen:** Gunakan `font-mono text-xs font-bold` untuk `QT-2026-XXX`, `CTR-2026-XXX`, `SPK-2026-XXX`, dan `INV-2026-XXX`.
- **Hierarki Judul:**
  - Page Title: `text-2xl font-extrabold tracking-tight text-ink-primary`
  - Section Title: `text-base font-bold text-ink-primary`
  - Eyebrow / Meta: `text-xs font-semibold text-ink-muted`
  - KPI Number: `font-mono text-xl lg:text-2xl font-bold tabular-nums`

---

## 4. Layout & App Shell per Role

### A. Desktop (`>=1024px`) — `OWNER`, `FINANCE`, `SALES`
- **Detached Floating Hover-Expand Glass Icon Rail:** `fixed left-4 top-4 bottom-4 z-40 rounded-3xl floating-rail` (`68px` kolaps → `248px` expand overlay). Menu aktif memakai pill `.brand-grad text-white shadow-cta`, badge antrean dari `useNavBadges`, serta footer profil & logout.
- **Main Content Area:** `lg:pl-[104px] pr-4 lg:pr-6 py-5 max-w-[1440px] mx-auto` — tidak pernah bergeser saat rail meluas.
- **Minimal Floating Top Header:** Judul halaman + pill role di kiri; **Command Palette (`⌘K`)**, **Notification Bell Popover** (ringkasan antrean nyata dari `useNavBadges`), dan **User Pill** (avatar inisial `.brand-grad` + menu) di kanan.

### B. Tablet & Mobile (`<1024px`) — `OWNER`, `FINANCE`, `SALES`
- **Floating Top Glass Bar:** Tombol hamburger membuka slide-out Glass Drawer (`Sheet`), judul halaman + role badge, tombol search `⌘K`, notifikasi, dan user menu.

### C. Mobile-First — `FIELD_STAFF`
- **Container:** `ambient-canvas` terpusat `max-w-md mx-auto min-h-screen pb-28`.
- **Compact Frosted Top Header:** Pill `TEKNISI LAPANGAN` + tanggal hari ini, sapaan `Halo, <Nama>`, dan avatar inisial `.brand-grad` menuju `/profile`.
- **Floating Bottom Pill Dock:** `fixed bottom-3.5 inset-x-3 z-40 max-w-[366px] mx-auto bottom-dock rounded-full p-1.5 grid grid-cols-3` (`Tugas Saya`, `Klaim Biaya`, `Riwayat`) dengan target sentuh `h-12`.

---

## 5. Reusable Form Kit (`src/components/forms/`) & Shadcn UI (`src/components/ui/`)
- **Form Kit:** `CurrencyInput`, `DatePresetInput`, `FieldError`, `BudgetAbsorptionBar`, `ChecklistEditor`, `WizardStepHeader` — seluruhnya menggunakan gaya rounded/glass/pill v2 dengan kontras WCAG AA.
- **Shadcn Primitives Tersedia:** `button`, `card`, `input`, `label`, `badge`, `table`, `dialog`, `sheet`, `tabs`, `select`, `textarea`, `separator`, `avatar`, `dropdown-menu`, `progress`, `sonner`.

---

## 6. Spesifikasi Khusus: Command Center Map (`react-leaflet`)
- **Tile Layer:** CartoDB Positron (`https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png`).
- **Floating Filter Bar:** `bento-glass rounded-2xl p-2`.
- **Map Pins (`L.divIcon`):** `GREEN` (`bg-emerald-500`), `AMBER` (`bg-amber-500`), `RED` (`bg-rose-600` + `animate-ping`).