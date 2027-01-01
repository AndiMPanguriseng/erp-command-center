# AI Agent Operating Guidelines (AGENTS.md)
Panduan inti AI Coding Agent (Antigravity) untuk repositori **KaryaOps** (`PT KaryaOps Teknik Nusantara` — Monorepo `backend/`, `frontend/`, `docs/`).
Manajemen proyek memakai 3 lapis: [`ROADMAP.md`](ROADMAP.md) (peta fase), [`docs/tasks/`](docs/tasks/) (kartu tugas rinci), dan [`PROGRESS.md`](PROGRESS.md) (catatan shift aktif ≤50 baris).

---

## 0. Peta Routing Mode & Klasifikasi Risiko
*(Pengecualian Swarm: Worker langsung mengeksekusi `brief` dari Coordinator tanpa menjalankan protokol pembuka di bawah).*

| Kondisi Tugas | Mode Wajib | Aturan Singkat |
| :--- | :--- | :--- |
| Ubah 1–2 file ringan non-logika (typo, spacing, label UI, dokumen) yang mudah di-*undo* | **Eksekusi Langsung** | Boleh langsung edit + verifikasi lint/typecheck tanpa tahap `plan`. |
| Ubah >2 file, menyentuh logika UI/API, refactor komponen, atau ubahan global | **Wajib `/plan`** | Baca `PROGRESS.md`, susun rencana singkat + daftar file, tunggu konfirmasi user. |
| Fitur baru masih samar **atau** menyentuh area **One-Way Door** (skema DB/migrasi, auth/RBAC, RLS, uang/invoice/pembayaran, deploy/env) | **Wajib `/grill-me` → `/plan`** | Tanya & kunci asumsi risiko terlebih dahulu sebelum menyusun rencana. |
| Tugas kompleks lintas lapisan yang saling bergantung (mis. API + UI + Security Test satu alur) | **`/teamwork`** | Estafet peran dengan konteks bersih; jaga potongan tugas cepat (~10–25 menit). |
| Rencana sudah 100% matang dan sub-tugas berdiri sendiri tanpa bentrok file | **`/swarm`** | Batasi 3–5 worker paralel dengan kepemilikan file eksklusif & kontrak di `brief`. |

- **Label Risiko Akhir Tugas/PR:** Selalu cantumkan **Two-Way Door** (risiko rendah, mudah di-*revert*) atau **One-Way Door** (risiko tinggi — wajib review manual ketat).

---

## 1. Context Loading Rules (On-Demand / Smart Zone)
1. **Mulai dari `PROGRESS.md`** (di sesi interaktif) untuk melihat fokus shift aktif dan blocker. Di mode swarm, worker cukup membaca file yang tercantum di `brief`.
2. **Muat dokumen lain hanya saat relevan:**
   - **Backend (NestJS/Prisma):** `docs/SPEC.md`, `docs/PRD.md` (bila terkait alur bisnis), dan modul target di `backend/src/modules/`.
   - **Frontend (React/UI):** File halaman/komponen target, `docs/DESIGN_SYSTEM.md`, `docs/GLOSSARY.md`, dan `docs/SPEC.md` (Bagian 3–5).
   - **Tugas Spesifik / Deploy:** Kartu terkait di `docs/tasks/` atau `docs/DEPLOY_CHECKLIST.md`.
3. **Larangan Scan Stitch:** DILARANG memindai folder referensi Stitch (`docs/stitch-refs/` atau `docs/stitch_field_service_erp_suite_new/`) kecuali diminta eksplisit oleh user.

---

## 2. Keamanan Terminal (Dua Pintu), File Terkunci & Circuit Breaker
Berlaku di **semua mode** (sesi normal, `/teamwork`, maupun `/swarm`):
1. **Whitelist Perintah Aman (Diizinkan Tanpa Izin Ulang):**
   - Verifikasi: `npx tsc --noEmit`, `npm run lint`, `npm test`, `npx vitest run <file>`, `npm run build`, `npm audit --omit=dev`.
   - Git lokal: `git status`, `git diff`, `git log`, `git branch`, `git merge` (lokal).
2. **Mutasi Lingkungan & Remote (DILARANG KERAS Tanpa Izin Eksplisit User):**
   - Dependensi: `npm install`, `npm uninstall`, `npm update`, `npx shadcn`.
   - Database: `npx prisma migrate*`, `npx prisma db push`, `npx prisma db seed`, atau perintah ke DB live.
   - Remote/Destruktif: `git push`, `git push --force`, `rm -rf` pada folder proyek. Jika butuh perintah di atas, tuliskan perintahnya di chat untuk dijalankan user.
3. **File Terkunci (DILARANG Diubah Tanpa Izin Eksplisit User):**
   - `backend/prisma/schema.prisma`, `backend/prisma7.config.ts`, `package.json`, `package-lock.json`, dan seluruh `.env*`.
   - Pertahankan `prisma7.config.ts` memakai `DIRECT_URL` (CLI) dan `PrismaService` memakai `DATABASE_URL` (runtime).
4. **Circuit Breaker (2× Gagal = Berhenti):** Jika perbaikan error gagal **2 kali berturut-turut**, hentikan percobaan, jelaskan akar masalah secara singkat, dan minta arahan user (atau lapor ke Coordinator di mode swarm).

