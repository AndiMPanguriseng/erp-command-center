# Glossary — Kamus Istilah Bisnis, Database & UI (KaryaOps)
Gunakan kamus ini agar penamaan label UI, kode, dan dokumentasi selalu konsisten lintas 4 role (`OWNER`, `SALES`, `FINANCE`, `FIELD_STAFF`).

| Istilah Bisnis | Entitas / Field di DB & API | Label Standar di UI | Penjelasan Singkat |
| :--- | :--- | :--- | :--- |
| **SPK (Surat Perintah Kerja)** | `Project` (`/projects`, `spkNumber`: `SPK-YYYY-XXX`) | **SPK / Proyek** | Unit kerja utama (*Single Source of Truth*) yang menghubungkan Sales, Lapangan, dan Finance. |
| **Penawaran / RAB / BOQ** | `Quotation` + `QuotationItem` (`QT-YYYY-XXX`, `subtotal`, `taxRate`, `taxAmount`) | **Quotation / RAB** | Rincian biaya pekerjaan (Material, Jasa, Sewa Alat, dll.) + PPN 11% sebelum jadi Kontrak. |
| **Kontrak (Gerbang 1)** | `Contract` (`CTR-YYYY-XXX`, status `PENDING_APPROVAL` → `APPROVED` → `SIGNED`) | **Kontrak** | Kesepakatan resmi dari Quotation `WON`; wajib disetujui Owner (Gerbang 1) sebelum TTD klien. |
| **Approval SPK (Gerbang 2)** | `PATCH /projects/:id/approve` (assign `fieldPicId`) | **Approval SPK** | Persetujuan Owner sebelum teknisi turun lapangan, sekaligus penunjukan PIC Lapangan. |
| **Proyek Instalasi Baru** | `ServiceType.INSTALLATION` | **Instalasi Baru** | Proyek pemasangan unit baru (Chiller, VRV/VRF, AHU, Panel LVMDP, Ducting) lewat alur lengkap. |
| **Kontrak Retainer / PM** | `ServiceType.PREVENTIVE_MAINTENANCE` (`ClientType.RETAINER`) | **Preventive Maintenance (Retainer)** | Pekerjaan perawatan berkala untuk klien tetap; bisa *Quick Repeat Order* tanpa Quotation ulang. |
| **Klaim Biaya / Reimburse** | `Expense` (`/expenses`, `receiptUrl`) | **Klaim Biaya** | Pengeluaran lapangan (sparepart, freon, transportasi, akomodasi) yang diajukan Field ke Finance. |
| **Serapan Anggaran** | `budgetAbsorptionPercent` (`totalApprovedExpenses / estimatedCost`) | **Serapan Budget** | Persentase biaya riil disetujui dibanding estimasi biaya (`<80%` hijau, `80–100%` kuning, `>100%` merah). |
| **Burn-Rate Alert** | `burnRateAlerts[]` di `/dashboard/summary` | **Peringatan Burn-Rate** | Sinyal dini saat serapan biaya jauh mendahului progres fisik proyek. |
| **Tagihan Termin / Invoice** | `Invoice` (`INV-YYYY-XXX`, `termLabel`, `subtotal`, `taxAmount`) | **Invoice / Tagihan** | Penagihan bertahap (DP, Termin Progres, Pelunasan) beserta rincian DPP & PPN 11%. |
| **Pendapatan Belum Ditagih** | `unbilledProjects[]`, `unbilledRevenueTotal` | **Unbilled Revenue** | Nilai proyek yang sudah berjalan/selesai namun total invoice-nya masih di bawah nilai kontrak. |
| **Piutang (AR)** | `pendingReceivables`, status `UNPAID` / `PARTIAL` / overdue | **Piutang (AR)** | Sisa tagihan invoice yang sudah terbit tetapi belum dibayar lunas oleh klien. |
| **Warna Pin Peta** | `pinColor` (`GREEN`, `AMBER`, `RED`) di `/dashboard/map` | **Status Proyek (Peta)** | `RED` = telat/over-budget, `AMBER` = ada biaya pending/tagihan belum lunas/serapan ≥80%, `GREEN` = aman. |
| **Tiket Upload Lampiran** | `POST /storage/upload-ticket` (`frontend/src/lib/upload.ts`) | **Unggah Dokumen / Foto** | Mekanisme upload aman memakai *signed upload URL* dari backend ke private bucket Supabase `karyaops-uploads`. |
