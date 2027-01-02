# 004 — UI/UX v2: Suite Owner & Command Center Map (7 Layar)

- **Status:** `done`
- **Prioritas:** `P0 (Eksekusi Setelah Task 003)`
- **Klasifikasi Risiko:** `Two-Way Door`
- **Mode Disarankan:** `/plan` atau `/swarm` (maks. 3 worker dengan file eksklusif)
- **Area Terkait:** `frontend/`

## Tujuan
Merombak seluruh 7 layar role **OWNER** (termasuk **Command Center Map** dan **Detail Proyek + Checklist MEP**) agar identik secara visual dan struktur bento dengan acuan **KaryaOps v2 (*Luminous Bento Glass*)**, sambil mempertahankan 100% integrasi data real (React Query, Recharts, peta interaktif, dan tombol cetak A4). Selesai jika seluruh 7 layar terimplementasi bersih dan lolos `lint`, `tsc --noEmit`, serta `build`.

## Prasyarat
- Task [`003-ui-v2-foundation-shell-auth.md`](003-ui-v2-foundation-shell-auth.md) sudah selesai (`done`).

## Acuan Desain v2 & Pemetaan File (7 Layar)
Base folder: `docs/stitch_field_service_erp_suite_new/stitch_field_service_erp_suite/`

| # | Folder Acuan v2 | Target Halaman & Komponen (`frontend/src/`) |
| :--- | :--- | :--- |
| 1 | `v2_owner_dashboard_hover_expand_rail` | `pages/dashboard/owner-dashboard-page.tsx`, `components/dashboard/*` |
| 2 | `v2_owner_approval_center` | `pages/approvals/approval-center-page.tsx`, `components/approvals/*` |
| 3 | `v2_command_center_map_drawer` | `pages/map/command-center-page.tsx`, `components/map/*` |
| 4 | `v2_owner_daftar_proyek` | `pages/projects/projects-page.tsx` |
| 5 | `v2_owner_detail_proyek_checklist_mep` | `pages/projects/project-detail-page.tsx`, `components/projects/project-detail-content.tsx` |
| 6 | `v2_owner_ringkasan_keuangan` | `pages/finance/owner-finance-summary-page.tsx` |
| 7 | `v2_owner_audit_trail` | `pages/audit/audit-trail-page.tsx` |

## Checklist Pekerjaan
- [x] **Executive Dashboard (`v2_owner_dashboard_hover_expand_rail`):**
  - Zona 1: Decision Queue glass banner (`border-l-4 border-l-brand-cyan`, pill count kontrak & SPK menunggu, CTA pill `.brand-grad`).
  - Zona 2: 4 KPI Bento Cards sejajar (`font-mono tabular-nums`, pill delta/status).
  - Zona 3 (7/5 cols): Restyle chart Recharts real (`profit-comparison-chart.tsx`) menjadi rounded pill bars sky/emerald ala v2 + panel Burn-Rate Alerts & Breakdown Tipe Layanan.
  - Zona 4 (6/6 cols): Mini Command Center Map Bento Card + Aktivitas Audit Terbaru.
- [x] **Approval Center (`v2_owner_approval_center`):**
  - Restyle tab Kontrak (Gerbang 1), SPK (Gerbang 2), dan Riwayat Approval ke layout bento glass v2, detail panel split/drawer, tombol Approve/Reject pill, dan trigger Print Preview A4.
- [x] **Command Center Map (`v2_command_center_map_drawer`):**
  - Pertahankan peta interaktif real (`react-leaflet` / `maplibre-gl` di `components/map/`) dengan tampilan full-bleed canvas ringan, **Floating Glass Filter Bar**, custom pins (`GREEN`, `AMBER`, `RED` + animasi `radar-pulse`), dan **Floating Glass Detail Drawer** (`project-map-drawer.tsx`) menampilkan SPK, progres, rasio checklist, `BudgetAbsorptionBar`, foto terakhir, dan ringkasan finansial.
- [x] **Daftar Proyek (`v2_owner_daftar_proyek`) & Detail Proyek (`v2_owner_detail_proyek_checklist_mep`):**
  - Rombak tabel/filter proyek, status pill, bar serapan budget vs progres fisik, serta halaman detail proyek (header SPK, checklist teknis MEP, galeri foto Before/After, timeline progres, dan tab biaya/invoice).
- [x] **Ringkasan Keuangan Owner (`v2_owner_ringkasan_keuangan`) & Audit Trail (`v2_owner_audit_trail`):**
  - Rombak kartu metrik kas/piutang/profit Owner dan tabel Audit Trail dengan filter modul/aksi/pencarian bergaya bento glass v2.
- [x] **Verifikasi Otomatis (`frontend/`):** Jalankan `npm run lint`, `npx tsc --noEmit`, dan `npm run build` hingga 0 error. *(Verifikasi visual browser dilakukan oleh user).*

## Saran Pembagian Jika Memakai `/swarm`
- **Worker 1 (`owner-dashboard-finance-audit`):** `pages/dashboard/*`, `components/dashboard/*`, `pages/finance/owner-finance-summary-page.tsx`, `pages/audit/audit-trail-page.tsx`
- **Worker 2 (`owner-approvals-projects`):** `pages/approvals/*`, `components/approvals/*`, `pages/projects/*`, `components/projects/*`
- **Worker 3 (`owner-map`):** `pages/map/*`, `components/map/*`

## Catatan & Risiko
- Pastikan peta (`z-index`) tidak menabrak floating hover-expand glass rail (`z-40`) atau modal/drawer (`z-50`).
- Jangan mengubah query key atau logika mutasi approve/reject di `use-approval-center.ts` maupun `use-owner-dashboard.ts`.

## Retro Singkat (Diisi Saat Selesai)
- **Pelajaran:** Pembagian eksklusif per direktori (`owner-dash-map` dan `owner-approvals-proj`) + isolasi `isolate z-10` pada container peta membuat seluruh 7 layar Owner lolos `lint`, `tsc --noEmit`, dan `vite build` 0 error pada percobaan pertama tanpa konflik file.
- **Tindakan Deterministik:** Pastikan `frontend/node_modules` dicek lebih awal oleh Coordinator sebelum meluncurkan swarm paralel, dan pertahankan aturan isolasi `z-index` peta (`<= z-30`) di setiap perubahan peta ke depan.
> *Diarsipkan di `docs/tasks/archive/`.*
