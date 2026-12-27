# Product Requirements Document (PRD)
**Nama Proyek:** Operational & Financial Command Center (Mini-ERP & DSS)  
**Perusahaan Contoh (Showcase):** **PT KaryaOps Teknik Nusantara** *(MEP & HVAC Engineering Services — B2B)*  
**Target Industri:** Kontraktor Mekanikal, Elektrikal, Plumbing (MEP) & HVAC B2B (Proyek Instalasi Baru & Kontrak Preventive Maintenance / Retainer)  
**Tujuan Utama:** Aplikasi pembanding (*showcase*) dengan fondasi arsitektur *production-ready* untuk dipresentasikan kepada calon klien perusahaan.

---

## 1. Latar Belakang & Masalah yang Diselesaikan
Perusahaan kontraktor MEP & HVAC B2B menangani dua alur kerja sekaligus: proyek instalasi berdurasi menengah (Chiller, VRV/VRF, AHU, Panel LVMDP, Ducting) dan kontrak *Preventive Maintenance* berkala untuk gedung komersial, hotel, rumah sakit, dan gudang logistik. Tanpa sistem terpusat, sering terjadi **mismatch data** karena tim Sales, Teknisi Lapangan, dan Admin Finance mencatat data di tempat terpisah (WhatsApp, Excel, nota kertas):
- Rincian RAB & PPN 11% yang disepakati Sales tidak mengalir otomatis ke Kontrak dan Invoice termin.
- Klaim sparepart, freon, atau sewa alat di lapangan membengkak tanpa peringatan dini serapan anggaran terhadap estimasi biaya.
- Teknisi di lapangan tidak memiliki daftar unit & checklist inspeksi MEP/HVAC terstandar maupun bukti foto *Before/After*.
- Atasan kesulitan memantau proyek mana yang *overdue*, mengalami *burn-rate* biaya tinggi, atau belum ditagih (*unbilled revenue*) secara *real-time*.

**Solusi:** Menerapkan konsep **Single Source of Truth** berbasis satu ID Proyek/SPK untuk 2 tipe layanan (`INSTALLATION` & `PREVENTIVE_MAINTENANCE`), dilengkapi gerbang *approval* ketat, **Checklist Teknis MEP/HVAC**, **RAB/BOQ + PPN 11%**, dan **Peta Command Center**.

---

## 2. Peran Pengguna (RBAC — 4 Role)
1. **OWNER (Atasan / Manajemen):**
   - Memantau KPI Finansial, *Decision Queue* (total nilai rupiah tertahan di antrean approval), peringatan *Burn-Rate* biaya vs progres fisik, dan perbandingan *Instalasi* vs *Preventive Maintenance*.
   - Memantau sebaran proyek dan risiko melalui **Peta Command Center**.
   - Memegang kendali **Approval Kontrak** (sebelum dikirim ke klien) dan **Approval SPK** (menunjuk PIC Lapangan sebelum teknisi bekerja).
   - Melihat riwayat *Audit Trail*.
2. **SALES:**
   - Memantau **Sales Action Hub** (alert quotation mendekati kadaluarsa, kontrak disetujui menunggu TTD klien, klien retainer siap repeat order PM, dan win-rate).
   - Mengelola *Master Klien* (`NEW_LEAD`, `ONE_TIME`, `RETAINER`).
   - Menyusun *Quotation* lengkap dengan **RAB/BOQ terstruktur** (Jasa/Material, qty, satuan, harga satuan, toggle PPN 11%), *Generate Draft Kontrak*, mengunggah bukti Kontrak bertanda tangan (`SIGNED`), dan mengajukan SPK (termasuk daftar unit & checklist teknis MEP/HVAC).
   - Membuat *Quick Repeat Order Preventive Maintenance* langsung untuk klien tetap (`RETAINER`).
