# 005 — UI/UX v2: Suite Sales & Finance (12 Layar + Detail Quotation)

- **Status:** `done`
- **Prioritas:** `P0 (Eksekusi Setelah Task 003 — Bisa Paralel/Setelah 004)`
- **Klasifikasi Risiko:** `Two-Way Door`
- **Mode Disarankan:** `/swarm` (2–4 worker dengan kepemilikan file eksklusif) atau `/plan`
- **Area Terkait:** `frontend/`

## Tujuan
Merombak seluruh layar **Sales Suite** (7 layar v2 + `QuotationDetailPage`) dan **Finance Suite** (5 layar v2) agar identik secara visual dengan acuan **KaryaOps v2 (*Luminous Bento Glass*)**, sambil menjaga 100% integrasi kalkulasi RAB + PPN 11%, upload signed URL TTD, 3-Step SPK Wizard, Approval Biaya dengan *soft warning* budget, Invoice Termin, dan Payment Sheet. Selesai jika seluruh layar terimplementasi bersih dan lolos `lint`, `tsc --noEmit`, serta `build`.

## Prasyarat
- Task [`003-ui-v2-foundation-shell-auth.md`](003-ui-v2-foundation-shell-auth.md) sudah selesai (`done`).

## Acuan Desain v2 & Pemetaan File

### A. Sales Suite (7 Layar v2 + `QuotationDetailPage`)
Base folder: `docs/stitch_field_service_erp_suite_new/stitch_field_service_erp_suite/`

| # | Folder Acuan v2 | Target Halaman & Komponen (`frontend/src/`) |
| :--- | :--- | :--- |
| 1 | `v2_sales_pipeline_action_hub` | `pages/sales/sales-pipeline-page.tsx`, `components/sales/sales-action-hub.tsx` |
| 2 | `v2_sales_master_klien_drawer` | `pages/sales/clients-page.tsx` |
| 3 | `v2_sales_daftar_quotation_rab` | `pages/sales/quotations-page.tsx`, `pages/sales/quotation-detail-page.tsx` |
| 4 | `v2_sales_rab_boq_builder` | `pages/sales/quotation-form-page.tsx`, `components/sales/rab-items-builder.tsx` |
| 5 | `v2_sales_kontrak_upload_ttd` | `pages/sales/contracts-page.tsx`, `components/sales/contract-sales-detail.tsx` |
| 6 | `v2_sales_spk_saya_3_step_wizard` | `pages/sales/spk-page.tsx`, `components/sales/location-picker-map.tsx` |
| 7 | `v2_sales_repeat_order_cepat` | `pages/sales/repeat-order-page.tsx`, `components/sales/retainer-spk-form.tsx` |

### B. Finance Suite (5 Layar v2)

| # | Folder Acuan v2 | Target Halaman & Komponen (`frontend/src/`) |
| :--- | :--- | :--- |
| 8 | `v2_finance_dashboard_keuangan` | `pages/finance/finance-dashboard-page.tsx`, `components/finance/cash-flow-chart.tsx`, `unbilled-revenue-card.tsx`, `budget-watch-card.tsx`, `top-overdue-card.tsx`, `aging-buckets.tsx` |
| 9 | `v2_finance_approval_biaya` | `pages/finance/finance-expenses-page.tsx`, `components/finance/expense-approval-card.tsx`, `expense-detail-panel.tsx` |
| 10 | `v2_finance_invoice_payment_sheet` | `pages/finance/invoices-page.tsx`, `components/finance/invoice-billing-dialog.tsx`, `payment-form-sheet.tsx` |
| 11 | `v2_finance_piutang_ar_aging` | `pages/finance/receivables-page.tsx` |
| 12 | `v2_finance_profit_proyek` | `pages/finance/profit-page.tsx` |

