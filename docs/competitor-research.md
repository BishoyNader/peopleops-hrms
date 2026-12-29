# HRMS competitor research

Goal: build something a client would choose over buying a generic suite — by being **tailored** (MENA/SMB, Arabic/RTL, source-level customization) rather than by claiming feature parity with enterprise platforms.

## The field

### Rippling — best all-round HR + IT + finance
Unifies HR, payroll, IT provisioning (apps/devices) and spend in one system, with strong workflow automation. Weakness for our target: pricing and complexity grow with modules; customization is configuration-only.
Source: https://www.rippling.com

### BambooHR — SMB UX benchmark
Beloved for clean UX, hiring/onboarding flows and employee self-service. Payroll is an add-on and US-centric; IT provisioning and deep regional rules are out of scope.
Source: https://www.bamboohr.com

### Workday — enterprise governance
Deep HCM: effective-dated history, complex approval chains, global payroll, analytics. Built (and priced) for large enterprises; implementation is a project in itself.
Source: https://www.workday.com

### Zoho People — budget SMB
Broad module list at low per-user pricing, part of the Zoho suite. UX and depth vary by module; payroll is a separate product with country limits.
Source: https://www.zoho.com/people

### Frappe HR — open-source breadth
Full lifecycle + payroll on the Frappe framework; self-hosted, customizable at source level. Requires hosting, upgrades and customization effort; UX is functional rather than delightful.
Source: https://frappehr.com

### Horilla — open-source modular
Nine modules (recruitment, onboarding, attendance, payroll, performance, etc.), Django-based, free core. Smaller ecosystem; polish and RTL support vary.
Source: https://www.horilla.com

## Positioning for PeopleOps

| Angle | Play |
|---|---|
| Audience | 20–500 employee companies in Egypt/Gulf/MENA that outgrew spreadsheets but don't need Workday |
| Wedge | Arabic/English RTL, Fri–Sat weekend, local payroll rules as configurable packs, one calm workspace |
| Proof | Working demo with 16 modules, seeded data, screenshots, tests — not slides |
| Offer | Fixed-price customization packages (see upwork-offer.md) instead of per-seat SaaS lock-in |
| Honesty | Never claim managed multi-country payroll, compliance, or live integrations that aren't built; sell the roadmap as scoped phases |

## Feature priorities derived from research

1. Lifecycle automation (Rippling/BambooHR strength) — checklists, provisioning, approvals. ✅ in demo
2. ATS pipeline with stages/scores (BambooHR) — ✅ in demo
3. Configurable payroll components (Frappe/Horilla) — ✅ demo engine; country packs = phase 2
4. Governance: audit log, RBAC, notifications (Workday-lite) — ✅ in demo; effective-dated history = roadmap
5. Regional fit (Zoho's MENA presence) — ✅ Arabic/RTL, weekend, currencies
