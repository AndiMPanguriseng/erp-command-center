---
name: security-audit
description: Read-only security audit of this codebase (NestJS + Prisma + Supabase backend, Vite + React frontend). Use this skill whenever the user asks to audit, review, scan, or check the security of the code, find vulnerabilities, check for leaked secrets, review auth/RLS/permissions, or prepare for a security review, even if they do not say the word "audit". Produces a structured findings report in docs/security/ that the security-fix skill can consume. Never modifies application code.
---

# Security Audit

Audit the repository for security weaknesses and write a structured report. This skill is **read-only**: the only file you may create is the report.

## Hard rules

1. Do NOT modify, delete, or reformat any source, config, or migration file.
2. Do NOT print real secret values in chat or in the report. Mask them (`sk_live_****abcd`, show only the first 4 and last 4 characters, or just the variable name).
3. Do NOT connect to production databases, call production APIs, or run destructive commands (`prisma migrate reset`, `db push`, `DROP`, `rm -rf`).
4. Do NOT report a finding you have not verified in the code. Read the surrounding code, check for guards/middleware/policies that may already mitigate it. If unsure, report it with `Confidence: Low`.
5. Write the report in Indonesian unless the user asks for another language. Keep code, file paths, and technical terms in English.

## Workflow

### 1. Recon
- Read `AGENTS.md`, `info.md`, `PROGRESS.md`, and `docs/` for context (roles, tenancy model, business rules).
- Read `backend/package.json` and `frontend/package.json`: note framework and library versions.
- Map the backend modules (controllers, services, guards, DTOs), the Prisma schema, any Supabase config/migrations/SQL policies, and the frontend routes/API client/auth code.
- Identify what is sensitive in this ERP: users, roles, financial data, customers, inventory, payroll, documents.

### 2. Automated checks (when commands are available)
Run from each package directory, read-only:
```
npm audit --omit=dev
git ls-files | grep -iE '\.env|secret|credential|\.pem|\.key'
git log --all --oneline -- '*.env*' | head
```
Search for secrets and risky patterns (adjust paths to the repo):
```
grep -rnE "(service_role|SUPABASE_SERVICE|secret|password|api[_-]?key|token)\s*[:=]\s*['\"][^'\"]{8,}" --include=*.ts --include=*.tsx --include=*.js --include=*.json --exclude-dir=node_modules --exclude-dir=dist .
grep -rnE "\$queryRaw|\$executeRaw|queryRawUnsafe|executeRawUnsafe" backend/src
grep -rnE "dangerouslySetInnerHTML|innerHTML|eval\(|new Function\(" frontend/src
grep -rnE "localStorage|sessionStorage" frontend/src
grep -rn "VITE_" frontend/src frontend/.env* 2>/dev/null
```
If a command is unavailable or fails, note it under "Not covered" in the report and continue with manual review.

### 3. Manual review checklist

**Authentication and sessions (NestJS)**
- Is there a global auth guard, or does every controller/route have one? List any route that is public and justify it.
- JWT: signature verified server-side (not just decoded), expiry enforced, secret strong and from env, algorithm pinned, refresh token handling.
- Supabase tokens: backend must verify them (`supabase.auth.getUser(token)` or JWT verification with the project secret), never trust a user id sent by the client.
- Login/reset endpoints: rate limiting, no user enumeration, no secrets in error messages.

**Authorization**
- Role checks (RBAC) on every sensitive route; deny by default.
- **IDOR / object-level access**: every query by `id` must also check ownership, tenant, company, or branch. Look for `findUnique({ where: { id } })` fed by user input without an ownership check.
- Mass assignment: DTOs must not allow the client to set `role`, `isAdmin`, `companyId`, `createdBy`, `status`, price/total fields, etc.
- Privilege escalation through update-user or invite endpoints.

**Input validation and output**
- Global `ValidationPipe` with `whitelist: true` (ideally `forbidNonWhitelisted: true`, `transform: true`).
- DTOs use `class-validator` for every field; bounds on numbers, lengths on strings, enums for fixed sets; pagination `limit` capped.
- File uploads: type and size limits, storage path not user-controlled, no public bucket for private documents.
- Responses: no password hashes, tokens, internal ids, or stack traces; Prisma `select` or serializers used for sensitive models.

**Prisma / database**
- Raw queries with string interpolation or `*Unsafe` methods (SQL injection).
- Sensitive fields (password, tokens) excluded from default selects.
- Multi-step money/stock changes wrapped in `$transaction`; race conditions on balances and inventory.
- Cascade deletes that can wipe business data; missing unique constraints.
- Soft-delete and audit-trail coverage for financial records.

