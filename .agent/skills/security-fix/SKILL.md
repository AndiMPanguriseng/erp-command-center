---
name: security-fix
description: Fix security vulnerabilities in this codebase based on a report produced by the security-audit skill (docs/security/audit-*.md). Use this skill whenever the user asks to fix, patch, remediate, or resolve security findings or audit results, or says things like "perbaiki hasil audit", "fix SEC-001", "tutup celah keamanan". Makes minimal, verified changes one finding at a time, updates the report status, and never applies database changes to a live environment.
---

# Security Fix

Remediate findings from a `security-audit` report safely, one finding at a time, with minimal changes and verification after each.

## Hard rules

1. Work only from a report in `docs/security/`. If none exists, tell the user and offer to run `security-audit` first. Do not invent findings.
2. Never push, force-push, rewrite git history, or deploy. Create commits only if the user asks.
3. Never run `prisma migrate deploy`, `prisma migrate reset`, `prisma db push`, or any command against a remote/production database or Supabase project. Never use Supabase tools that write to a live project.
4. Never use `npm audit fix --force`. Never perform major-version dependency upgrades without the user's approval.
5. Never print real secret values.
6. Do not refactor, rename, or "improve" code unrelated to the finding. Keep each diff as small as possible.
7. Reply to the user in Indonesian. Keep code and technical terms in English.

## Workflow

### 0. Prepare
- Locate the report: the path the user gives, otherwise the newest `docs/security/audit-*.md`.
- Check `git status`. If the working tree has unrelated uncommitted changes, tell the user. Suggest working on a branch (`git checkout -b security/fix-YYYY-MM-DD`) and create it only if the user agrees.
- Read `AGENTS.md` and the `secure-coding` skill; follow its conventions for every change.
- Find the verify commands in each `package.json` (`build`, `lint`, `test`, `typecheck`) and note which exist.
- Take a baseline: run build/lint/test once before changes so you can tell new breakage from existing breakage.

### 1. Plan
List the findings with status `open`, ordered Critical, High, Medium, Low. Split them into:
- **Auto-fixable**: code-only change with low breakage risk.
- **Needs decision**: breaking behavior, schema/RLS changes affecting data, major upgrades, product/business impact.
- **Manual action**: cannot be fixed in code (rotating a leaked key, changing a Supabase dashboard setting, purging git history).

Show the plan to the user briefly. Ask for confirmation only if there are Critical/High items in "Needs decision". Otherwise proceed with the auto-fixable ones.

### 2. Fix loop (one finding at a time)
For each finding:
1. **Re-verify** it in the current code. If it is already fixed or a false positive, mark `not-applicable` with a one-line reason.
2. **Implement** the smallest correct fix. Reuse existing project patterns (existing guards, decorators, DTO style).
3. **Add or update a test** when the finding is about authorization, validation, or injection and a test setup exists. A test that fails before the fix and passes after is ideal.
4. **Verify**: run lint, type-check/build, and tests for the affected package. If something that passed in the baseline now fails, fix it or revert your change for this finding and mark it `needs-decision`.
5. **Record** the status in the report immediately (see step 3).

### 3. Update the report
In the same report file:
- Update the status column in the table and each finding's `Status` line to one of: `fixed`, `partially-fixed`, `needs-decision`, `manual-action`, `not-applicable`, `skipped`.
- Under each finding add a `Perbaikan` note: files changed, what changed, how it was verified.
- At the end add a section `## Ringkasan Perbaikan` with date, counts per status, and the list of manual actions.

### 4. Final reply
Short Indonesian summary: what was fixed, what needs the user's decision or manual action (with exact steps), what verification passed, and the list of changed files. Suggest the user review the diff (`git diff`) before committing.

## Fix patterns for this stack

**Missing auth/authorization (NestJS)**
- Apply the existing auth guard globally (`APP_GUARD`) and mark intentionally public routes with a `@Public()` decorator, rather than adding guards one by one.
- Add role checks with a `@Roles()` decorator and `RolesGuard`, deny by default.
- For IDOR: scope every query by the caller (`where: { id, companyId: user.companyId }` or the project's tenancy field) and return `NotFoundException`, not `Forbidden`, for other users' records.

**Validation / mass assignment**
- Enable a global `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })`. This can break clients that send extra fields: mark as `needs-decision` if the frontend is likely to send them, or check the frontend payloads first and fix both sides.
- Remove privileged fields (`role`, `companyId`, `status`, totals) from input DTOs; set them server-side.

**SQL injection (Prisma)**
- Replace string-built raw SQL with Prisma's query API, or with tagged templates (`prisma.$queryRaw\`... ${value}\``) or `Prisma.sql`. Never use `*Unsafe` with user input.

**Data exposure**
- Use explicit `select` (or serializer/`@Exclude`) so password hashes, tokens, and internal fields never leave the API.

**Hardening**
- Add `helmet`, restrict CORS to an env-configured origin list, add `@nestjs/throttler` (stricter on login/reset). Add a body-size limit. Disable Swagger in production via env flag.
- Validate env vars at startup (e.g. `@nestjs/config` with a Joi/zod schema) and remove hardcoded fallback secrets.

**Supabase / RLS**
- Write RLS changes as SQL migration files in the project's migrations folder (follow existing convention). Enable RLS on the table and add explicit per-operation policies using `auth.uid()` and the project's role/tenant model.
- **Do not apply them.** Mark the finding `manual-action` and tell the user to review the SQL and apply it to a staging project first.
- If `service_role` is found in frontend code or env: remove it from the frontend, move the call to the backend, and mark `manual-action: rotate the key in the Supabase dashboard` because the old key must be considered leaked.

**Secrets committed to git**
- Remove from tracked files, add to `.gitignore`, add a `.env.example` with placeholder values. Mark `manual-action`: rotate the secret. Do NOT rewrite history; offer it as an option for the user to decide.

**Frontend**
- Replace `dangerouslySetInnerHTML` with plain rendering, or sanitize with DOMPurify when HTML is required.
- Validate/allow-list URLs before using them in `href`/`src`/redirects. Add `rel="noopener noreferrer"` to external `target="_blank"` links.
- Move secrets out of `VITE_*` variables. Do not rely on UI-hiding for authorization: ensure the backend enforces it.

**Dependencies**
- Apply patch/minor updates for vulnerable packages with `npm update <pkg>` or by editing the version range, then run build and tests. Major upgrades or no-fix-available: `needs-decision`.

## If a fix is risky
Stop and mark `needs-decision` with a clear explanation of the trade-off and a recommended option. A skipped finding with a good explanation is better than a fix that silently breaks the ERP.
