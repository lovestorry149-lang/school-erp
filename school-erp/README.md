# School ERP SaaS — starter codebase

A multi-tenant school management platform. Auth, school onboarding, and
core CRUD are wired end-to-end for **all four roles** — Super Admin,
Principal, Teacher, and Student — across backend, frontend, and database.

## What's real vs. what's a stub

**Fully wired (backend + frontend + DB):**
- School self-registration → first-time setup wizard → Principal dashboard
- JWT auth with refresh-token rotation, separate login flows for Super Admin, staff (Principal/Teacher), and students
- Multi-tenant data isolation enforced in middleware (`tenant.middleware.ts`)
- Student CRUD with auto-generated Student ID + 6-digit registration number
- Student self-service dashboard: profile, attendance chart, results, fees
- Public shareable student profile (`/api/student/public/:slug`)
- Teacher dashboard: assigned sections, mark attendance (per student, per day), enter exam results
- Super Admin dashboard: cross-tenant school list, subscription/plan view, block/unblock

**Schema exists, no routes yet (clear extension points):**
- Notices, homework, documents, notifications, ID card image generation,
  cloud file upload (the schema stores `photoUrl`/`logoUrl`/`fileUrl` as
  plain strings — wire these to S3/Cloudinary/GCS and save the resulting URL)

## Why nothing is "live"

This was generated in a sandboxed environment with no network access and no
persistent database, so it could not be `npm install`'d, migrated against a
real Postgres, or deployed. Everything below is written to be correct, but
you should run it locally before trusting it in production — start with
`npm install` in both folders and watch for any dependency version drift
(package registries move; pin versions if something breaks).

## Run it locally

### 1. Database
```bash
docker compose up -d          # starts Postgres on localhost:5432
```

### 2. Backend
```bash
cd backend
cp .env.example .env          # edit JWT secrets before any real deployment
npm install
npm run prisma:migrate        # creates tables
npm run prisma:seed           # creates demo accounts (see below)
npm run dev                   # http://localhost:4000
```

### 3. Frontend
```bash
cd frontend
cp .env.local.example .env.local
npm install
npm run dev                   # http://localhost:3000
```

## Demo accounts (after seeding)

| Role | School workspace | Login | Password |
|---|---|---|---|
| Super Admin | — (not tied to a school) | owner@platform.com | ChangeThisPassword123! |
| Principal | demo-public-school | principal@demoschool.example | Principal123! |
| Teacher | demo-public-school | teacher@demoschool.example | Teacher123! |
| Student | demo-public-school | Reg. No. 100001 | Student123! |

Visit `/login`, pick the matching tab (Principal/Teacher, Student, or Super
Admin), and use the school workspace slug `demo-public-school` where asked.
The seeded teacher is pre-assigned to Class 8 · Section A, so their
dashboard has students to mark attendance/results for immediately.

## Architecture notes

- **Tenant isolation**: every tenant table carries `schoolId`. The JWT
  carries the user's `schoolId`, never the request body — so a client can
  never ask for another school's data even by tampering with a payload.
  `attachTenantScope` middleware is the single chokepoint this flows
  through; every service function takes `schoolId` as its first argument.
  Super Admin tokens carry `schoolId: null` and are the one role allowed to
  query across schools — and only through routes that explicitly skip
  `attachTenantScope` (see `modules/school/school.routes.ts`).
- **RBAC**: enforced two ways — `requireRole()` middleware, and more
  importantly, by which routes simply don't exist for a role (e.g. there is
  no `DELETE /students` route reachable by a Teacher token at all).
- **Passwords**: bcrypt, 12 rounds. Student and Teacher temp passwords are
  generated server-side and returned exactly once in the API response —
  never logged, never stored in plaintext.
- **Refresh tokens**: stored as SHA-256 hashes, rotated on every use
  (old token revoked, new one issued) so a stolen token has a short window.

## Suggested next steps

1. `npm install` both apps locally and resolve any version mismatches.
2. Wire real cloud storage (S3/Cloudinary) for photos, logos, and documents.
3. Add the Notice Board, Homework, ID Card generator, and Notification
   modules — the DB schema already supports all of them.
4. Add automated tests for the tenant-isolation guarantee specifically
   (e.g. "School A's token can never read School B's student") since that's
   the single most important security property of this app.
5. Add a Super Admin flow for creating additional Super Admin accounts
   (currently there's intentionally no API for this — the only one is the
   seed script — since it's the platform's most powerful role).

