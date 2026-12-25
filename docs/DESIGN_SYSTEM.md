# Design System & UI/UX Guidelines (KaryaOps)
**Styling Engine:** Tailwind CSS v4 (`@import "tailwindcss";` di `src/index.css`) + Shadcn UI (Slate base)  
**Font:** `Inter`, sans-serif  
**Iconography:** `lucide-react` (stroke width `1.75` atau `2`)

---

## 1. Color Palette & Semantic Tokens

| Peran / Status | Tailwind Class | Hex | Penggunaan |
| :--- | :--- | :--- | :--- |
| **App Background** | `bg-slate-50` | `#F8FAFC` | Latar belakang utama semua halaman |
| **Card Surface** | `bg-white border-slate-200` | `#FFFFFF` | Card, Modal, Drawer, Table container |
| **Primary Action** | `bg-indigo-600 hover:bg-indigo-700` | `#4F46E5` | Tombol utama, active nav state, progress bar |
| **Success / Profit / On Track** | `text-emerald-600 bg-emerald-50` | `#059669` | Real Net Profit, Approved, Paid, Pin Hijau |
| **Warning / Pending** | `text-amber-600 bg-amber-50` | `#D97706` | Pending Approval, Partial Paid, Pin Kuning |
| **Danger / Delayed / Reject** | `text-rose-600 bg-rose-50` | `#E11D48` | Overdue, Over Budget, Rejected, Pin Merah |
| **Primary Text** | `text-slate-900` | `#0F172A` | Judul, angka KPI, nama klien |
| **Secondary Text** | `text-slate-500` | `#64748B` | Label, metadata, timestamp |

---

## 2. Format Data & Tipografi
- **Mata Uang:** Selalu format ke Rupiah Indonesia (`Rp 150.000.000`) menggunakan `Intl.NumberFormat('id-ID')`. Gunakan `tabular-nums` pada semua angka di tabel dan KPI card agar sejajar rapi.
- **Kode Dokumen:** Gunakan `font-mono text-xs font-semibold` untuk `QT-2026-XXX`, `CTR-2026-XXX`, `SPK-2026-XXX`, dan `INV-2026-XXX`.
- **Hierarki Judul:**
  - Page Title: `text-2xl font-bold tracking-tight text-slate-900`
  - Card Title: `text-base font-semibold text-slate-900`
  - KPI Number: `text-3xl font-bold tabular-nums`

---

## 3. Layout & Responsiveness per Role

### A. Desktop Layout (`OWNER`, `FINANCE`, `SALES`)
- **Sidebar Kiri:** Fixed `w-64`, `bg-white border-r border-slate-200`. Menu dinamis sesuai `user.role`.
- **Top Bar:** Tinggi `h-16`, menampilkan judul halaman, badge role, dan tombol Logout.
- **Density:** Finance menggunakan tabel berdensitas tinggi (`py-2.5 text-sm`), Owner menggunakan grid KPI 4 kolom (`grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4`).

### B. Mobile-First Layout (`FIELD_STAFF`)
- **Tanpa Sidebar Kiri:** Fokus layar tunggal (`max-w-md mx-auto min-h-screen pb-20`).
- **Bottom Navigation Bar:** Fixed di bawah (`My Tasks`, `Claim Expense`, `History`) dengan target sentuh minimal `h-12`.
- **Form Input:** Tombol aksi utama selalu `w-full h-12` (sticky bottom di modal/halaman form) agar mudah ditekan satu ibu jari di lapangan.

---

## 4. Spesifikasi Khusus: Command Center Map (`react-leaflet`)
- **Tile Layer:** CartoDB Positron (minimalis abu-abu terang, tanpa API key):
  `https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png`
- **Floating Filter Bar:** Posisi `absolute top-4 left-4 z-[1000]`, gunakan `bg-white/90 backdrop-blur-md shadow-lg border border-slate-200 rounded-xl p-2`. Jangan sampai bertabrakan dengan Drawer kanan.
- **Map Pins (Custom `L.divIcon`):**
  - `GREEN`: Lingkaran `bg-emerald-500 border-2 border-white shadow-md`.
  - `AMBER`: Lingkaran `bg-amber-500 border-2 border-white shadow-md`.
  - `RED`: Lingkaran `bg-rose-600 border-2 border-white shadow-md` + efek ring pulse (`animate-ping`).
- **Detail Drawer:** Gunakan Shadcn `Sheet` (atau panel kanan fixed `w-[420px]`) saat pin diklik, menampilkan: Header SPK, Sales & Field PIC, Progress Bar + foto terakhir, Financial Box, dan tombol detail.

---

## 5. Komponen Shadcn UI Tersedia
Gunakan komponen yang sudah terpasang di `src/components/ui/`:
`button`, `card`, `input`, `label`, `badge`, `table`, `dialog`, `sheet`, `tabs`, `select`, `textarea`, `separator`, `avatar`, `dropdown-menu`, `progress`, `sonner` (untuk notifikasi toast).