# ClearCrew differentiation bundle

ClearCrew should not compete only on having the same module list as ZenHR, BambooHR or SAP SuccessFactors. The pre-market bundle below focuses on reducing daily HR friction for Arabic/English SMB and MENA teams: ask instead of navigating, catch payroll mistakes before lock, meet employees on WhatsApp, migrate without a consultant-heavy project, and turn policy text into an understandable workflow.

## Working in the demo today

| Feature | What works now | Honest boundary |
|---|---|---|
| **ClearCrew Copilot / Command Center** | Arabic/English deterministic intent parser for leave balance, leave request, leave approval, payslip explanation, attendance exceptions, pending approvals, document expiry, headcount, payroll summary and morning brief. Read actions answer immediately; write actions require explicit confirmation and are audit-logged in the demo. | It is not a general LLM and does not claim open-ended reasoning. Production should keep the same confirmation/RBAC model and may add an LLM only for language understanding, never for unconfirmed writes. |
| **Payroll Confidence Center** | Pre-run score and anomaly list for large salary changes, missing bank/IBAN, duplicate payslips, overtime spikes, zero/negative net pay and attendance gaps. Includes plain-language “explain this payslip” in English/Arabic. | Demo rules are configurable checks, not statutory payroll compliance. Country packs must validate tax, social insurance, WPS/bank files and end-of-service rules per deployment. |
| **WhatsApp-first HR simulator** | Employee and manager chat flows for leave balance/request, payslip explanation, pending approvals, attendance exceptions and approval confirmation. The UI is explicitly labeled a simulator. | No WhatsApp message is sent. Live delivery requires WhatsApp Business Platform onboarding, a verified sender, approved templates, opt-in/opt-out, webhook signature verification and phone-to-employee identity mapping. |
| **Migration Autopilot** | Upload or paste CSV; parsing happens locally in the browser. Arabic/English headers are auto-mapped, mappings are editable, and validation reports duplicates, existing employees, missing/invalid email, missing department/title/salary/IBAN before importing valid rows into the demo tenant. | Demo import writes to browser demo data. Production import must run server-side with tenant authorization, file scanning, transactional rollback, import history and PII retention controls. |
| **Policy-to-Workflow** | Paste/select Arabic or English policy text; deterministic extraction drafts approvers, notice days, second-approval threshold, SLA, escalation, probation, overtime multiplier and remote days. Rules are editable and previewed as a five-step workflow before saving to demo documents. | Extraction is a draft for HR review, not legal interpretation. Production activation needs versioning, effective dates, approval-chain simulation and legal/HR sign-off. |
| **Manager Morning Brief** | Prioritized daily queue across pending leave/expenses, high-priority helpdesk, expiring documents, attendance exceptions/missing records, offer follow-ups and lifecycle work, with deep links into modules. | Demo priorities are transparent rules. Production can personalize by manager/team, working calendar, SLA age and notification preferences. |

## Wow bundle added 30 December 2026