3. **FIELD_STAFF (Teknisi / Staf Lapangan):**
   - Menggunakan antarmuka **Mobile-First** (*Daily Dispatch Hub*).
   - Melihat daftar tugas SPK yang ditugaskan (`APPROVED` ke atas), mengakses rute **Google Maps** & kontak **PIC Gedung** dalam 1 ketukan.
   - Mencentang **Checklist Teknis MEP/HVAC** per SPK, mengupdate progres (0–100%) dengan slot **Foto Before** (opsional) dan **Foto After** (wajib saat `100%`).
   - Mengajukan klaim biaya operasional lapangan dengan kategori MEP/HVAC (`SPAREPART`, `CONSUMABLES`, `EQUIPMENT_RENTAL`, `TRANSPORT`, `SUBCONTRACTOR`, `OTHER`) beserta foto struk.
4. **FINANCE (Admin Keuangan):**
   - Memantau *Unbilled Revenue* (proyek progres tinggi yang belum ditagih penuh), *Top Overdue Receivables*, dan *Budget Watch Alert* (klaim lapangan mendekati/melewati estimasi).
   - Meninjau dan melakukan *Approve / Reject* klaim biaya dari teknisi dengan indikator serapan budget (`≥80%` amber, `>100%` merah).
   - Menerbitkan *Invoice* berbasis **Preset Termin** (*DP 30%*, *Termin Progres 50%*, *Pelunasan Sisa*, atau *Custom*) dan mencatat *Payment* (`UNPAID` → `PARTIAL` → `PAID`).

---

## 3. Alur Bisnis Inti (End-to-End Flow)

### A. Alur Proyek Instalasi Baru / Klien Baru (`INSTALLATION` — Standard Flow)
1. **Sales** membuat data Klien (`NEW_LEAD`) & *Quotation* berisi tipe layanan, rincian item **RAB/BOQ** (`JASA` / `MATERIAL`), serta toggle **PPN 11%** (`DRAFT` → `SENT` → `NEGOTIATION`).
2. Jika klien sepakat, **Sales** klik *Generate Draft Kontrak* → Quotation menjadi `WON` dan status Kontrak menjadi `PENDING_APPROVAL` sambil membawa rincian RAB.
3. **Owner** meninjau draf kontrak → klik **Approve** (`APPROVED`) atau **Reject** (`REJECTED` dengan alasan wajib). Jika ditolak, **Sales** dapat **Revisi & Ajukan Ulang** (`REJECTED` → `PENDING_APPROVAL`) pada kontrak yang sama.
4. **Sales** mencetak/unduh PDF Kontrak (kop *PT KaryaOps Teknik Nusantara* + tabel RAB) untuk dikirim ke klien. Setelah ditandatangani, Sales mengunggah bukti TTD → status Kontrak menjadi `SIGNED` dan tipe klien `NEW_LEAD` otomatis naik menjadi `ONE_TIME`.
5. **Sales** mengajukan SPK melalui wizard 3 langkah (data & kalkulasi margin, lokasi peta, serta daftar unit & checklist teknis MEP/HVAC) → Status SPK/Proyek menjadi `PENDING_APPROVAL`.
6. **Owner** meninjau SPK → menunjuk **PIC Lapangan** lalu klik **Approve SPK** (`APPROVED`), atau **Tolak SPK** (`CANCELLED` + alasan wajib di `AuditLog`). Jika ditolak sebelum eksekusi, **Sales** dapat **Revisi & Ajukan Ulang** (`CANCELLED` → `PENDING_APPROVAL`) pada SPK yang sama.
7. **Teknisi Lapangan** menerima tugas di *Daily Dispatch Hub*, mencentang checklist inspeksi MEP/HVAC, mengupdate progres (`SURVEY` → `IN_PROGRESS` → `COMPLETED` — **wajib unggah foto hasil/after saat progres mencapai 100%** + opsional foto *before*), dan menginput klaim biaya kategori MEP + foto struk (`PENDING`).
8. **Finance** memverifikasi struk biaya dengan *soft warning* serapan budget → klik **Approve** (`APPROVED`). Biaya yang disetujui otomatis memotong *Profit Riil* proyek.
9. **Finance** membuat *Invoice* dengan label termin & rincian pajak (total akumulasi invoice per proyek dijaga atomik tidak melebihi nilai kontrak) dan mencatat *Payment* (`UNPAID` → `PARTIAL` → `PAID`).
10. **Owner** melihat seluruh perubahan angka profit, *burn-rate*, arus kas, dan status pin proyek di **Peta Command Center** secara *real-time*.

