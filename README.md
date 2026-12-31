# ClearCrew — Clear people. Clear pay.

**The whole employee lifecycle in one calm workspace — built for SMB and MENA teams.**

**ClearCrew — Clear people. Clear pay.** ClearCrew is a modern HRMS built with **Next.js + TypeScript**: hiring, onboarding, attendance, leave, payroll, performance, learning, assets/IT, expenses and helpdesk in a single, fast, Arabic/English-ready product. It has two explicit modes: a zero-setup **demo mode** for sales/showcase use, and a **production foundation** backed by PostgreSQL + Prisma, hashed passwords, server-side sessions, tenant isolation and API-level RBAC. It is designed as a **customizable foundation** that can be tailored to a company's country rules, workflows and branding — not as a clone of any enterprise suite.

![Dashboard](docs/screenshots/dashboard.svg)

| People directory | Recruitment pipeline |
|---|---|
| ![People](docs/screenshots/people.svg) | ![Recruitment](docs/screenshots/recruitment.svg) |

![Payroll](docs/screenshots/payroll.svg)

| Employee Mobile PWA | Egypt & Saudi Compliance |
|---|---|
| ![Employee Mobile](docs/screenshots/mobile.svg) | ![Compliance](docs/screenshots/compliance.svg) |

![Pulse and Document Vault](docs/screenshots/pulse-vault.svg)

## Why ClearCrew

Enterprise HR suites (Workday, Rippling) are powerful but heavy and priced for large organizations. SMB tools (BambooHR, Zoho People) are friendly but often need add-ons for payroll, IT provisioning or regional rules. Open-source HRMS options (Frappe HR, Horilla) are broad but usually require self-hosting and customization effort.

ClearCrew differentiates on:

- **MENA/SMB fit** — Arabic/English UI with RTL layout, Fri–Sat weekend default, multi-currency settings, regional locations.
- **Lifecycle-first** — candidate → offer → onboarding checklist → assets/IT → goals → reviews → offboarding, connected rather than siloed.
- **Beautiful, fast UX** — one workspace, instant search, approvals with badges, no page-reload workflows.
- **Customizable by design** — configurable payroll components, leave types, roles/permissions and company settings.
- **Command Center differentiation** — Arabic/English Copilot with confirmation before writes, Payroll Confidence checks, WhatsApp HR simulator, local CSV Migration Autopilot, Policy-to-Workflow extraction and a prioritized Manager Morning Brief. See [docs/differentiation.md](docs/differentiation.md).
- **Wow bundle** — Employee Mobile PWA with passkey/biometric simulator and offline queue, Smart Attendance (QR/GPS/geofence/device anomalies), Payroll Simulator, Employee Life Timeline, Egypt/KSA Compliance Calendar, Shift Swap Marketplace, 30-day Onboarding Journey, Anonymous Pulse with retention support signals, and a searchable Document Vault with e-sign simulator.
- **Honest scope** — demo mode is a working showcase with seeded browser data. Production mode adds PostgreSQL, real authentication and tenant-scoped APIs for the core HR flows; country payroll packs, SSO, mobile/biometric attendance and third-party integrations are deployment work, not claimed as already live.

## Features (working in this repo)

| Module | What works |
|---|---|
| Auth & roles | Demo sign-in plus production email/password login, scrypt password hashing, hashed opaque session tokens in httpOnly cookies, server RBAC |
| Multi-tenancy | 3 seeded demo companies in the UI; production tenants/users/employees are tenant-scoped in PostgreSQL and every API query is filtered by the authenticated tenant |
| Dashboard | Headcount, attendance, open roles, pending leave, department chart, workforce mix, alerts, Morning Brief and Command Center entry |
| Command Center | Arabic/English Copilot, payroll confidence, WhatsApp simulator, migration autopilot, policy-to-workflow and morning brief |
| Employee Mobile PWA | Installable manifest/service worker, passkey/Face ID/fingerprint simulator, QR/GPS clock-in, leave/payslip/documents shortcuts, offline queue + sync |
| Smart Attendance | QR/GPS/geofence punch feed, trusted/new/shared device flags, outside-geofence, late, missing-record and buddy-punching anomaly review |
| Payroll Simulator | Model salary/allowance/bonus/deduction changes and see employee net + employer cost before touching live payroll |
| Employee Life Timeline | Joined, promotion, compensation, leave, reviews, goals, assets and expiring documents in one story, plus transparent retention support signals |
| Compliance Calendar | Egypt/KSA contracts, probation, iqama/work permit, social insurance and WPS deadlines with owner, urgency and next action |
| Shift Swap Marketplace | Offer shifts and rank colleagues by department, manager, location, attendance and overtime/rest risk; manager approval |
| Onboarding Journey | 30-day journey with HR/IT/Manager/Buddy/Learning owners, progress, next task and health |
| Anonymous Pulse | Energy, belonging, workload and manager support; department results suppressed under five responses |
| Document Vault | Arabic/English search across contracts, HR letters, permits and policies; expiry, visibility and e-sign simulator |
| People | Employee CRUD, departments, org chart, search, CSV export |
| Recruitment (ATS) | Jobs CRUD, candidate kanban (Applied → Hired), stage moves, scores |
| Lifecycle | Onboarding/offboarding checklists with progress and task toggling |
| Attendance | Daily board, clock-out demo, shifts, timesheets with approval |
| Leave | Balances, requests, working-day calculation (Fri–Sat weekend), approve/reject with balance deduction |
| Payroll | Configurable components, run payroll, generated payslips, mark paid, printable payslip |
| Performance | Goals with progress sliders, review cycles incl. 360 stage |
| Learning | Course catalog, enrollment, completion tracking |
| Assets & IT | Asset assignment/return, app provisioning workflow |
| Expenses | Claims with approve/reject |
| Helpdesk | Tickets with priority, owner and status workflow |
| Announcements & docs | Company news, policies/documents with versions and visibility |
| Reports | CSV exports (headcount, attendance, leave, payroll, funnel, expenses), department cost chart |
| Audit & notifications | Every mutation logged; notification center with unread badges |
| Settings | Company, currency, tax/social demo rates, weekend, EN/AR language, demo reset |