| Feature | What works now | Honest boundary |
|---|---|---|
| **Employee Mobile PWA** | Installable manifest/service worker, Face ID/fingerprint/passkey simulator, employee home with leave/payslip/documents/Copilot, QR/GPS clock-in, online/offline toggle and offline queue sync. | Biometric unlock is simulated. Production needs WebAuthn/passkey enrollment, push notifications, device revocation and server-side sync/idempotency. |
| **Smart Attendance** | Punch feed with method/location/distance/device trust; anomaly detection for late, missing records/check-out, outside geofence, new/shared device and possible buddy punching. | QR/GPS values are demo inputs. Production needs rotating QR, GPS accuracy/anti-spoofing, signed device keys and optional biometric terminals. |
| **Arabic HR Copilot enhancements** | New Arabic/English intents for payroll simulation, compliance, shift swaps, onboarding, pulse, document vault and mobile attendance, in addition to existing leave/payslip/approval flows. | Deterministic parser, not a general LLM. Writes still require confirmation; production authorization remains server-side. |
| **Payroll Simulator** | Change salary, allowance, bonus or deduction and instantly compare employee net, gross, deductions, employer cost and annualized impact. | Uses demo tax/social rates from Settings. It does not change live payroll and is not statutory advice. |
| **Employee Life Timeline** | Connected story of joining, promotion, compensation, leave, reviews, goals, assets and expiring documents, with salary hidden from non-payroll roles. | Demo events are seeded/derived from demo collections. Production needs effective-dated history and field-level permissions. |
| **Egypt/KSA Compliance Calendar** | Contracts, probation decisions, passport/iqama/work-permit renewals, Egypt social insurance and KSA WPS checks sorted by urgency with owner/next action and completion. | Configurable demo calendar, not legal advice. Local HR/legal review and government integrations are deployment work. |
| **Shift Swap Marketplace** | Offer a shift, rank colleagues by department/manager/location/attendance/overtime risk, propose a candidate and manager-approve. | Demo matching rules. Production must enforce rest periods, skills/certifications, labor rules and payroll impact. |
| **Onboarding Journey** | 30-day journey by HR/IT/Manager/Buddy/Learning owners, progress, next task, health and task toggling. | Demo journeys are seeded. Production needs templates, reminders, e-sign, provisioning integrations and SLA escalation. |
| **Anonymous Pulse + Retention Signals** | Anonymous energy/belonging/workload/manager-support survey, aggregate results, small-group suppression under five responses, transparent retention support factors. | Signals are not predictions and must never label or identify individuals. Production needs anonymity architecture, consent and careful access control. |
| **Document Vault** | Arabic/English search across contracts, HR letters, permits and policies; role-filtered visibility, expiry, signature status and e-sign simulator. | No real files are stored or legally signed in the demo. Production needs encrypted object storage, signed URLs, retention/audit and an approved e-signature provider. |

## Why this is differentiated

- **Arabic-first action, not only Arabic translation:** employees can ask “رصيد إجازتي كام؟” or “عايز إجازة 3 أيام” and confirm the resulting action.
- **Payroll trust before payroll speed:** the confidence score makes hidden pre-lock risks visible instead of celebrating a one-click run.
- **WhatsApp as an HR channel:** the product meets MENA employees where they already communicate, while being explicit about integration requirements.
- **Migration without fear:** prospects can test their own CSV locally, see exactly what blocks import, and understand cleanup work before buying.
- **Policy becomes software:** HR policy text is converted into an editable approval workflow rather than living only in a PDF.
- **One morning queue:** managers start with decisions and risks, not sixteen module menus.

## Production roadmap for this bundle

1. Wire Command Center actions to the PostgreSQL APIs with server-side RBAC, idempotency keys and audit events.
2. Add country payroll packs (Egypt, Saudi Arabia, UAE first) and bank/WPS export validation.
3. Connect WhatsApp Business API with templates, consent, identity mapping and delivery receipts.
4. Move Migration Autopilot to a server import job with preview, rollback, duplicate resolution and import reports.
5. Add policy versioning/effective dates and workflow simulation against historical requests.
6. Personalize Morning Brief by manager, team calendar, SLA age and notification channel.

## Demo script

1. Open **Command Center → Copilot** and ask: `رصيد إجازتي كام؟`
2. Ask: `عايز إجازة 3 أيام من 2027-01-04`, then confirm the write.
3. Open **Payroll Confidence** and review the score, anomalies and payslip explanation.
4. Open **WhatsApp Simulator**, switch employee/manager, and approve leave with confirmation.
5. Open **Migration Autopilot** with the seeded Arabic CSV and inspect blocked rows before importing valid rows.
6. Open **Policy-to-Workflow**, load the Arabic policy, edit a rule and save the workflow.
7. Open **Employee Mobile**, simulate passkey unlock, clock in by QR/GPS, go offline and sync the queue.
8. Open **Attendance → Smart Attendance** and review geofence/device anomalies; then **Shift Swap Marketplace** and propose the best match.
9. Open **Payroll → Payroll Simulator** and model a +500 raise without touching live payroll.
10. Open **People → Life Timeline**, **Compliance**, **Lifecycle → 30-Day Journey**, **Pulse** and **Document Vault** (search `عقد` or `iqama`).
11. Return to **Dashboard** and use the Morning Brief priority queue.