### B. Alur Preventive Maintenance / Klien Tetap (`PREVENTIVE_MAINTENANCE` — Retainer Repeat Order)
- **Sales** dapat langsung mengajukan SPK Preventive Maintenance baru untuk klien `RETAINER` (tanpa mengulang Quotation & Kontrak) melalui wizard SPK Retainer yang dilengkapi referensi order terakhir, indikator selisih nilai, opsi pakai lokasi proyek terakhir, dan preset checklist Preventive Maintenance HVAC/MEP (`PENDING_APPROVAL` → disetujui Owner).
- **Owner** juga dapat membuat SPK Repeat Order klien `RETAINER` langsung dari halaman **Daftar Proyek** sambil langsung memilih **PIC Lapangan**, sehingga SPK langsung berstatus `APPROVED`.

---

## 4. Fitur Utama & Killer Feature

### 1. Interactive Command Center Map (Owner)
- Menampilkan peta bersih (*Leaflet + CartoDB Positron*) dengan titik koordinat setiap proyek MEP/HVAC aktif.
- **Filter Melayang:** Filter berdasarkan Area/Region, Status Proyek, dan Sales.
- **Kode Warna Pin:**
  - **Hijau:** On Track, budget aman, & pembayaran aman.
  - **Kuning:** Menunggu approval biaya / tagihan belum lunas.
  - **Merah:** Terlambat (*Overdue*) atau biaya lapangan melebihi estimasi (*Over Budget*).
- **Slide-over Detail Drawer:** Saat pin diklik, muncul panel kanan menampilkan: Kode SPK, Tipe Layanan & Ringkasan Unit, Klien, Sales, PIC Lapangan, Progres Fisik + Rasio Checklist + foto terakhir, *Budget Absorption Bar*, Estimasi vs Profit Riil, dan Status Pembayaran.

### 2. Generate & Print Dokumen A4 (`PT KaryaOps Teknik Nusantara`)
- Dokumen **Kontrak** (lengkap dengan tabel RAB/BOQ + PPN 11%), **SPK** (lengkap dengan daftar unit & checklist teknis MEP/HVAC), dan **Invoice** (lengkap dengan label termin & rincian pajak) dapat dicetak/diunduh sebagai PDF dari browser.

### 3. Perhitungan Profit Riil & Serapan Budget Otomatis
$$\text{Profit Riil} = \text{Contract Value} - \sum \text{Approved Expenses}$$
$$\text{Serapan Budget (\%)} = \frac{\sum \text{Approved Expenses}}{\text{Estimated Cost}} \times 100\%$$
*(Soft warning: Amber pada `≥ 80%`, Crimson/Merah pada `> 100%` — memberi peringatan kepada Finance & Owner tanpa memblokir klaim darurat lapangan).*

### 4. Audit Trail
- Mencatat otomatis aksi krusial (*Approve Kontrak, Approve SPK, Reject SPK, Approve/Reject Expense, Record Payment*) beserta siapa pelakunya dan waktunya.

---

## 5. Batasan Ruang Lingkup (Scope Fase 1 & Iterasi Produksi)
**Termasuk (In-Scope):**
- Autentikasi JWT (`15m` access token) + *Refresh Token rotation* (`httpOnly` cookie) & *token revocation* (`logout` / `logout-all`) + RBAC 4 Role.
- Upload foto Before/After progres, struk biaya, dan scan kontrak ke *Supabase Storage (private bucket)* lewat signed URL dari backend.
- Data dummy (*seed*) realistis bertema MEP & HVAC B2B di Makassar, Jakarta, dan Surabaya.

**Ditunda untuk Fase Berikutnya (Out-of-Scope):**
- Modul Manajemen Stok Gudang / Inventory Material & Asset Registry penuh per nomor seri mesin.
- *Forgot Password* dan verifikasi email.
- Notifikasi WhatsApp/Email otomatis (gateway).