## Checklist Pekerjaan
- [x] **Sales Pipeline & Master Klien:** Rombak Action Hub bento strip (4 kartu aksi), Kanban 4 kolom glass (`Draft`, `Terkirim`, `Negosiasi`, `Won/Deal`), dan Direktori Master Klien + Glass Detail Drawer.
- [x] **Quotation List, Detail & RAB/BOQ Builder:** Rombak daftar quotation, adaptasi `QuotationDetailPage` ke gaya v2, dan rombak Split-Panel RAB/BOQ Builder (kategori item, subtotal + PPN 11% live sticky glass summary).
- [x] **Kontrak, Upload TTD, SPK 3-Step Wizard & Repeat Order:** Rombak daftar kontrak + panel revisi/upload TTD (tetap lewat signed URL backend `src/lib/upload.ts`), 3-Step SPK Wizard (+ `location-picker-map.tsx` glass frame), dan Repeat Order Cepat klien retainer.
- [x] **Finance Dashboard Keuangan:** Rombak 4 KPI glass cards, restyle Recharts `cash-flow-chart.tsx` (smooth gradient area/line hijau & merah v2), Unbilled Revenue cards, Aging AR 4 buckets, Budget Watch Alert, dan Top Piutang Jatuh Tempo.
- [x] **Finance Approval Biaya, Invoice & Payment Sheet:** Rombak daftar klaim biaya + detail panel + preview struk + *soft warning* serapan budget (`80–100%` amber, `>100%` rose), tabel Invoice Termin, dialog buat tagihan (`invoice-billing-dialog.tsx`), dan `payment-form-sheet.tsx`.
- [x] **Finance Piutang AR Aging & Profit Proyek:** Rombak halaman monitoring piutang aging dan analisis estimasi vs realisasi profit per proyek ke layout bento glass v2.
- [x] **Verifikasi Otomatis (`frontend/`):** Jalankan `npm run lint`, `npx tsc --noEmit`, dan `npm run build` hingga 0 error. *(Verifikasi visual browser dilakukan oleh user).*

## Saran Pembagian Jika Memakai `/swarm`
- **Worker 1 (`sales-crm-rab`):** `pages/sales/sales-pipeline-page.tsx`, `clients-page.tsx`, `quotations-page.tsx`, `quotation-detail-page.tsx`, `quotation-form-page.tsx`, `components/sales/sales-action-hub.tsx`, `rab-items-builder.tsx`
- **Worker 2 (`sales-contracts-spk`):** `pages/sales/contracts-page.tsx`, `spk-page.tsx`, `repeat-order-page.tsx`, `components/sales/contract-sales-detail.tsx`, `location-picker-map.tsx`, `retainer-spk-form.tsx`
- **Worker 3 (`finance-dash-expenses`):** `pages/finance/finance-dashboard-page.tsx`, `finance-expenses-page.tsx`, `components/finance/cash-flow-chart.tsx`, `unbilled-revenue-card.tsx`, `budget-watch-card.tsx`, `top-overdue-card.tsx`, `aging-buckets.tsx`, `expense-approval-card.tsx`, `expense-detail-panel.tsx`
- **Worker 4 (`finance-ar-invoice-profit`):** `pages/finance/invoices-page.tsx`, `receivables-page.tsx`, `profit-page.tsx`, `components/finance/invoice-billing-dialog.tsx`, `payment-form-sheet.tsx`

## Catatan & Risiko
- Jangan mengubah rumus PPN 11%, pembulatan nominal Rupiah, atau alur upload signed URL di `src/lib/upload.ts`.
- Pastikan seluruh tabel berdensitas tinggi tetap rapi di desktop (`1280px–1440px`) dan dapat di-scroll horizontal tanpa merusak border radius glass card.

## Retro Singkat (Diisi Saat Selesai)
- **Pelajaran:** Menetapkan kontrak preservasi prop untuk komponen bersama (`AgingBuckets`, `CashFlowChart`, `RetainerSpkForm`) memungkinkan `sales-suite`, `finance-suite`, dan `owner-dash-map` bekerja paralel tanpa regresi tipe lintas modul.
- **Tindakan Deterministik:** Selalu cantumkan kontrak kompatibilitas prop lintas-role di `brief` swarm dan tutup warning React hooks warisan (`useMemo`/effect) pada backlog Fase 6.
> *Diarsipkan di `docs/tasks/archive/`.*
