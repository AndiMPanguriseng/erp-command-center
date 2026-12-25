# Product Requirements Document (PRD)
**Nama Proyek:** Operational & Financial Command Center (Mini-ERP & DSS)  
**Target Industri:** Perusahaan Jasa & Proyek Lapangan (B2B — Klien Baru & Retainer/Tetap)  
**Tujuan Utama:** Aplikasi pembanding (*showcase*) dengan fondasi arsitektur *production-ready* untuk dipresentasikan kepada calon klien perusahaan.

---

## 1. Latar Belakang & Masalah yang Diselesaikan
Selama ini, perusahaan jasa lapangan sering mengalami **mismatch data** karena tim Sales, Staf Lapangan, dan Admin Finance mencatat data di tempat terpisah (WhatsApp, Excel, nota kertas). Akibatnya:
- Harga yang dijanjikan Sales tidak sinkron dengan tagihan Finance.
- Biaya tak terduga di lapangan tidak tercatat rapi sehingga profit proyek meleset.
- Atasan kesulitan memantau proyek mana yang *overdue*, *over budget*, atau belum dibayar secara *real-time*.

**Solusi:** Menerapkan konsep **Single Source of Truth** berbasis satu ID Proyek/SPK yang mengalir otomatis lintas divisi, dilengkapi gerbang *approval* ketat dan **Peta Command Center** untuk pengambilan keputusan atasan.

---

## 2. Peran Pengguna (RBAC — 4 Role)
1. **OWNER (Atasan / Manajemen):**
   - Memantau KPI Finansial & Operasional secara *real-time*.
   - Memantau sebaran proyek melalui **Peta Command Center**.
   - Memegang kendali **Approval Kontrak** (sebelum dikirim ke klien) dan **Approval SPK** (sebelum tim lapangan bekerja).
   - Melihat riwayat *Audit Trail*.
2. **SALES:**
   - Mengelola *Master Klien* (`NEW_LEAD`, `ONE_TIME`, `RETAINER`).
   - Membuat *Quotation* (Penawaran), *Generate Draft Kontrak*, mengunggah bukti Kontrak yang sudah ditandatangani klien (`SIGNED`), dan mengajukan pembuatan SPK.
   - Membuat *Quick Repeat Order* langsung untuk klien tetap (`RETAINER`).
3. **FIELD_STAFF (Staf Lapangan / Teknisi):**
   - Menggunakan antarmuka **Mobile-First**.
   - Melihat daftar tugas SPK yang sudah berstatus `APPROVED`.
   - Mengupdate progres pengerjaan (0–100%) beserta foto bukti lapangan.
   - Mengajukan klaim biaya operasional lapangan (*Expenses*) beserta foto struk.
4. **FINANCE (Admin Keuangan):**
   - Meninjau dan melakukan *Approve / Reject* klaim biaya dari staf lapangan.
   - Menerbitkan *Invoice* (mendukung pembayaran penuh maupun termin/DP).
   - Mencatat pembayaran masuk (*Payments*) dan memantau piutang (*Account Receivable*).

---

## 3. Alur Bisnis Inti (End-to-End Flow)

### A. Alur Klien Baru (Standard Flow)
1. **Sales** membuat data Klien (`NEW_LEAD`) & *Quotation* (`DRAFT` → `SENT` → `NEGOTIATION`).
2. Jika klien sepakat, **Sales** klik *Generate Draft Kontrak* → Quotation menjadi `WON` dan status Kontrak menjadi `PENDING_APPROVAL`.
3. **Owner** meninjau draf kontrak → klik **Approve** (`APPROVED`) atau **Reject** (`REJECTED` dengan alasan wajib). Jika ditolak, **Sales** dapat **Revisi & Ajukan Ulang** (`REJECTED` → `PENDING_APPROVAL`) pada kontrak yang sama.
4. **Sales** mencetak/unduh PDF Kontrak untuk dikirim ke klien. Setelah ditandatangani, Sales mengunggah bukti TTD → status Kontrak menjadi `SIGNED` dan tipe klien `NEW_LEAD` otomatis naik menjadi `ONE_TIME`.
5. **Sales** mengajukan SPK (memasukkan lokasi, estimasi biaya, tanggal mulai, dan deadline) → Status SPK/Proyek menjadi `PENDING_APPROVAL`.
6. **Owner** meninjau SPK → menunjuk **PIC Lapangan** lalu klik **Approve SPK** (`APPROVED`), atau **Tolak SPK** (`CANCELLED` + alasan wajib di `AuditLog`). Jika ditolak sebelum eksekusi, **Sales** dapat **Revisi & Ajukan Ulang** (`CANCELLED` → `PENDING_APPROVAL`) pada SPK yang sama.
7. **Staf Lapangan** menerima tugas di tampilan mobile, mengupdate progres (`SURVEY` → `IN_PROGRESS` → `COMPLETED` — **wajib unggah foto bukti penyelesaian saat progres mencapai 100%**), dan menginput klaim biaya + foto struk (`PENDING`).
8. **Finance** memverifikasi struk biaya → klik **Approve** (`APPROVED`). Biaya yang disetujui otomatis memotong *Profit Riil* proyek.
9. **Finance** membuat *Invoice* (total akumulasi invoice per proyek dijaga tidak melebihi nilai kontrak) dan mencatat *Payment* (`UNPAID` → `PARTIAL` → `PAID`).
10. **Owner** melihat seluruh perubahan angka profit, arus kas, dan status pin proyek di **Peta Command Center** secara *real-time*.

