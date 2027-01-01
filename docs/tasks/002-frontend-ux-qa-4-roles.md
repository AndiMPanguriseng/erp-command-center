# 002 — Frontend Polish & UX Flow QA (4 Role)

- **Status:** `todo`
- **Prioritas:** `P0 (Blocker Deploy)`
- **Klasifikasi Risiko:** `Two-Way Door`
- **Mode Disarankan:** `/plan` (gunakan skill `karyaops-ui-ux-qa`)
- **Area Terkait:** `frontend/`

## Tujuan
Memastikan alur penggunaan aplikasi mudah dipahami, konsisten dengan `docs/DESIGN_SYSTEM.md` & `docs/GLOSSARY.md`, bebas bug tampilan desktop/mobile, dan lolos uji alur end-to-end lintas 4 role sebelum deploy pertama.

## Checklist Pekerjaan
- [ ] **Role `OWNER`:** Uji Dashboard 3 zona, Command Center Map (filter + `flyTo` + pin + drawer), Daftar/Detail Proyek, Approval Center (Kontrak & SPK), Audit Trail, dan Print Preview A4.
- [ ] **Role `SALES`:** Uji Sales Action Hub, Pipeline Kanban, Master Klien, Split-Panel RAB Builder (+ PPN 11%), 3-Step SPK Wizard (Standard & Retainer), revisi kontrak ditolak, dan upload TTD.
- [ ] **Role `FINANCE`:** Uji Finance Dashboard, Approval Biaya (+ *soft warning* serapan budget & preview struk), buat Invoice Termin (+ Print A4), catat Pembayaran, Piutang AR, dan Profit Proyek.
- [ ] **Role `FIELD_STAFF` (Mobile ~390px):** Uji Daily Dispatch, 1-tap Maps & PIC, checklist MEP interaktif, upload foto Before/After, dan form Klaim Biaya.
- [ ] Perbaiki seluruh temuan **Blocker UX** (double-submit, error message kurang jelas, loading/empty state kosong, layout terpotong di mobile).
- [ ] Verifikasi `npm run lint` dan `npm run build` di `frontend/`.

## Catatan & Risiko
- Fokus pada kemudahan penggunaan dan perbaikan bug nyata; hindari refactor besar komponen lama sebelum deploy pertama.

## Retro Singkat (Diisi Saat Selesai)
- **Pelajaran:** _(isi setelah selesai)_
- **Tindakan Deterministik:** _(isi setelah selesai)_