**Demo mode:** UI data persists in `localStorage` per tenant, so edits survive reloads; **Reset demo data** in Settings restores the seed. **Production mode:** the API routes below read/write PostgreSQL through Prisma. The current showcase UI still uses demo data; wiring every screen to the production APIs is the next product step, so do not market the UI as fully database-backed yet.

## Honest comparison

| Capability | ClearCrew (this repo) | Rippling | BambooHR | Workday | Zoho People | Frappe HR / Horilla |
|---|---|---|---|---|---|---|
| Core HR + directory | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| ATS pipeline | ✅ | ✅ | ✅ | ✅ | Add-on | ✅ |
| Onboarding checklists | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Attendance & leave | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Payroll | ⚙️ Configurable engine + production payroll runs/payslips API | ✅ Managed, multi-country | US-focused add-on | ✅ Enterprise | Add-on | ✅ Self-hosted |
| IT provisioning | ⚙️ Tracked workflow | ✅ Automated | ❌ | Partial | ❌ | Partial |
| Arabic / RTL | ✅ Built-in toggle | Partial | Partial | ✅ | ✅ | Partial |
| Customization | ✅ Source-level | Config only | Config only | Config only | Config only | ✅ Source-level |
| Real auth + DB | ✅ PostgreSQL/Prisma foundation + server sessions/RBAC | ✅ | ✅ | ✅ | ✅ | ✅ |
| Best for | SMB/MENA teams wanting a tailored system | HR+IT+finance unification | SMB ease of use | Large enterprise governance | Budget SMB | Open-source self-hosting |

✅ = available · ⚙️ = working demo/workflow, production integration per deployment. See [docs/competitor-research.md](docs/competitor-research.md).

## Quick start — demo mode

No database or environment file is required:

```bash
npm install
npm run dev        # http://localhost:3000
```

Pick any demo role on the sign-in screen — no password. Deep links for demos/screenshots: `/?demo=Admin&view=payroll`, `/?demo=HR%20Manager&view=recruitment&lang=ar`.

## Production foundation — PostgreSQL mode

Prerequisites: Node.js 20+ and Docker (or any PostgreSQL 14+ database).

```bash
cp .env.example .env.local
# Edit .env.local: set DATABASE_URL and a strong SEED_PASSWORD.
docker compose up -d db
npm install
npm run db:deploy     # apply prisma/migrations
npm run db:seed       # NovaTech + MediCare tenants and role users
npm run build
npm start
```

Seeded local logins (tenant slug `novatech`): `admin@novatech.example`, `hr@novatech.example`, `manager@novatech.example`, `employee@novatech.example`. Their password is `SEED_PASSWORD`; if it is unset outside production, the seed script uses the documented local demo password `ClearCrewDemo123!` and prints a warning. **Change/rotate seeded passwords before exposing any deployment.**

Production-like container run:

```bash
docker compose --profile app up --build
```

The app container runs `prisma migrate deploy` before starting. For a real customer deployment, use managed PostgreSQL with backups, HTTPS, a secret manager for `DATABASE_URL`, log monitoring, and a reverse proxy; do not expose the local Docker password defaults.

### Production API

All responses are JSON. Login sets an httpOnly session cookie; authorization and tenant scoping are enforced on the server.

| Endpoint | Purpose | Access |
|---|---|---|
| `GET /api/health` | Demo/production mode and database health | Public |
| `POST /api/auth/login` | `{ tenantSlug, email, password }` login | Public |
| `POST /api/auth/logout` | Revoke current session | Signed-in |
| `GET /api/auth/me` | Current user, tenant and linked employee | Signed-in |
| `GET/POST /api/employees` | Scoped employee list / create | Read: all roles (scoped); write: Admin/HR |
| `GET/PATCH/DELETE /api/employees/:id` | Read / update / soft-terminate employee | Read scoped; write Admin/HR |
| `GET/POST /api/departments` | Department list / create | Read all; write Admin/HR |
| `GET/POST /api/leave` | Scoped leave list / request | Own/team/company by role |
| `PATCH /api/leave/:id` | `approve`, `reject` or `cancel`; annual balance updates transactionally | Manager of requester or Admin/HR; owner can cancel |
| `GET/POST /api/attendance` | Scoped attendance / clock record upsert | Own/team/company by role |
| `GET/POST /api/payroll` | Payroll runs or own payslips / create run with payslips | Admin/HR manage; others own payslips |
| `GET/PATCH /api/payroll/:id` | Run detail / `approve`, `pay`, `cancel` | Admin/HR manage; others own payslip only |
| `GET /api/audit` | Tenant audit log | Admin/HR |

