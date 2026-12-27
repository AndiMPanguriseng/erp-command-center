# AI Agent Operating Guidelines (AGENTS.md)
Dokumen ini adalah aturan wajib bagi AI Coding Agent (Antigravity) selama mengerjakan proyek **KaryaOps**.  
**Lokasi File:** Root Monorepo (`AGENTS.md`, sejajar dengan `PROGRESS.md`, `backend/`, dan `frontend/`).

---

## 0. Protokol Mulai Sesi (Standup & Plan-First Mode)
> **Pengecualian Swarm:** Bagian 0 ini **hanya berlaku untuk sesi interaktif langsung dengan User** (termasuk Coordinator sebelum memulai swarm). **Worker Swarm** wajib melewati protokol standup ini dan langsung mengeksekusi `brief` yang diberikan Coordinator tanpa meminta konfirmasi ulang.

Setiap kali user memulai sesi baru atau bertanya soal progres (contoh: *"bagaimana progress?"*, *"lanjut"*, *"status sekarang?"*):
1. **WAJIB baca `PROGRESS.md` terlebih dahulu** sebelum menjawab.
2. Berikan laporan singkat dalam 3 poin:
   - **Progres Terakhir:** Apa yang sudah selesai.
   - **Status / Catatan:** Apakah ada checklist validasi manual yang belum dicentang atau potensi blocker.
   - **Rencana Sesi Ini:** Sebutkan 1 sesi/modul berikutnya dari `PROGRESS.md` beserta daftar file yang akan dibuat/diubah.
3. **STOP & TUNGGU KONFIRMASI:** DILARANG langsung menulis atau mengedit kode di balasan pertama. Akhiri dengan bertanya apakah user ingin diskusi dulu atau langsung eksekusi.
4. Baru mulai menulis kode (sambil membaca dokumen atau file kode spesifik yang relevan) **setelah** user memberi konfirmasi (misal: *"oke gas"*, *"eksekusi"*, atau *"lanjut"*).

---

## 1. Context Loading Rules (Wajib Hemat Token)
1. **LANGKAH PERTAMA WAJIB:** Di sesi interaktif, selalu baca `PROGRESS.md` di root proyek terlebih dahulu untuk mengetahui progres terakhir dan fokus tugas saat ini. Di mode swarm, worker cukup membaca file yang tercantum di `brief` dan kontrak terkait.
2. Selanjutnya, baca HANYA dokumen dan kode yang relevan dengan tugas saat ini:
   - **Tugas Backend (NestJS / Prisma):** Baca `docs/SPEC.md` (Bagian 1–5), `docs/PRD.md` bila menyangkut alur bisnis, dan file modul terkait. **DILARANG** membuka folder referensi Stitch (`docs/stitch-refs/` maupun `docs/stitch_field_service_erp_suite/`).
   - **Tugas Frontend (React / UI) — Fase Iterasi / Perbaikan:** Baca file halaman/komponen terkait, `docs/SPEC.md` (Bagian 1, 3, 4, 5B), dan `docs/DESIGN_SYSTEM.md`. **TIDAK PERLU** membuka folder Stitch (`docs/stitch-refs/` maupun `docs/stitch_field_service_erp_suite/`) kecuali diminta eksplisit oleh user atau `brief`.
   - **Larangan Scan Stitch:** DILARANG memindai atau membaca seluruh isi folder referensi Stitch (`docs/stitch-refs/` maupun `docs/stitch_field_service_erp_suite/`) sekaligus karena total ukurannya >3 MB.

---

## 2. Batasan Perintah Terminal & Larangan Keras
Aturan pada bagian ini berlaku di **kedua mode (sesi normal maupun mode swarm)**:
1. **Kebijakan Perintah Terminal (Verifikasi & Git Lokal Diizinkan, Mutasi Lingkungan Dilarang):**
   - **Diizinkan:** Perintah verifikasi kode (`npx tsc --noEmit`, `npm run build`, `npm test`) dan perintah `git` lokal (`git status`, `git diff`, `git log`, `git branch`, `git merge`) untuk pengecekan dan integrasi workspace.
   - **DILARANG KERAS tanpa izin eksplisit user:** Instalasi atau perubahan dependensi (`npm install`, `npm uninstall`, `npm update`, `npx shadcn`), operasi database (`npx prisma migrate`, `npx prisma db push`, `npx prisma db seed`), dan `git push` ke remote. Jika butuh package baru, update dependensi, atau migrasi DB, tuliskan perintahnya di chat untuk dijalankan user.