**Supabase**
- RLS enabled on every table in the exposed schema (`public`); policies are not `USING (true)` on sensitive tables; policies exist for SELECT, INSERT, UPDATE, DELETE separately.
- `service_role` key used only on the backend, never in `frontend/`, never prefixed `VITE_`, never committed.
- Storage buckets: public vs private, policies per bucket/path.
- Views and functions: `SECURITY DEFINER` functions and views bypassing RLS; functions with `search_path` unset.
- Auth settings visible in repo/config: email confirmation, password policy, redirect URL allow-list.
- If the backend connects with Prisma directly (bypassing RLS), then authorization must be enforced in NestJS. State this explicitly in the report.

**Backend hardening**
- `helmet`, CORS restricted to known origins (not `*` with credentials), rate limiting (`@nestjs/throttler`), body size limit.
- Swagger/GraphQL playground disabled or protected in production.
- Error handling: global exception filter, no internal details in responses.
- Logging: no passwords, tokens, or personal/financial data in logs.
- Config: env validated at startup; no hardcoded fallback secrets (`process.env.JWT_SECRET || 'secret'`).

**Frontend (Vite + React)**
- Any `VITE_*` variable is public. Flag secrets or the service_role key there.
- XSS: `dangerouslySetInnerHTML` without sanitization (DOMPurify), unsafe `href`/`src` from user data (`javascript:` URLs), `target="_blank"` without `rel="noopener noreferrer"`.
- Token storage: tokens in `localStorage` are exposed to XSS; note risk and recommend alternatives where practical.
- Authorization done only in the UI (hidden buttons) with no backend enforcement.
- Source maps and debug flags in production build config; sensitive data in client state or console logs.
- Open redirects after login (`?redirect=` / `next=` parameters).

**Dependencies and repo hygiene**
- `npm audit` results (separate backend/frontend), outdated or abandoned critical packages.
- `.env*`, keys, and dumps committed or missing from `.gitignore`. If a secret was ever committed, it must be treated as leaked and rotated.
- CI/CD or Docker files: secrets in images, running as root, exposed ports.

### 4. Severity rubric
- **Critical**: exploitable now with severe impact (auth bypass, SQL injection, leaked service_role/production secret, RLS off on sensitive tables reachable from the client).
- **High**: likely exploitable, major data exposure or privilege escalation (IDOR on financial data, missing guards, mass assignment of role).
- **Medium**: needs specific conditions or has limited impact (missing rate limit on login, permissive CORS, verbose errors).
- **Low**: hardening and best-practice gaps.
- **Info**: observations, no direct risk.

### 5. Write the report
Save to `docs/security/audit-YYYY-MM-DD.md` (create the folder if needed; use the real current date). If a report for today already exists, append `-2`, `-3`.

Use exactly this structure so the `security-fix` skill can parse it:

```
# Laporan Audit Keamanan: YYYY-MM-DD

## Ringkasan
- Cakupan: (folder/modul yang diperiksa)
- Total temuan: N (Critical: x, High: x, Medium: x, Low: x, Info: x)
- Kesimpulan singkat (3-5 kalimat, temuan paling berbahaya lebih dulu)

## Daftar Temuan
| ID | Severity | Judul | Lokasi | Status |
|----|----------|-------|--------|--------|
| SEC-001 | Critical | ... | backend/src/... | open |

## Detail Temuan

### SEC-001: <judul>
- **Severity**: Critical | **Confidence**: High/Medium/Low | **Kategori**: (Auth / Authorization / Injection / Secrets / Config / Dependency / XSS / RLS / ...)
- **Lokasi**: `path/to/file.ts:LINE`
- **Deskripsi**: apa masalahnya
- **Bukti**: potongan kode singkat (secret disamarkan)
- **Dampak**: apa yang bisa dilakukan penyerang
- **Rekomendasi**: langkah perbaikan konkret (kode contoh kecil jika perlu)
- **Butuh keputusan/aksi manual?**: ya/tidak (mis. rotasi secret, perubahan skema, breaking change)
- **Status**: open

## Tidak Tercakup / Keterbatasan
Apa yang tidak bisa diperiksa (tidak ada akses ke dashboard Supabase, produksi, perintah yang gagal, dll.)

## Hal yang Sudah Baik
Praktik keamanan yang sudah benar (singkat).
```

### 6. Reply to the user
Give a short Indonesian summary: counts per severity, the top 3 most urgent findings, the report path, and the next step ("Jalankan skill security-fix untuk memperbaiki"). Mention anything requiring manual action (e.g. secret rotation, checking Supabase dashboard settings the repo cannot show).

## Quality bar
- Prefer fewer, verified findings over a long list of guesses.
- Every finding has a file and line, or an explicit reason why there is none (e.g. missing config).
- Do not pad with generic advice that is unrelated to this codebase.