Example login:

```bash
curl -i -c cookies.txt -H 'Content-Type: application/json' \
  -d '{"tenantSlug":"novatech","email":"admin@novatech.example","password":"YOUR_SEED_PASSWORD"}' \
  http://localhost:3000/api/auth/login
curl -b cookies.txt http://localhost:3000/api/auth/me
```

```bash
npm test           # payroll/leave/attendance + password/session/RBAC/tenant tests
npm run typecheck
npm run lint
npm run build
```

## Architecture

```
app/page.tsx        Showcase UI: 21 modules incl. Command Center + Employee Mobile, demo RBAC, tenant switcher, EN/AR RTL
app/wow.tsx         Wow bundle screens: mobile PWA, smart attendance, simulator, timeline, compliance, swaps, onboarding, pulse, vault
public/             PWA manifest, icon and service worker for installable/offline demo shell
app/api/            Production API routes (auth, employees, leave, attendance, payroll, audit, health)
app/globals.css     Design system (navy/teal, cards, kanban, org chart, responsive)
lib/seed.ts         Demo seed data: 3 tenants, 12 employees, full module data
lib/logic.mjs       Payroll, leave-day, attendance, CSV logic (unit-tested)
lib/differentiation.mjs Copilot parser, payroll checks, CSV validation, policy extraction, morning brief
lib/wow.mjs         Payroll simulation, geofence/anomalies, compliance, swaps, onboarding, pulse, retention, vault search, timeline, offline sync
lib/server/         Prisma client, session auth, RBAC/tenant helpers, API utilities
prisma/schema.prisma PostgreSQL schema: tenants, users, sessions, employees and core HR entities
prisma/seed.mjs     Idempotent production seed (2 tenants, role users, employees)
tests/              Node tests for business logic and security helpers
docs/               Competitor research, differentiation, go-to-market, Upwork offer, screenshots
```

**Security model:** passwords use salted scrypt; session cookies contain a random opaque token while PostgreSQL stores only its SHA-256 hash; sessions can be revoked on logout; every production query is scoped by the authenticated user's `tenantId`; role permissions are checked in API routes, and compensation fields are hidden from users who should not see them. This is a strong foundation, not a compliance certification: production customers still need HTTPS, backups, monitoring, password-reset/invite flows, SSO/MFA as required, country payroll rules and security review.

## Roadmap

- [x] PostgreSQL + Prisma, email/password authentication, server-side sessions and RBAC for core APIs
- [ ] Wire every showcase screen to the production APIs; add invites, password reset, Google SSO and MFA
- [ ] Country payroll packs: Egypt, Saudi Arabia, UAE (tax, social insurance, WPS files)
- [x] Employee self-service mobile PWA demo shell, passkey simulator, QR/GPS attendance flow and offline queue
- [ ] Production WebAuthn/passkeys, push notifications, device enrollment, rotating QR and biometric terminal integrations
- [ ] Integrations: Google Workspace / Microsoft 365 provisioning, Slack notifications, calendar sync
- [ ] Effective-dated employee history and approval chains (Workday-style governance, SMB-simple)
- [x] Differentiation demo: Copilot, Payroll Confidence, WhatsApp simulator, Migration Autopilot, Policy-to-Workflow, Morning Brief
- [x] Wow bundle demo: Mobile PWA, Smart Attendance, Payroll Simulator, Life Timeline, Egypt/KSA Compliance, Shift Swaps, 30-day Onboarding, Anonymous Pulse, Document Vault
- [ ] Connect WhatsApp Business API and wire Command Center actions to production APIs with idempotency/audit
- [ ] AI assists: JD drafting, candidate screening summaries, policy Q&A

## License & commercial use

Showcase code by **Bishoy Nader** — all rights reserved. Interested in a tailored HRMS for your company, or in licensing/customizing ClearCrew? See [docs/upwork-offer.md](docs/upwork-offer.md) for packages, or reach out via Upwork/GitHub.
## Visual identity — ClearCrew

ClearCrew uses an English-only brand and the tagline “Clear people. Clear pay.” It uses an Arabic/English operations-desk identity: ink-green desk, saffron seal, ruled paper surfaces, Kufi Arabic typography, tabular numbers, and a mobile bottom navigation. The redesign preserves every demo workflow and data flow; it is a visual system, not a production-readiness claim. Screenshots: `docs/screenshots/redesign-2026-12-31/`.