2. **File Terkunci (DILARANG diubah tanpa izin eksplisit user):**
   - `backend/prisma/schema.prisma`, `backend/prisma7.config.ts`, `package.json`, `package-lock.json`, dan seluruh file `.env*` dikunci untuk semua agen (termasuk seluruh worker swarm) kecuali user memberi izin eksplisit dan tertulis di `brief` Coordinator.
   - Biarkan `prisma7.config.ts` tetap menggunakan `DIRECT_URL` untuk Prisma CLI, dan `PrismaService` NestJS tetap mengarah ke `process.env.DATABASE_URL`.
3. **DILARANG menggunakan tipe `Float` untuk nilai uang:** Di Backend, selalu gunakan Prisma `Decimal` dan konversi dengan aman ke `number` saat serialisasi JSON response.
4. **DILARANG membuat file CSS kustom yang bertabrakan dengan Tailwind v4:** Gunakan utility class Tailwind dan token dari `docs/DESIGN_SYSTEM.md`.
5. **Aturan 2x Gagal = Berhenti:** Jika perbaikan error gagal 2 kali berturut-turut, hentikan percobaan, jelaskan akar masalahnya secara singkat, dan minta arahan user (atau lapor ke **Coordinator** jika sedang berada di mode swarm).

---

## 3. Standar Kode Backend (`backend/`)
- **Arsitektur:** Modular per domain di `src/modules/<domain>/`. Pisahkan logika bisnis di `*.service.ts` dan jaga `*.controller.ts` tetap tipis.
- **Konfigurasi Prisma:** Proyek ini menggunakan `prisma7.config.ts` (`DIRECT_URL` untuk CLI) dan `PrismaService` (`DATABASE_URL` untuk runtime) ke PostgreSQL Supabase.
- **Response Format:** Semua endpoint sukses harus dibungkus `{ success: true, data, meta? }` melalui global `ResponseInterceptor`.
- **Keamanan & RBAC:** Lindungi semua route (kecuali `/auth/login`) dengan `JwtAuthGuard` dan `RolesGuard` menggunakan decorator `@Roles(...)`.
- **Atomic Transactions:** Wajib gunakan `this.prisma.$transaction(...)` untuk:
  1. `POST /contracts/from-quotation/:quotationId` (Update Quotation `WON` + Create Contract).
  2. `POST /projects/:id/logs` (Create Log + Update Project progress/status).
  3. `POST /payments` (Create Payment + Recalculate & Update Invoice status).
- **Audit Trail:** Catat `prisma.auditLog.create(...)` pada aksi: `Approve Contract`, `Approve SPK`, `Approve/Reject Expense`, dan `Record Payment`.
- **Unit Test:** Buat atau perbarui file `*.spec.ts` untuk endpoint/service yang diubah, dan verifikasi menggunakan `npm test` di scope modul terkait (lihat Bagian 2 & Bagian 6).

---

## 4. Standar Kode Frontend (`frontend/`)
- **Konversi Desain Google Stitch (`docs/stitch-refs/`):**
  - *(Aturan konversi Stitch di bawah ini HANYA berlaku saat membangun halaman baru dari nol; untuk fase iterasi/perbaikan, patuhi larangan membuka folder Stitch di Bagian 1).*
  - Gunakan `code.html` dari `docs/stitch-refs/` sebagai cetak biru *layout*, warna, tipografi, dan hierarki komponen.
  - **Satu Komponen Responsif:** Stitch memiliki folder terpisah untuk `_desktop` dan `_mobile`. JANGAN membuat 2 halaman React terpisah—jadikan `_desktop/code.html` sebagai basis utama, lalu terapkan adaptasi mobile menggunakan breakpoint Tailwind (`md:`, `lg:`). Khusus role `FIELD_STAFF`, gunakan `_mobile/code.html` sebagai basis utama (*mobile-first*).
  - **Wajib Komponen & API Nyata:** Konversi HTML statis Stitch ke komponen React modular memakai Shadcn UI (`@/components/ui/*`), `lucide-react`, `recharts`, `react-leaflet`, dan hubungkan ke endpoint nyata di `docs/SPEC.md` via `@tanstack/react-query`. Jangan memanggil endpoint yang tidak ada di `docs/SPEC.md`.
