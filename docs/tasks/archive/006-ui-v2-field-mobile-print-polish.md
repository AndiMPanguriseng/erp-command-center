# 006 — UI/UX v2: Suite Field Staff Mobile, Print A4 & Final Polish (6 Layar)

- **Status:** `done`
- **Prioritas:** `P0 (Penutup Perombakan UI v2 — Sebelum Task 001 & 002)`
- **Klasifikasi Risiko:** `Two-Way Door`
- **Mode Disarankan:** `/plan` atau `/swarm` (2 worker: Field Mobile & Print A4 + Shared)
- **Area Terkait:** `frontend/`

## Tujuan
Menyelesaikan 6 layar v2 terakhir — **3 layar mobile-first `FIELD_STAFF`** dan **3 template cetak A4 (`Invoice`, `Kontrak Kerja`, `SPK + Checklist MEP`)** — ditambah pemolesan komponen bersama (`FullscreenPhotoViewer`, `DealWorkflowStepper`, `FullScreenLoader`) dan kebersihan `@media print`. Selesai jika seluruh 27 layar v2 telah terimplementasi penuh di `frontend/`, dan lolos `lint`, `tsc --noEmit`, serta `build`.

## Prasyarat
- Task [`003-ui-v2-foundation-shell-auth.md`](003-ui-v2-foundation-shell-auth.md) sudah selesai (`done`). *(Disarankan dikerjakan setelah atau paralel dengan `004` & `005`).*

## Acuan Desain v2 & Pemetaan File (6 Layar + Shared)
Base folder: `docs/stitch_field_service_erp_suite_new/stitch_field_service_erp_suite/`

| # | Folder Acuan v2 | Target Halaman & Komponen (`frontend/src/`) |
| :--- | :--- | :--- |
| 1 | `v2_field_staff_dispatch_mobile` | `pages/field/tasks-page.tsx`, `components/field/daily-dispatch-summary.tsx`, `components/field/photo-upload-field.tsx` |
| 2 | `v2_field_staff_klaim_biaya_mobile` | `pages/field/expenses-page.tsx` |
| 3 | `v2_field_staff_riwayat_profil_mobile` | `pages/field/history-page.tsx` |
| 4 | `v2_print_a4_invoice_termin_ppn` | `components/print/invoice-a4.tsx` |
| 5 | `v2_print_a4_kontrak_kerja_rab` | `components/print/contract-a4.tsx` |
| 6 | `v2_print_a4_spk_checklist_mep` | `components/print/spk-a4.tsx`, `components/print/print-document-dialog.tsx` |

## Checklist Pekerjaan
- [x] **Field Staff — Tugas Saya (`v2_field_staff_dispatch_mobile`):**
  - Rombak Daily Dispatch Summary 3 bento strips (`SPK Aktif`, `Deadline`, `Klaim Pending`).
  - Rombak kartu SPK aktif (`.mobile-glass rounded-3xl`), progress bar `.brand-grad`, 2 tombol cepat `48px` (`Buka Google Maps` & `Hubungi PIC`), CTA `48px` `Update Progres & Checklist`, dan bottom sheet/drawer update progres + checklist MEP interaktif + saran progres + upload Foto Before/After (`photo-upload-field.tsx` tetap via signed URL backend).
- [x] **Field Staff — Klaim Biaya (`v2_field_staff_klaim_biaya_mobile`) & Riwayat/Profil (`v2_field_staff_riwayat_profil_mobile`):**
  - Rombak form klaim biaya lapangan (pilih SPK, kategori, nominal `CurrencyInput`, upload foto struk, tombol submit pill `48px`) serta halaman Riwayat Progres, Riwayat Klaim, dan ringkasan profil teknisi di mobile (`~390px`).
- [x] **Print A4 Templates (`components/print/`):**
  - Rombak `invoice-a4.tsx` persis `v2_print_a4_invoice_termin_ppn` (kop perusahaan bersih, badge status, rincian DPP + PPN 11% + Terbilang, kotak info transfer, blok tanda tangan Finance).
  - Rombak `contract-a4.tsx` persis `v2_print_a4_kontrak_kerja_rab` (kop formal, data pihak & proyek, tabel RAB/BOQ, syarat termin, blok tanda tangan dua pihak).
  - Rombak `spk-a4.tsx` persis `v2_print_a4_spk_checklist_mep` (identitas SPK, tipe layanan, unit/lokasi/PIC, tabel checklist teknis MEP, blok tanda tangan).
  - Restyle `print-document-dialog.tsx` ke glass dialog v2 + pastikan `@media print` bersih (tanpa background gradient/blur/shadow bocor saat dicetak via `react-to-print`).
- [x] **Shared Components Polish & Cleanup:**
  - Restyle `components/common/deal-workflow-stepper.tsx`, `full-screen-loader.tsx`, dan `fullscreen-photo-viewer.tsx` ke gaya v2.
  - Bersihkan `frontend/src/App.css` atau sisa class dark-sidebar v1 (`bg-slate-950` dll.) yang sudah tidak terpakai agar tidak ada styling warisan yang bertabrakan.
- [x] **Verifikasi Akhir Menyeluruh (`frontend/`):** Jalankan `npm run lint`, `npx tsc --noEmit`, dan `npm run build` hingga 0 error. Serahkan ke user untuk verifikasi visual di browser, lalu lanjut ke Task `001` (Security Hardening) & `002` (UX QA).

## Saran Pembagian Jika Memakai `/swarm`
- **Worker 1 (`field-mobile-v2`):** `pages/field/*`, `components/field/*`
- **Worker 2 (`print-a4-and-shared-v2`):** `components/print/*`, `components/common/*`

## Catatan & Risiko
- Pastikan target sentuh seluruh tombol aksi utama di tampilan `FIELD_STAFF` minimal `h-12` (`48px`) dengan kontras tinggi (`.mobile-glass` `rgba(255,255,255,0.90)` agar tetap terbaca di ruang mesin/luar ruangan).
- Pastikan dokumen A4 tetap fit proporsional di ukuran kertas A4 (`210mm x 297mm`) saat dipanggil lewat `react-to-print`.

## Retro Singkat (Diisi Saat Selesai)
- **Pelajaran:** Menjadikan `index.css` (`@media print` append-only) dan `App.css` milik eksklusif 1 worker mencegah bentrok styling global saat 5 worker berjalan paralel; preservasi prop `components/print/*` dan `components/common/*` membuat integrasi 68 file lulus `tsc` dan `vite build` tanpa perbaikan ulang.
- **Tindakan Deterministik:** Verifikasi hasil cetak A4 (margin, page-break, tanpa blur/gradient bocor) dan target sentuh `h-12` mobile secara visual pada sesi Task `002` (UX QA 4 role).
> *Diarsipkan di `docs/tasks/archive/`.*