### B. Alur Klien Tetap (Retainer / Repeat Order)
- **Sales** dapat langsung mengajukan SPK baru untuk klien `RETAINER` (tanpa mengulang Quotation & Kontrak) melalui form Repeat Order yang dilengkapi referensi order terakhir, indikator selisih nilai, serta pilihan pakai lokasi proyek terakhir atau pilih lokasi baru di peta (`PENDING_APPROVAL` → disetujui Owner).
- **Owner** juga dapat membuat SPK Repeat Order klien `RETAINER` langsung dari halaman **Daftar Proyek** sambil langsung memilih **PIC Lapangan**, sehingga SPK langsung berstatus `APPROVED` tanpa perlu menyetujui pengajuannya sendiri.

---

## 4. Fitur Utama & Killer Feature

### 1. Interactive Command Center Map (Owner)
- Menampilkan peta bersih (*Leaflet + CartoDB Positron*) dengan titik koordinat setiap proyek aktif.
- **Filter Melayang:** Filter berdasarkan Area/Region, Status Proyek, dan Sales.
- **Kode Warna Pin:**
  - **Hijau:** On Track & pembayaran aman.
  - **Kuning:** Menunggu approval biaya / tagihan belum lunas.
  - **Merah:** Terlambat (*Overdue*) atau biaya lapangan melebihi estimasi (*Over Budget*).
- **Slide-over Detail Drawer:** Saat pin diklik, muncul panel kanan menampilkan: Kode SPK, Klien, Nama Sales, PIC Lapangan, Progress Bar + foto terakhir, Estimasi vs Profit Riil, dan Status Pembayaran.

### 2. Generate & Print Dokumen (Kontrak & SPK)
- Dokumen Kontrak dan SPK dapat dicetak/diunduh sebagai PDF langsung dari browser (*Client-side Print*) setelah statusnya `APPROVED`.

### 3. Perhitungan Profit Riil Otomatis
$$\text{Profit Riil} = \text{Contract Value} - \sum \text{Approved Expenses}$$

### 4. Audit Trail
- Mencatat otomatis aksi krusial (*Approve Kontrak, Approve SPK, Approve/Reject Expense, Record Payment*) beserta siapa pelakunya dan waktunya.

---

## 5. Batasan Ruang Lingkup (Scope Fase 1 — 1 Minggu)
**Termasuk (In-Scope):**
- Autentikasi JWT (`15m` access token) + *Refresh Token rotation* (`httpOnly` cookie) & *token revocation* (`logout` / `logout-all`) + RBAC 4 Role.
- Upload foto bukti progres, struk biaya, dan scan kontrak ke *Supabase Storage (private bucket)* lewat signed URL dari backend.
- Data dummy (*seed*) realistis mencakup 4 role dan 6–8 proyek dengan koordinat peta asli.

**Ditunda untuk Fase Berikutnya (Out-of-Scope):**
- Modul Manajemen Stok Gudang / Inventory Material.
- *Forgot Password* dan verifikasi email.
- Pemisahan role khusus `LEGAL` dan `OPS_MANAGER` (saat ini ditangani oleh `OWNER`).
- Notifikasi WhatsApp/Email otomatis.