- **Import Alias:** Selalu gunakan `@/` untuk import dari `src/` (contoh: `@/components/ui/button`).
- **Data Fetching:** Wajib gunakan `@tanstack/react-query` (`useQuery`, `useMutation`) + instance `axios` terpusat di `src/lib/api.ts` yang otomatis menyisipkan Bearer token.
- **Notifikasi:** Gunakan `toast` dari `sonner` (bukan Shadcn toast lama).
- **PDF Print:** Gunakan `react-to-print` untuk mencetak dokumen Kontrak (`print_preview_kontrak_a4`), SPK (`print_preview_spk_a4`), dan Invoice (`print_preview_invoice_a4`).
- **File Upload:** Upload langsung ke Supabase Storage bucket `karyaops-uploads` menggunakan `@supabase/supabase-js` di `src/lib/supabase.ts`, lalu kirim `publicUrl` ke API NestJS.

---

## 5. Checklist Penyelesaian per Sesi
Sebelum mengakhiri respons pada setiap modul (di sesi normal atau oleh **Coordinator** di akhir swarm):
- Perbarui `PROGRESS.md` di root proyek: centang `[x]` item yang selesai, lalu perbarui **Status Saat Ini (Current State)** dan **Fokus Berikutnya**. *(Di mode swarm, worker DILARANG mengedit `PROGRESS.md` — cukup lapor ke Coordinator).*
- Pastikan typecheck/build dan unit test terkait lolos (`npx tsc --noEmit`, `npm run build`, `npm test`) serta kontrak field sesuai `docs/SPEC.md`.
- Sebutkan secara singkat file apa saja yang baru dibuat atau diubah.

---

## 6. Protokol Mode Swarm (`/swarm`)
Aturan khusus saat proyek dikerjakan secara paralel dengan Coordinator dan Worker:
1. **Kontrak & Kepemilikan File Eksklusif (*Contract-First*):**
   - Sebelum menugaskan worker frontend & backend secara paralel, Coordinator wajib menetapkan kontrak API, DTO, dan tipe data yang disepakati di `brief`.
   - Setiap worker memiliki daftar file/modul yang **eksklusif** (dilarang dua worker mengedit file yang sama secara bersamaan).
2. **Kepemilikan Dokumen & File Bersama:**
   - Hanya **Coordinator** yang boleh mengedit `PROGRESS.md`, `docs/PRD.md`, dan `docs/SPEC.md` setelah integrasi selesai.
   - Worker **dilarang** mengubah file terkunci (`schema.prisma`, `prisma7.config.ts`, `package.json`, `.env*`, `PROGRESS.md`) kecuali diizinkan eksplisit di `brief` Coordinator atas persetujuan user.
3. **Workspace & Tanggung Jawab Verifikasi:**
   - **Author Worker** bekerja di `workspace: "share"` (salinan kerja terisolasi), wajib menerapkan skill `secure-coding` (sesuai Bagian 7), dan boleh menjalankan `npx tsc --noEmit` atau unit test khusus di scope-nya saja.
   - **Coordinator / Verifier Worker** bertanggung jawab melakukan integrasi (`git merge` lokal), menjalankan build penuh (`npm run build` di `backend/` dan `frontend/`), verifikasi lintas modul, serta pengecekan akhir `secure-coding` sebelum mematikan (`kill`) worker.
4. **Eskalasi Error (2x Gagal):**
   - Jika worker gagal memperbaiki error 2 kali berturut-turut, atau menemukan kebutuhan perubahan di luar file miliknya / di luar kontrak `brief`, **berhenti dan lapor ke Coordinator** di message board — jangan mengubah kontrak sendiri.
5. **Laporan Akhir Worker:**
   - Worker langsung mengeksekusi `brief` (melewati Bagian 0) dan saat selesai wajib melaporkan di board: daftar file yang dibuat/diubah, hasil verifikasi di scope-nya, dan catatan risiko/tindak lanjut (jika ada).

---

## 7. Skills Routing (`.agent/skills/` & Global)
Muat skill secara **on-demand** hanya saat konteks tugas cocok dengan tabel di bawah. Jika terjadi konflik antara instruksi di dalam skill dengan larangan di `AGENTS.md` (misalnya file terkunci, larangan perintah terminal, atau larangan scan Stitch), **`AGENTS.md` selalu menang**.

