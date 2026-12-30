# PeopleOps differentiation bundle

PeopleOps should not compete only on having the same module list as ZenHR, BambooHR or SAP SuccessFactors. The pre-market bundle below focuses on reducing daily HR friction for Arabic/English SMB and MENA teams: ask instead of navigating, catch payroll mistakes before lock, meet employees on WhatsApp, migrate without a consultant-heavy project, and turn policy text into an understandable workflow.

## Working in the demo today

| Feature | What works now | Honest boundary |
|---|---|---|
| **PeopleOps Copilot / Command Center** | Arabic/English deterministic intent parser for leave balance, leave request, leave approval, payslip explanation, attendance exceptions, pending approvals, document expiry, headcount, payroll summary and morning brief. Read actions answer immediately; write actions require explicit confirmation and are audit-logged in the demo. | It is not a general LLM and does not claim open-ended reasoning. Production should keep the same confirmation/RBAC model and may add an LLM only for language understanding, never for unconfirmed writes. |
| **Payroll Confidence Center** | Pre-run score and anomaly list for large salary changes, missing bank/IBAN, duplicate payslips, overtime spikes, zero/negative net pay and attendance gaps. Includes plain-language “explain this payslip” in English/Arabic. | Demo rules are configurable checks, not statutory payroll compliance. Country packs must validate tax, social insurance, WPS/bank files and end-of-service rules per deployment. |
| **WhatsApp-first HR simulator** | Employee and manager chat flows for leave balance/request, payslip explanation, pending approvals, attendance exceptions and approval confirmation. The UI is explicitly labeled a simulator. | No WhatsApp message is sent. Live delivery requires WhatsApp Business Platform onboarding, a verified sender, approved templates, opt-in/opt-out, webhook signature verification and phone-to-employee identity mapping. |
| **Migration Autopilot** | Upload or paste CSV; parsing happens locally in the browser. Arabic/English headers are auto-mapped, mappings are editable, and validation reports duplicates, existing employees, missing/invalid email, missing department/title/salary/IBAN before importing valid rows into the demo tenant. | Demo import writes to browser demo data. Production import must run server-side with tenant authorization, file scanning, transactional rollback, import history and PII retention controls. |
| **Policy-to-Workflow** | Paste/select Arabic or English policy text; deterministic extraction drafts approvers, notice days, second-approval threshold, SLA, escalation, probation, overtime multiplier and remote days. Rules are editable and previewed as a five-step workflow before saving to demo documents. | Extraction is a draft for HR review, not legal interpretation. Production activation needs versioning, effective dates, approval-chain simulation and legal/HR sign-off. |
| **Manager Morning Brief** | Prioritized daily queue across pending leave/expenses, high-priority helpdesk, expiring documents, attendance exceptions/missing records, offer follow-ups and lifecycle work, with deep links into modules. | Demo priorities are transparent rules. Production can personalize by manager/team, working calendar, SLA age and notification preferences. |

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
7. Return to **Dashboard** and use the Morning Brief priority queue.
