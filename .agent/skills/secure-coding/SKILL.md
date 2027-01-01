---
name: secure-coding
description: Write or modify code in this project (NestJS + Prisma + Supabase backend, Vite + React frontend) following each library's official best practices, keeping the code simple, and keeping it secure by default. Use this skill whenever writing new features, endpoints, services, Prisma queries, Supabase auth/storage/RLS code, React components, forms, or API calls, and whenever refactoring or reviewing code, even if the user does not mention security or best practices.
---

# Secure Coding

Write the simplest code that correctly solves the task, uses each library the way its official documentation recommends, and is secure by default.

## Principles

1. **Simple over clever.** The least code that fully solves the problem. No speculative abstractions, no extra layers, no new dependency if the platform or an existing dependency already does it.
2. **Official patterns over memory.** Before using a library API, check the version in `package.json`. If you are not certain about an API for that version, consult the official docs (use browsing/doc tools if available) instead of guessing. Do not use deprecated APIs.
3. **Secure by default.** Validate input, check authorization, minimize data exposure, never trust the client.
4. **Match the codebase.** Read neighboring files and follow existing structure, naming, and error-handling style before introducing a new pattern.
5. **Small, reviewable changes.** Do only what was asked. Mention, but do not silently fix, unrelated problems you notice.

## Before writing code
- Read `AGENTS.md` and the nearest existing module/component that does something similar.
- Identify: who can call this (authentication), who is allowed (authorization, including ownership/tenant), what input it accepts (validation), what data it returns (exposure).

## Backend: NestJS
- Structure: one module per domain; controllers only handle HTTP (routing, DTO, calling a service); business logic lives in services.
- **Every route is protected** by the auth guard (preferably global with an explicit `@Public()` opt-out). Add role checks with `@Roles()` where needed. Deny by default.
- **DTOs for all input** with `class-validator` (+ `class-transformer`): types, `@IsEnum`, length and numeric bounds, `@IsUUID`, nested validation. Never use `any` or raw `@Body() body`. Assume the global `ValidationPipe` uses `whitelist: true`; if it does not, say so.
- **Never accept privileged fields from the client** (`role`, `companyId`/tenant, `createdBy`, `status`, computed totals). Derive them from the authenticated user or server logic.
- **Object-level authorization**: every read/update/delete by id also checks the caller's right to that record (owner/tenant/branch). Return `NotFoundException` for records outside the caller's scope.
- Pagination on list endpoints with a capped `limit`.
- Config through `ConfigService`; never `process.env.X || 'default-secret'` for secrets.
- Throw Nest `HttpException` subclasses with safe messages; do not leak stack traces, SQL errors, or internals.
- Do not log passwords, tokens, or personal/financial data.

## Database: Prisma
- Use the Prisma Client API. If raw SQL is truly needed, use tagged-template `$queryRaw` / `Prisma.sql` with parameters. Never concatenate user input; never use `*Unsafe` with user input.
- Use `select`/`include` deliberately; never return models containing password hashes or tokens. Prefer returning explicit response shapes.
- Wrap multi-step writes that must succeed together (stock, balances, orders, payments) in `prisma.$transaction`.
- Handle known errors (`P2002` unique violation, `P2025` not found) and map them to proper HTTP errors.
- Use a single injectable `PrismaService`; do not instantiate `new PrismaClient()` per request.
- Schema changes go through migrations (`prisma migrate dev --create-only`, review the SQL). Never `db push` against shared environments.
- Add indexes for columns used in frequent filters and foreign keys.

## Supabase
- **Frontend never talks to Supabase directly and never holds any Supabase key (`anon` or `service_role`).** Both `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` live strictly in backend env vars and are never exposed, logged, or prefixed `VITE_`.
- Verify identity on the backend: validate the JWT server-side via NestJS `JwtAuthGuard`. Never trust a user id or role sent in the request body.
- **Tables exposed through Supabase APIs must have RLS enabled** with explicit policies per operation (SELECT/INSERT/UPDATE/DELETE) based on `auth.uid()` and the project's role/tenant model. No `USING (true)` on sensitive tables.
- Because the backend accesses PostgreSQL through Prisma (bypassing RLS), authorization and IDOR checks must be enforced in NestJS; keep RLS enabled as defense in depth.
- Storage: private buckets for documents; upload via backend-issued signed upload URLs (`POST /storage/upload-ticket`), validate file type and size on both sides, and generate short-lived signed read URLs.
- `SECURITY DEFINER` functions: set `search_path` explicitly and check the caller inside the function.

## Frontend: Vite + React
- Follow current React guidance: function components and hooks, derive state instead of duplicating it, `useEffect` only for syncing with external systems, stable `key`s, no state mutation.
- **Anything in `VITE_*` is public.** Never put secrets there.
- Do not use `dangerouslySetInnerHTML`. If HTML rendering is unavoidable, sanitize with DOMPurify. Validate URLs from data before using them in `href`/`src`/redirects (allow only `http(s)`/relative paths). Add `rel="noopener noreferrer"` with `target="_blank"`.
- Forms: validate on the client for UX (e.g. zod), but treat it as convenience only; the backend is the source of truth.
- Hiding a button is not authorization. The backend must enforce every permission.
- Centralize API calls in one client module that handles base URL, auth header, and error mapping.
- Avoid storing sensitive data in global state, `localStorage`, or the console. Be aware tokens in `localStorage` are readable by any XSS.
- Handle loading, error, and empty states; do not swallow errors silently.

## TypeScript quality
- `strict` mode assumptions: no `any` (use `unknown` and narrow), no non-null assertions to silence real nullability, explicit return types on exported functions.
- Small functions with clear names; early returns instead of deep nesting; no dead code or commented-out code.
- Comments explain why, not what.

## Dependencies
- Add a package only if necessary. Prefer well-maintained, widely used ones; check its recent release activity and that it is not deprecated. Pin to the project's versioning style.
- Mention every added dependency and why in your reply.

## Tests
- For endpoints and services, add tests for: authorized success, unauthenticated (401), wrong role/owner (403/404), and invalid input (400). Follow the existing test setup; do not add a new test framework.

## Done checklist (run through it before finishing)
- [ ] Authentication applied to every new route; public ones are intentional.
- [ ] Authorization checks role AND ownership/tenant of the specific record.
- [ ] All input goes through validated DTOs/schemas; no privileged fields from the client.
- [ ] No raw SQL with interpolation; multi-step writes use transactions.
- [ ] Responses expose only the needed fields.
- [ ] No secrets in code, logs, frontend env, or committed files; `.env.example` updated if new env vars were added.
- [ ] Errors are safe and handled; nothing sensitive is logged.
- [ ] Code matches project conventions, is as small as possible, and builds, lints, and passes tests.
- [ ] If RLS/migrations were added, they are described in the reply for the user to review before applying.

## Reply format
Reply in Indonesian: what was built, key security decisions made (one line each), any new dependency or env var, anything the user must do manually (apply migration, set env var), and any unrelated issue you noticed but did not change.
