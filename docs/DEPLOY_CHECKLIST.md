# Pre-Deploy Checklist (KaryaOps)
Daftar periksa wajib sebelum melakukan deploy ke **Staging** atau **Produksi** (menggantikan skill validasi konfigurasi generik).

---

## 1. Environment & Secret Backend (`backend/.env` / Hosting Env)
- [ ] `NODE_ENV=production` aktif di server produksi.
- [ ] `JWT_SECRET` menggunakan nilai acak kuat minimal 32 karakter (`openssl rand -hex 32`) dan **berbeda** dari env lokal/staging.
- [ ] `CORS_ORIGIN` berisi daftar domain frontend produksi saja (dipisah koma, tanpa `*`, tanpa `localhost`).
- [ ] `DATABASE_URL` (runtime pooled) & `DIRECT_URL` (CLI migrasi) mengarah ke project PostgreSQL produksi yang benar.
- [ ] `SUPABASE_URL` memakai `https://`, `SUPABASE_SERVICE_ROLE_KEY` hanya ada di backend, `SUPABASE_STORAGE_BUCKET=karyaops-uploads`, dan `STORAGE_SIGNED_URL_TTL_SECONDS` berada di rentang aman (`30`–`3600`, default `300`).
- [ ] Tidak ada file `.env` nyata, kunci privat (`*.pem`, `*.key`), atau dump SQL yang ter-commit di Git (`git ls-files | grep -iE '\.env|secret|\.pem|\.key'`).

## 2. Environment Frontend (`frontend/.env` / Hosting Env)
- [ ] `VITE_API_URL` mengarah ke URL HTTPS API backend produksi (`/api/v1`).
- [ ] `VITE_ENABLE_DEMO_LOGIN=false` (atau dikosongkan) agar tombol akun demo **tidak muncul** di produksi.
- [ ] Pastikan **tidak ada** variabel `VITE_SUPABASE_*` atau secret apa pun di build frontend.

## 3. Database & Supabase Storage
- [ ] Backup database produksi/staging sebelum menjalankan migrasi.
- [ ] Jalankan `npx prisma generate --config prisma7.config.ts` dan `npx prisma migrate deploy --config prisma7.config.ts`.
- [ ] Verifikasi bucket `karyaops-uploads` berstatus **Private** di dashboard Supabase (bukan Public).
- [ ] Verifikasi RLS aktif pada seluruh tabel `public` di Supabase, khususnya tabel baru (`quotation_items`, `project_checklist_items`).
- [ ] Buat akun produksi nyata dengan password kuat (jangan gunakan password seed/demo di produksi).

## 4. Verifikasi Otomatis (Wajib Hijau Semua)
- [ ] Backend (`backend/`): `npm run lint`, `npx tsc --noEmit`, `npm test`, `npm run build`, dan cek `npm audit --omit=dev`.
- [ ] Frontend (`frontend/`): `npm run lint`, `npm run build` (termasuk `tsc -b`), dan cek `npm audit --omit=dev`.
- [ ] Semua temuan **Critical** dan **High** di laporan `docs/security/audit-*.md` sudah berstatus `fixed` atau `manual-action` yang selesai dilakukan.

## 5. Smoke Test Alur Inti 4 Role (Setelah Deploy Staging/Prod)
- [ ] **Login & RBAC:** Cek login 4 role dan pastikan akses URL lintas role ditolak (401/403).
- [ ] **Alur Sales → Owner:** Buat Quotation RAB + PPN 11% → Konversi Kontrak → Owner Approve Kontrak → Sales Upload TTD (signed URL) → Ajukan SPK → Owner Approve SPK + pilih Field PIC.
- [ ] **Alur Field → Finance → Owner:** Field update progres + checklist MEP + foto Before/After + klaim biaya → Finance Approve biaya + terbitkan Invoice Termin + catat Pembayaran → Dashboard & Peta Owner otomatis terbarui.
- [ ] **Print A4:** Cek pratinjau cetak Kontrak, SPK, dan Invoice tanpa layout terpotong.
