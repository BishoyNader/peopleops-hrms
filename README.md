# PeopleOps HRMS

**The whole employee lifecycle in one calm workspace — built for SMB and MENA teams.**

PeopleOps is a modern HRMS showcase built with **Next.js + TypeScript**: hiring, onboarding, attendance, leave, payroll, performance, learning, assets/IT, expenses and helpdesk in a single, fast, Arabic/English-ready product. It is designed as a **customizable foundation** that can be tailored to a company's country rules, workflows and branding — not as a clone of any enterprise suite.

![Dashboard](docs/screenshots/dashboard.svg)

| People directory | Recruitment pipeline |
|---|---|
| ![People](docs/screenshots/people.svg) | ![Recruitment](docs/screenshots/recruitment.svg) |

![Payroll](docs/screenshots/payroll.svg)

## Why PeopleOps

Enterprise HR suites (Workday, Rippling) are powerful but heavy and priced for large organizations. SMB tools (BambooHR, Zoho People) are friendly but often need add-ons for payroll, IT provisioning or regional rules. Open-source HRMS options (Frappe HR, Horilla) are broad but usually require self-hosting and customization effort.

PeopleOps differentiates on:

- **MENA/SMB fit** — Arabic/English UI with RTL layout, Fri–Sat weekend default, multi-currency settings, regional locations.
- **Lifecycle-first** — candidate → offer → onboarding checklist → assets/IT → goals → reviews → offboarding, connected rather than siloed.
- **Beautiful, fast UX** — one workspace, instant search, approvals with badges, no page-reload workflows.
- **Customizable by design** — configurable payroll components, leave types, roles/permissions and company settings.
- **Honest scope** — this repository is a working product demo with seeded data. Production deployments add real authentication, a database, country payroll packs and third-party integrations.

## Features (working in this repo)

| Module | What works |
|---|---|
| Auth & roles | Demo sign-in as Admin / HR Manager / Manager / Employee, RBAC-filtered navigation and approvals |
| Multi-tenant demo | 3 seeded companies (NovaTech, MediCare Group, RetailHub) with isolated data |
| Dashboard | Headcount, attendance, open roles, pending leave, department chart, workforce mix, alerts |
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

All data persists in `localStorage` per tenant, so edits survive reloads. **Reset demo data** in Settings restores the seed.

## Honest comparison

| Capability | PeopleOps (this repo) | Rippling | BambooHR | Workday | Zoho People | Frappe HR / Horilla |
|---|---|---|---|---|---|---|
| Core HR + directory | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| ATS pipeline | ✅ | ✅ | ✅ | ✅ | Add-on | ✅ |
| Onboarding checklists | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Attendance & leave | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Payroll | ⚙️ Configurable demo engine | ✅ Managed, multi-country | US-focused add-on | ✅ Enterprise | Add-on | ✅ Self-hosted |
| IT provisioning | ⚙️ Tracked workflow | ✅ Automated | ❌ | Partial | ❌ | Partial |
| Arabic / RTL | ✅ Built-in toggle | Partial | Partial | ✅ | ✅ | Partial |
| Customization | ✅ Source-level | Config only | Config only | Config only | Config only | ✅ Source-level |
| Real auth + DB | Roadmap | ✅ | ✅ | ✅ | ✅ | ✅ |
| Best for | SMB/MENA teams wanting a tailored system | HR+IT+finance unification | SMB ease of use | Large enterprise governance | Budget SMB | Open-source self-hosting |

✅ = available · ⚙️ = working demo/workflow, production integration per deployment. See [docs/competitor-research.md](docs/competitor-research.md).

## Quick start

```bash
npm install
npm run dev        # http://localhost:3000
```

Pick any demo role on the sign-in screen — no password. Deep links for demos/screenshots: `/?demo=Admin&view=payroll`, `/?demo=HR%20Manager&view=recruitment&lang=ar`.

```bash
npm test           # payroll / leave / attendance logic tests
npm run typecheck
npm run lint
npm run build && npm start
```

## Architecture

```
app/page.tsx        Workspace UI: 16 modules, RBAC, tenant switcher, EN/AR RTL
app/globals.css     Design system (navy/teal, cards, kanban, org chart, responsive)
lib/seed.ts         Typed seed data: 3 tenants, 12 employees, full module data
lib/logic.mjs       Payroll, leave-day, attendance, CSV logic (unit-tested)
tests/              Node test suite for business logic
docs/               Competitor research, Upwork offer, screenshots
```

**Production path:** swap `localStorage` for PostgreSQL (Prisma) with tenant-scoped rows, add Auth.js/SSO, server-side RBAC, country payroll packs (Egypt/KSA/UAE tax & social insurance), email/Slack notifications, and integrations (Google Workspace, Microsoft 365, Slack, accounting). The UI and domain model are structured for that migration.

## Roadmap

- [ ] PostgreSQL + Prisma, real authentication (email + Google SSO), server-side RBAC
- [ ] Country payroll packs: Egypt, Saudi Arabia, UAE (tax, social insurance, WPS files)
- [ ] Employee self-service mobile PWA, manager approvals inbox
- [ ] Integrations: Google Workspace / Microsoft 365 provisioning, Slack notifications, calendar sync
- [ ] Effective-dated employee history and approval chains (Workday-style governance, SMB-simple)
- [ ] AI assists: JD drafting, candidate screening summaries, policy Q&A

## License & commercial use

Showcase code by **Bishoy Nader** — all rights reserved. Interested in a tailored HRMS for your company, or in licensing/customizing PeopleOps? See [docs/upwork-offer.md](docs/upwork-offer.md) for packages, or reach out via Upwork/GitHub.
