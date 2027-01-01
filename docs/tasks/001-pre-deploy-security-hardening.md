# 001 — Pre-Deploy Security Audit & Hardening

- **Status:** `todo`
- **Prioritas:** `P0 (Blocker Deploy)`
- **Klasifikasi Risiko:** `One-Way Door`
- **Mode Disarankan:** `/grill-me → /plan` (gunakan skill `security-audit` dulu, lalu `security-fix` setelah konfirmasi)
- **Area Terkait:** `backend/`, `frontend/`, Supabase RLS & Storage

## Tujuan
Memastikan tidak ada celah keamanan **Critical** atau **High** sebelum deploy produksi pertama, serta melengkapi tes otomatis otorisasi (401/403/404) pada modul kritis.

## Checklist Pekerjaan
- [ ] Jalankan skill `security-audit` (read-only) pada seluruh kode setelah merge Fase 1–4 → simpan hasil ke `docs/security/audit-YYYY-MM-DD.md`.
- [ ] Review temuan bersama user dan prioritaskan seluruh item **Critical** & **High**.
- [ ] Jalankan `security-fix` (1 temuan per iterasi, diff minimal) untuk seluruh item `auto-fixable`.
- [ ] Tambah/lengkapi unit test RBAC & IDOR (401 unauthenticated, 403 wrong role, 404 lintas pemilik) pada endpoint finansial, kontrak, SPK, dan storage ticket.
- [ ] Selesaikan item `manual-action` (rotasi secret, verifikasi private bucket & RLS di dashboard Supabase).
- [ ] Verifikasi seluruh cek otomatis (`lint`, `tsc --noEmit`, `npm test`, `build`, `npm audit --omit=dev`).

## Catatan & Risiko
- Perubahan pada auth, RBAC, migrasi RLS, atau validasi DTO bersifat **One-Way Door** — pastikan setiap perubahan diuji dengan payload frontend nyata agar tidak mematahkan alur kerja.

## Retro Singkat (Diisi Saat Selesai)
- **Pelajaran:** _(isi setelah selesai)_
- **Tindakan Deterministik:** _(isi setelah selesai)_