---

## 3. Standar Inti Proyek (Yang Tidak Otomatis Dicek Linter)
*(Aturan sintaks, unused vars, `dangerouslySetInnerHTML`, `eval`, larangan `Float` untuk uang, dan larangan `*Unsafe` SQL dijaga otomatis oleh ESLint, Oxlint, TypeScript, dan `backend/src/guardrails.spec.ts`).*

- **Backend (`backend/`):** Modular per domain (`src/modules/<domain>/`), controller tipis, logika di `*.service.ts`. Semua route dilindungi global `APP_GUARD` (`JwtAuthGuard` + `RolesGuard` + `@Roles`), dibungkus `ResponseInterceptor`, dan wajib cek IDOR pada query berbasis `id`. Wajib `this.prisma.$transaction(...)` untuk `from-quotation`, `projects/:id/logs`, dan `payments`, serta catat `AuditLog` pada aksi approval/pembayaran. Tambah/update `*.spec.ts` untuk endpoint/service yang diubah.
- **Frontend (`frontend/`):** React 19 + Vite + Tailwind v4 + Shadcn UI (`@/`). Data fetching wajib via `@tanstack/react-query` + `src/lib/api.ts`; notifikasi pakai `sonner`; cetak A4 pakai `react-to-print`; utamakan komponen di `src/components/forms/`. **Upload file wajib lewat signed URL backend** (`POST /storage/upload-ticket` via `src/lib/upload.ts`, tanpa Supabase SDK di browser). Dilarang membuat file CSS kustom yang bertabrakan dengan Tailwind v4.

---

## 4. Checklist Selesai, Review & Retro Singkat
Sebelum mengakhiri tugas (atau oleh **Coordinator** di akhir swarm):
1. Jalankan verifikasi di scope terkait (`npm run lint`, `npx tsc --noEmit`, `npm test` / `npx vitest run <file>`, `npm run build`).
2. Perbarui `PROGRESS.md` (jaga **≤50 baris**) dan status kartu di `docs/tasks/` bila relevan. *(Di mode swarm, hanya Coordinator yang mengedit `PROGRESS.md`/`ROADMAP.md`/`docs/`).*
3. Laporkan ringkas: daftar file diubah, hasil verifikasi, dan label risiko (**Two-Way Door** / **One-Way Door**).
4. **Retro Singkat (Pasca-Fitur / Pasca-Bug):** Jika ditemukan bug berulang atau celah keamanan, tutup dengan 1 usulan pencegahan deterministik (tambah rule linter, tambah test, atau catat keputusan di `docs/adr/` bila perlu).

---

## 5. Protokol Mode Swarm (`/swarm`)
1. **Contract-First & File Eksklusif:** Coordinator menetapkan kontrak API/DTO/tipe dan daftar file eksklusif di `brief` (maksimal 3–5 worker paralel; dilarang dua worker mengedit file yang sama).
2. **Isolasi & Integrasi:** Author worker bekerja di `workspace: "share"` dan memverifikasi scope-nya saja; Coordinator melakukan merge lokal, full build/lint/test lintas modul, dan cek akhir sebelum `kill` worker.
3. **Eskalasi:** Jika butuh ubah file di luar scope/kontrak atau gagal 2× berturut-turut, berhenti dan lapor ke Coordinator.

---

## 6. Skills Routing (`.agent/skills/` & Global)
Muat skill **on-demand** sesuai konteks. Jika instruksi skill bertabrakan dengan `AGENTS.md`, **`AGENTS.md` selalu menang**.

| Skill | Trigger Aktif | Skip Jika | Batasan Khusus |
| :--- | :--- | :--- | :--- |
| **`secure-coding`** | Ubah endpoint NestJS, auth/RBAC, DTO, Prisma, upload storage, form data, atau API call frontend. | Styling Tailwind murni, typo teks, atau update dokumen. | Patuhi file terkunci & larangan mutasi DB (Bagian 2). |
| **`security-audit`** | User minta audit, scan celah keamanan, cek secret/RLS/RBAC/IDOR. | Coding fitur biasa atau bug fungsional. | **READ-ONLY.** Output hanya laporan di `docs/security/`. |
| **`security-fix`** | User minta menambal temuan dari `docs/security/audit-*.md` (mis. *"fix SEC-001"*). | Belum ada laporan audit atau diminta audit saja. | 1 temuan per iterasi dengan *diff* minimal + test. |
| **`karyaops-ui-ux-qa`** | Perbaikan UI/UX frontend, uji alur 4 role, cek mobile `FIELD_STAFF`, peta, print A4, atau QA visual browser. | Tugas backend murni atau update dokumen saja. | Rujuk `docs/DESIGN_SYSTEM.md` & `docs/GLOSSARY.md`. |
| **`nestjs-best-practices`** *(Global)* | Menulis, mereview, atau menguji modul NestJS (`backend/`). | Tugas frontend atau dokumen saja. | Pakai `PrismaService` langsung & Vitest (abaikan TypeORM/microservices). |

- **Transisi Mode Keamanan:** Setelah `security-audit` selesai, **berhenti dan tampilkan ringkasan**. Jangan langsung menjalankan `security-fix` sebelum user mengonfirmasi.