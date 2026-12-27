# Design System & UI/UX Guidelines (KaryaOps)
**Identitas Visual:** Industrial Command Center (*Dark Command Sidebar + High-Contrast Industrial Light Canvas*)  
**Styling Engine:** Tailwind CSS v4 (`@import "tailwindcss";` di `src/index.css`) + Shadcn UI (Slate base)  
**Font:** `Geist Variable` / `Inter`, sans-serif (`tabular-nums` untuk seluruh nominal & angka operasional)  
**Iconography:** `lucide-react` (stroke width `1.75` atau `2`)

---

## 1. Color Palette & Semantic Tokens

| Peran / Status | Tailwind Class | Hex | Penggunaan |
| :--- | :--- | :--- | :--- |
| **Dark Command Sidebar** | `bg-slate-950 border-slate-800 text-slate-200` | `#020617` | Sidebar desktop/drawer & header ringkas mobile teknisi |
| **Sidebar Active Item** | `bg-sky-500/15 text-sky-300 border-l-2 border-sky-400` | `#0EA5E9` | Menu aktif dengan garis indikator kiri tegas |
| **App Background (Canvas)** | `bg-slate-100/70` | `#F1F5F9` | Latar belakang utama area kerja |
| **Card Surface** | `bg-white border-slate-200/90` | `#FFFFFF` | Card, Modal, Drawer, Table container |
| **Primary Action** | `bg-sky-700 hover:bg-sky-800 text-white` | `#0369A1` | Tombol utama, fokus input (`ring-sky-500/30`), progress bar |
| **Success / Profit / On Track** | `text-emerald-700 bg-emerald-50 border-emerald-200` | `#059669` | Real Net Profit, Approved, Paid, Budget `<80%`, Pin Hijau |
| **Warning / Pending** | `text-amber-700 bg-amber-50 border-amber-200` | `#D97706` | Pending Approval, Partial Paid, Budget `80–100%`, Pin Kuning |
| **Danger / Delayed / Over Budget** | `text-rose-700 bg-rose-50 border-rose-200` | `#E11D48` | Overdue, Budget `>100%`, Rejected, Pin Merah |
| **Primary Text** | `text-slate-900` | `#0F172A` | Judul, angka KPI, nama klien |
| **Secondary Text** | `text-slate-500` | `#64748B` | Label, metadata, timestamp |

---

## 2. Format Data & Tipografi
- **Mata Uang:** Selalu format ke Rupiah Indonesia (`Rp 150.000.000`) menggunakan `Intl.NumberFormat('id-ID')`. Gunakan `tabular-nums` pada semua angka di tabel, RAB, dan KPI card agar sejajar rapi.
- **Kode Dokumen:** Gunakan `font-mono text-xs font-semibold` untuk `QT-2026-XXX`, `CTR-2026-XXX`, `SPK-2026-XXX`, dan `INV-2026-XXX`.
- **Hierarki Judul:**
  - Page Title: `text-2xl font-bold tracking-tight text-slate-900`
  - Section Title (Action / Insight / Operational): `text-xs font-semibold tracking-wider uppercase text-slate-500`
  - Card Title: `text-base font-semibold text-slate-900`
  - KPI Number: `text-2xl lg:text-3xl font-bold tabular-nums`

---

## 3. Layout & Responsiveness per Role

### A. Desktop Layout (`OWNER`, `FINANCE`, `SALES`)
- **Dark Command Sidebar Kiri:** Fixed `w-64`, `bg-slate-950 text-slate-200 border-r border-slate-800`. Brand mark `PT KaryaOps Teknik Nusantara` (`MEP & HVAC Command Center`) + menu dinamis sesuai `user.role` dengan badge antrean angka.
- **Top Bar:** Tinggi `h-16`, `bg-white/95 border-b border-slate-200`, menampilkan judul halaman, badge role industrial, dan menu user.
- **Hierarki 3 Zona Dashboard:**
  1. **Action / Alert Zone** (antrean keputusan, warning budget, tagihan jatuh tempo).
  2. **KPI & Insight Zone** (KPI cards 4 kolom, grafik perbandingan, breakdown layanan).
  3. **Operational Data Zone** (tabel berdensitas tinggi / Kanban pipeline).

### B. Mobile-First Layout (`FIELD_STAFF`)
- **Dark Command Header Kompak:** `bg-slate-950 text-white` pada header atas (`max-w-md mx-auto`) untuk konsistensi merek tanpa memakan ruang kerja.
- **Canvas Terang Kontras Tinggi:** `max-w-md mx-auto min-h-screen pb-24` agar tetap terbaca jelas di bawah cahaya luar ruangan / ruang mesin.
- **Bottom Navigation Bar:** Fixed di bawah (`Tugas Saya`, `Klaim Biaya`, `Riwayat`) dengan target sentuh minimal `h-12`.
- **Form Input:** Tombol aksi utama selalu `w-full h-11` atau `h-12` dengan input nominal terformat otomatis.

---

## 4. Spesifikasi Reusable Form Kit (`src/components/forms/`)
- **`CurrencyInput`:** Input Rupiah dengan pemisah ribuan otomatis (`Rp 150.000.000`), `inputMode="numeric"`, mengembalikan nilai `number | null`.
- **`DatePresetInput`:** Input tanggal dengan shortcut cepat (`Hari ini`, `+7 hr`, `+14 hr`, `+30 hr`, `+60 hr`).
- **`FieldError`:** Pesan validasi *inline* di bawah input (`text-xs font-medium text-rose-600`).
- **`BudgetAbsorptionBar`:** Dual bar membandingkan **Serapan Budget %** (Emerald `<80%`, Amber `80–100%`, Rose `>100%`) sejajar dengan **Progres Fisik %**.
- **`ChecklistEditor`:** Editor unit & checklist teknis MEP/HVAC dengan tombol muat preset otomatis per `ServiceType`.
- **`WizardStepHeader`:** Indikator 3 langkah untuk form SPK Standard & Retainer.

---

## 5. Spesifikasi Khusus: Command Center Map (`react-leaflet`)
- **Tile Layer:** CartoDB Positron (minimalis abu-abu terang, tanpa API key):
  `https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png`
- **Floating Filter Bar:** Posisi `absolute top-4 left-4 z-[1000]`, gunakan `bg-white/95 backdrop-blur-md shadow-lg border border-slate-200 rounded-xl p-2`.
- **Map Pins (Custom `L.divIcon`):**
  - `GREEN`: Lingkaran `bg-emerald-500 border-2 border-white shadow-md`.
  - `AMBER`: Lingkaran `bg-amber-500 border-2 border-white shadow-md`.
  - `RED`: Lingkaran `bg-rose-600 border-2 border-white shadow-md` + efek ring pulse (`animate-ping`).
- **Detail Drawer:** Gunakan Shadcn `Sheet` (atau panel kanan fixed `w-[420px]`) saat pin diklik, menampilkan: Header SPK + Tipe Layanan + Unit, Sales & Field PIC, Progress Bar + Rasio Checklist + foto terakhir, `BudgetAbsorptionBar`, Financial Box, dan tombol detail.

---

## 6. Komponen Shadcn UI Tersedia
Gunakan komponen yang sudah terpasang di `src/components/ui/`:
`button`, `card`, `input`, `label`, `badge`, `table`, `dialog`, `sheet`, `tabs`, `select`, `textarea`, `separator`, `avatar`, `dropdown-menu`, `progress`, `sonner`.