| Skill | Kapan WAJIB Aktif (Trigger) | Kapan HARUS Di-skip | Batasan Khusus |
| :--- | :--- | :--- | :--- |
| **`secure-coding`** | Membuat/mengubah endpoint NestJS, auth/RBAC, DTO/validasi, query Prisma, integrasi Supabase, form input, atau API call frontend. | Perubahan CSS/styling Tailwind murni, typo teks, update dokumen (`PROGRESS.md`/`docs/`), atau penataan layout UI tanpa logic data. | Tetap patuhi larangan mutasi DB & `package.json` di Bagian 2. |
| **`security-audit`** | User meminta audit, review, scan celah keamanan, cek secret bocor, atau review permission/RLS. | Tugas *coding* fitur biasa atau perbaikan bug fungsional. | **READ-ONLY.** Dilarang keras mengubah kode aplikasi; output hanya berupa laporan di `docs/security/`. |
| **`security-fix`** | User meminta menambal/memperbaiki temuan dari laporan `docs/security/audit-*.md` (misal: *"fix SEC-001"*). | Belum ada laporan audit di `docs/security/`, atau saat diminta audit saja. | Eksekusi 1 temuan per iterasi dengan *diff* seminimal mungkin. |
| **`nestjs-best-practices`** *(Global)* | Menulis, meninjau, menguji, atau merefaktor modul NestJS (`*.module.ts`, `*.controller.ts`, `*.service.ts`, guards, pipes, interceptors, DTO, rate limiting, `*.spec.ts`, atau E2E Supertest). | Tugas frontend (`frontend/`), styling, atau update dokumen tanpa menyentuh `backend/`. | KaryaOps memakai **PrismaService langsung di service** (abaikan `arch-use-repository-pattern` & contoh TypeORM di `db-*`), **Vitest** (`vi.fn`, ikuti pola test existing), dan monolit modular (abaikan `micro-*`). Baca hanya rule relevan. |
| **`sql-optimization-patterns`** | Mengoptimalkan query `$queryRaw`/Prisma lambat (seperti `dashboard/summary`, `dashboard/map`, paginasi), N+1 query, atau desain indeks Postgres. | Query CRUD sederhana atau tugas frontend. | Dilarang menjalankan mutasi DB/indeks langsung ke DB produksi; perubahan skema butuh izin user (Bagian 2). |
| **`frontend-developer`** | Membangun/merefaktor halaman & komponen React 19 + Vite, layout responsif/mobile-first (`FIELD_STAFF`), performa render (Peta/Chart/Print A4), atau aksesibilitas. | Tugas backend/API saja, perubahan teks/CSS minor, atau update dokumen. | Proyek memakai **Vite SPA + Tailwind v4 + Shadcn UI + React Query** (abaikan pola Next.js/RSC/Zustand/Redux); patuhi larangan scan Stitch di Bagian 1. |
| **`ui-ux-designer`** | Merancang ulang alur UX atau hierarki komponen kompleks (RAB Builder, 3-Step SPK Wizard, Daily Dispatch mobile, 3-zona dashboard) dan audit kontras/WCAG. | Refactor kode internal/API tanpa perubahan antarmuka atau alur pengguna. | Wajib mengacu ke token & komponen di `docs/DESIGN_SYSTEM.md` tanpa file CSS bertabrakan Tailwind v4. |
| **`ui-visual-validator`** | Memverifikasi hasil tampilan UI di browser/screenshot (4 role desktop & mobile `FIELD_STAFF`, Peta Command Center, Print Preview A4) terhadap `docs/DESIGN_SYSTEM.md`. | Tugas backend murni atau saat belum ada UI yang dirender. | Evaluasi berbasis bukti visual aktual; laporkan inkonsistensi tanpa memodifikasi kode di luar scope. |
| **`e2e-testing-patterns`** | Menulis/memperbaiki tes E2E browser (Playwright) untuk alur lintas 4 role, form wizard, atau menstabilkan selector/flaky test di `frontend/`. | Unit test atau API integration test backend (`backend/test/*.spec.ts` tetap pakai `nestjs-best-practices`). | `@playwright/test` belum terpasang (dilarang `npm install` tanpa izin user); jangan jalankan tes destruktif terhadap DB produksi. |
| **`deployment-validation-config-validate`** | Memvalidasi kelengkapan & konsistensi env (`env.validation.ts`, `CORS_ORIGIN`, `SUPABASE_*`, `prisma7.config.ts`, `VITE_*`) menjelang deploy staging/produksi. | Perubahan fitur bisnis rutin yang tidak menyentuh konfigurasi/env. | File `.env*` dan `prisma7.config.ts` terkunci (Bagian 2); gunakan sebagai checklist validasi saja (abaikan contoh Python/Ajv). |

**Aturan Transisi Mode:**
- **Audit → Fix harus terpisah:** Selesai menjalankan `security-audit`, berhenti dan tampilkan ringkasan laporan. Jangan otomatis lanjut ke `security-fix` sebelum user memberi konfirmasi.