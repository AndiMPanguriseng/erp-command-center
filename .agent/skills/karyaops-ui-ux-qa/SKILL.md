---
name: karyaops-ui-ux-qa
description: Review, refine, and visually verify UI/UX flows for KaryaOps (React 19 + Vite + Tailwind v4 + Shadcn UI). Use when fixing frontend usability, improving 4-role workflows (OWNER, SALES, FINANCE, FIELD_STAFF), auditing accessibility/contrast, or visually verifying rendered screens, mobile layouts, Command Center Map, and A4 print previews against docs/DESIGN_SYSTEM.md.
---

# KaryaOps UI/UX & Visual QA

Improve user flow clarity and verify rendered UI quality for **PT KaryaOps Teknik Nusantara** (*MEP & HVAC Command Center*).

## Use this skill when
- Memperbaiki halaman, form, alur kerja UX, atau tampilan responsif di `frontend/`.
- Menguji kemudahan penggunaan alur lintas 4 role (`OWNER`, `SALES`, `FINANCE`, `FIELD_STAFF`).
- Memverifikasi hasil tampilan aktual di browser/screenshot (desktop, mobile, peta, atau print preview A4).

## Do not use this skill when
- Tugas backend murni (NestJS/Prisma) atau update dokumentasi tanpa perubahan UI.

## Stack & Design Anchors (Wajib Diikuti)
- **Stack:** Vite SPA + React 19 + Tailwind CSS v4 + Shadcn UI (`@/components/ui/*`) + React Query (`@tanstack/react-query`) + `lucide-react` + `recharts` + `react-leaflet` + `react-to-print`. Abaikan pola Next.js/RSC/Zustand/Redux.
- **Sumber Kebenaran:** Selalu rujuk `docs/DESIGN_SYSTEM.md` (palet *Industrial Command Center*: sidebar `slate-950`, canvas `slate-100/70`, aksen `sky-700`, semantik `emerald`/`amber`/`rose`) dan `docs/GLOSSARY.md` (konsistensi istilah SPK, RAB, Klaim Biaya, Retainer, Termin).
- **Reusable Form Kit:** Utamakan komponen yang sudah ada di `frontend/src/components/forms/` (`CurrencyInput`, `DatePresetInput`, `FieldError`, `BudgetAbsorptionBar`, `ChecklistEditor`, `WizardStepHeader`) sebelum membuat kontrol baru.
- **Larangan:** Jangan membuat file CSS kustom yang bertabrakan dengan Tailwind v4, dan jangan memindai folder referensi Stitch kecuali diminta eksplisit.

## UX & Flow Review Checklist
1. **Kejelasan Alur 4 Role:**
   - `OWNER`: 3 zona dashboard (*Action/Alert → KPI & Insight → Operational*), *Decision Queue*, peta Command Center (`flyTo`, pin `GREEN`/`AMBER`/`RED`, drawer), dan Approval Gerbang 1 (Kontrak) & Gerbang 2 (SPK).
   - `SALES`: Pipeline jelas, split-panel RAB + toggle PPN 11%, 3-step SPK wizard (margin preview + lokasi + checklist MEP), serta alur revisi kontrak ditolak & upload TTD.
   - `FINANCE`: Antrean approval biaya dengan *soft warning* serapan budget (`≥80%` amber, `>100%` merah), tagih invoice per termin (`DP`/`Termin`/`Pelunasan`), dan pencatatan pembayaran.
   - `FIELD_STAFF` (*mobile-first*, `max-w-md`): Bottom nav (`h-12` touch target), aksi 1-tap (Maps/Hubungi PIC), checklist MEP interaktif, foto Before/After, dan klaim biaya cepat.
2. **State & Feedback Lengkap:** Pastikan setiap layar menangani **Loading** (skeleton/spinner), **Empty** (pesan + CTA jelas), **Error** (pesan ramah dalam bahasa Indonesia + tombol coba lagi), dan **Disabled/Submitting** (cegah double-submit pada mutasi uang/approval).
3. **Format Data & Keterbacaan:** Nominal Rupiah selalu pakai `Intl.NumberFormat('id-ID')` + `tabular-nums`; kode dokumen (`QT-`, `CTR-`, `SPK-`, `INV-`) memakai `font-mono text-xs font-semibold`; label dan pesan validasi *inline* mudah dipahami user non-teknis.
4. **Aksesibilitas Dasar:** Kontras teks memadai (terutama layar lapangan di luar ruangan), label input terhubung (`htmlFor`/`id`), navigasi keyboard pada dialog/drawer/form, dan tombol aksi utama jelas terlihat tanpa scroll berlebihan.

## Visual QA Protocol (Saat Verifikasi di Browser/Screenshot)
- **Asumsi Default:** Perubahan UI dianggap **belum selesai** sampai dibuktikan dari tampilan visual aktual (desktop ~1440px dan mobile ~390px untuk `FIELD_STAFF`).
- **Yang Wajib Dicek Secara Visual:**
  - Tidak ada teks terpotong, *horizontal overflow*, tabel bertumpuk, atau modal/drawer terpotong viewport.
  - Badge status, warna pin peta, grafik, dan `BudgetAbsorptionBar` sesuai semantik `docs/DESIGN_SYSTEM.md`.
  - Dokumen A4 (`ContractA4`, `SpkA4`, `InvoiceA4`) rapi saat print preview tanpa elemen terbelah aneh.
  - Tidak ada error di browser console atau request API gagal (4xx/5xx tak terduga).

## Output Format
Saat diminta review/audit UX atau verifikasi visual, laporkan dalam bahasa Indonesia yang ringkas:
1. **Ringkasan Status:** Lulus / Perlu Perbaikan (sebutkan role & halaman yang dicek).
2. **Temuan Prioritas:** Kelompokkan ke **Blocker UX** (menghambat alur), **Visual/Layout**, dan **Polish Ringan** — sertakan lokasi file/halaman dan saran perbaikan konkret.
3. **Bukti Verifikasi:** Viewport/role yang diuji dan hasil cek console/build.
