# PeopleOps HRMS — Go-to-Market, Hosting, Payments, and Pricing

**Prepared:** 30 December 2026  
**Currency:** USD unless stated otherwise  
**Status:** Commercial planning document. Vendor prices were checked against official pages where available and dated secondary summaries where vendor pages were quote-only, dynamic, or inaccessible. Re-check every price before signing a customer contract.

> **Estimate marker:** Figures marked **(estimate)** are planning assumptions, not vendor quotes. They include a contingency for usage, taxes, FX, and support time, but exclude Bishoy's salary/opportunity cost unless stated.

---

## 1. Executive recommendation

Do **not** position PeopleOps as “another ZenHR” or “SAP for small companies.” The current product is a strong, customizable HRMS foundation with broad module coverage, but production auth, database tenancy, payroll localization, biometric/mobile attendance, integrations, security operations, and customer support still need to be hardened before it can be sold as a mature SaaS.

The fastest credible route to revenue is:

1. **Lead with paid custom deployment** for one company at a time. This matches Bishoy's current capacity, produces larger upfront payments, and lets each customer fund production hardening.
2. **Use managed SaaS selectively** for small MENA companies after the multi-tenant production version is proven with at least two or three paying deployments.
3. **Sell white-label/source licenses only at a high price** and with strict limits. Source code is the asset; cheap source sales would create competitors and unlimited support expectations.

### Recommended headline positioning

> **A tailored Arabic/English HRMS for SMB and MENA teams — deployed around your approval flows, weekend, leave policy, payroll components, and branding, without enterprise-suite cost or implementation time.**

Proof points to use honestly:

- 16 working demo modules: people, recruitment, onboarding/offboarding, attendance, leave, payroll, performance, learning, assets/IT, expenses, helpdesk, documents, reports, audit log, notifications, and settings.
- Arabic/English UI with RTL.
- Fri–Sat weekend default and configurable payroll components.
- Source-level customization and optional customer-owned hosting/data.
- Faster, narrower implementation than SAP SuccessFactors; more tailored than a fixed SaaS bundle.

Claims to avoid until implemented and verified:

- “Fully compliant payroll” for Egypt, Saudi Arabia, or UAE.
- “Replacement for ZenHR/SAP” without a module-by-module gap analysis.
- Biometric, GPS, WPS/GOSI/Mudad/Muqeem, bank disbursement, e-signature, or accounting integrations that are not live.
- A 99.9%+ SLA before monitoring, backups, incident response, and restore tests exist.
- “Unlimited support,” “unlimited customization,” or lifetime updates.

---

## 2. Market and competitor pricing signals

### 2.1 ZenHR

ZenHR is the closest regional benchmark. Its FAQ says prices **start at $8 per user/month, billed annually**, with bulk discounts by full-time employee count; companies with at least 100 full-time employees pay a one-time implementation/training fee, while smaller companies do not. Its pricing page itself is quote-based by headcount, countries, and bundle. ZenATS recruitment and ZenPE performance may be priced as add-ons, so the $8 starting figure should not be treated as an all-modules price. Source checked 30 Dec 2026: [ZenHR FAQ](https://www.zenhr.com/en/faqs); bundle/add-on summary checked against ZenHR's site on 28 Dec 2026: [Beoblo comparison](https://beoblo.ai/sa/en/compare/beoblo-vs-zenhr/).

**Implication for PeopleOps:** A managed price of **$4–$6 per employee/month** is defensible only if the included modules, payroll scope, support, and minimum monthly fee are explicit. Do not undercut ZenHR to $1–$2: hosting is cheap, but onboarding, payroll questions, data corrections, and support are not.

### 2.2 SAP SuccessFactors

SAP is an enterprise, modular benchmark, not a direct SMB price competitor. Public December 2026 summaries of SAP list prices report Employee Central around **$4.38/user/month at the 5,001–10,000-user tier** or **$6.30/user/month** in another published tier, with modules such as Learning, Performance & Goals, Compensation, recruiting, and payroll priced separately; full-suite and implementation pricing are quote/partner based. Third-party full-suite estimates of roughly **$28–$38 per employee/month** are not SAP quotes and should never be presented as official SAP pricing. Sources checked 30 Dec 2026: [Pin pricing guide](https://www.pin.com/blog/sap-successfactors-pricing/), [HR.software review](https://www.hr.software/reviews/sap-successfactors).

**Implication for PeopleOps:** Do not compete on “more modules than SAP.” Compete on:

- weeks rather than months to first usable deployment;
- Arabic/RTL and MENA working patterns by default;
- one accountable implementer;
- source-level tailoring;
- customer-owned deployment option;
- transparent fixed-scope implementation.

### 2.3 Price anchor summary

| Benchmark | Public signal | How PeopleOps should use it |
|---|---:|---|
| ZenHR | From $8/user/month annually; quote by bundle/headcount/countries | Managed PeopleOps at $4–$6/employee/month with minimums and narrower compliance scope |
| SAP Employee Central | About $4.38–$6.30/user/month depending on tier; other modules extra | Shows core HR alone is not the whole suite cost; do not compare PeopleOps all-in to EC alone |
| SAP full suite | Quote-based; third-party estimates roughly $28–$38/employee/month **(estimate, not official)** | Enterprise total-cost anchor only |
| PeopleOps custom deployment | Recommended $2,900–$7,500 setup depending on scope | Main near-term offer |
| PeopleOps managed SaaS | Recommended $4–$6/employee/month plus setup and minimum | Later recurring-revenue offer |
| PeopleOps source/white-label | Recommended $12,000–$25,000+ license | Protect IP; sell rarely |

---

## 3. The three sellable offers

## Offer A — Custom deployment for one company

**Best for:** Companies with 20–500 employees that want their own system, branding, workflows, data location, and optional code ownership. This should be the primary offer for the next 90 days.

### Recommended packages

| Package | Setup / implementation | Timeline **(estimate)** | Scope |
|---|---:|---:|---|
| **Launch** | **$2,900** | 2–3 weeks | Production auth/database, people/departments/org chart, attendance, leave, announcements/documents, roles, Arabic/English RTL, branding, CSV import, deployment, admin training |
| **Growth** | **$4,800** | 4–6 weeks | Launch + ATS, onboarding/offboarding, configurable payroll/payslips, performance, learning, expenses, helpdesk, reports, audit log, notifications |
| **Scale** | **$7,500+** | 6–10 weeks | Growth + multi-company/branch rules, approval chains, one country payroll pack as scoped, one major integration, data migration, role-based training, go-live support |

These prices intentionally sit above the earlier demo-oriented $1,800/$2,800/$4,500 packages because a sellable deployment must fund real authentication, PostgreSQL, tenant isolation, backups, monitoring, migration, testing, and handover. If Bishoy wants a first-logo discount, discount the **setup fee for a named pilot** in exchange for a testimonial/case study; do not permanently lower the public price.

### Payment terms

- 50% to start.
- 30% at staging acceptance.
- 20% at production go-live.
- Change requests at **$45/hour** or a fixed quote; Bishoy's established contract range is $35–$50/hour, so $45 is a sensible public midpoint.
- Hosting, domain, email, SMS/WhatsApp, biometric devices, and third-party licenses are **paid directly by the customer** in the customer's own accounts wherever possible.
- Code ownership: customer owns customer-specific configuration/data and receives a license to use the deployed application. Full source transfer is included only if expressly stated; otherwise use Offer C pricing. If “full code ownership” is promised on Upwork, define whether that means the customized deployment code, the underlying PeopleOps platform, or both.

### Optional care plan after go-live

| Care plan | Monthly | Includes | Response target |
|---|---:|---|---|
| **Essential** | $149/month | Monitoring checks, dependency/security updates monthly, backup verification, email support, up to 2 support hours | 1 business day |
| **Business** | $299/month | Essential + up to 5 support hours, monthly payroll-run check, minor configuration changes, priority queue | 4 business hours |
| **Priority** | $599/month | Business + up to 10 support hours, named escalation path, quarterly access/backup review, release planning | 2 business hours for critical issues |

Unused hours do not roll over. New modules, country payroll changes, integrations, and data repairs caused by customer imports are quoted separately.

### SLA for custom deployment

Only offer an SLA if Bishoy controls hosting or has admin access and monitoring:

- **Target availability:** 99.5% monthly for Essential/Business; 99.9% only on Priority with a proven stack and restore test.
- **Critical:** system unavailable or payroll cannot run — acknowledge within the response target above.
- **High:** major module broken with workaround — 1 business day.
- **Normal:** questions/minor defects — 2 business days.
- Service credits, if any, capped at 10% of that month's care fee. Do not accept penalties tied to payroll losses.

---

## Offer B — Managed SaaS per employee

**Best for:** Small companies that want Bishoy to host and operate the system. Start this only after production multi-tenancy, tenant isolation tests, backups/restores, audit logs, password reset, email deliverability, and admin impersonation controls are complete.

### Recommended pricing

| Plan | Setup | Monthly price | Minimum | Included |
|---|---:|---:|---:|---|
| **Core** | $750 | **$4/employee/month** | $99/month | People, org chart, attendance, leave, documents/announcements, ESS/manager approvals, reports |
| **Growth** | $1,500 | **$6/employee/month** | $179/month | Core + ATS, onboarding/offboarding, configurable payroll/payslips, performance, learning, expenses, helpdesk |
| **Managed Plus** | $2,500 | **$8/employee/month** | $349/month | Growth + multi-branch/company, advanced approvals, priority support, quarterly review, scoped country payroll configuration |

- Annual billing: **10% discount**; setup still paid upfront.
- Pilot: paid 30-day pilot at setup + first month. No free production pilot with real payroll data.
- Employee count: active employee records on the last day of the month, with a true-up each quarter. Define whether terminated employees, contractors, and archived records count.
- Included storage: 2 GB per 10 employees **(estimate)**; extra storage $2/GB/month **(estimate)** to cover support and backup overhead, even though raw object storage is much cheaper.
- Included email: normal transactional volume; SMS/WhatsApp/biometric/integration fees pass through at cost + 15% administration **(estimate)**.
- Data export: self-service CSV/JSON export included; assisted exit export $250 or included after 12 paid months.

### Who pays hosting?

Bishoy pays and manages hosting, database, storage, email, monitoring, and backups inside the subscription, subject to the caps above. The customer pays for its domain if it wants a custom domain, plus optional SMS/WhatsApp, biometric hardware, and third-party systems.

### Managed SaaS SLA

- **Availability target:** 99.5% monthly at launch; move to 99.9% only after 90 days of measured uptime and successful restore drills.
- **Backups:** daily database backup, 7-day retention minimum; 30-day retention on Managed Plus.
- **Restore objective:** RPO 24 hours, RTO 8 business hours at launch **(estimate)**. Do not promise minute-level recovery without point-in-time recovery.
- **Support:** Core 1 business day; Growth 4 business hours; Managed Plus 2 business hours for critical issues.
- Planned maintenance announced at least 48 hours ahead, outside payroll cut-off where possible.

---

## Offer C — White-label / source license

**Best for:** Agencies, HR consultancies, software firms, or larger companies with their own developers. This is an IP sale, not a cheap deployment.

### Recommended pricing

| License | Price | Rights | Limits |
|---|---:|---|---|
| **Internal source license** | **$12,000** one-time | One legal entity, unlimited internal employees, modify source, self-host | No resale, no SaaS to third parties, no redistribution |
| **Agency / white-label license** | **$25,000** one-time | Rebrand and deploy for up to 10 client companies | No selling the raw source as a competing HRMS product; additional client packs quoted |
| **OEM / competing SaaS license** | **$50,000+** or revenue share | Negotiated | Requires legal review, audit rights, support boundaries, and IP assignment/license clarity |

### Maintenance and support

- Annual maintenance: **20% of license fee/year** for updates, security patches, and email support.
- Implementation help: $45/hour or fixed packages.
- Licensee pays all hosting, database, email, storage, monitoring, payment, and third-party costs.
- No SLA unless a separate support agreement is signed.
- Source delivery through a private repository after payment clears; remove secrets, demo credentials, customer data, and unrelated projects.
- Include a license file that distinguishes PeopleOps platform IP, customer modifications, open-source dependencies, and trademarks.

**Guardrail:** Do not sell source for $2,000–$5,000 to “get a client.” That underprices the asset and creates a permanent competitor/support burden.

---

## 4. Recommended production architecture and vendor costs

### 4.1 Preferred stack for first paying customers

**Recommended default:** Vercel Pro + Neon Launch + self-hosted auth library (Better Auth/Auth.js-style) + Cloudflare R2 + Resend + Sentry/Better Stack.

Why:

- Next.js deployment is straightforward on Vercel.
- Neon is usage-based and can scale to zero for small tenants.
- Auth data stays in the application database; no per-employee auth fee.
- R2 has free egress and cheap document storage.
- Resend is enough for invites, password resets, approvals, and payslip notifications.
- Sentry/Better Stack provide error/uptime visibility before promising an SLA.

**Alternative all-in-one:** Supabase Pro for Postgres + Auth + Storage. This is attractive if Bishoy wants fewer vendors and built-in auth/storage, but each additional project adds compute cost and tenant isolation must be designed carefully with Row Level Security and server-side checks.

**Alternative predictable PaaS:** Railway or Render for app + Postgres + worker. Easier mental model than serverless, but usage/instance sizing must be watched.

**Cheapest raw infrastructure:** Hetzner VPS + Docker + Postgres + object storage/backups. Cheapest cash cost, highest operational responsibility. Use only if Bishoy is willing to patch, monitor, back up, restore, and secure the server. For customer payroll data, “cheap VPS” is not a selling point unless operations are disciplined.

### 4.2 Vendor price table

| Layer | Vendor / plan | Published price signal | Notes for PeopleOps |
|---|---|---:|---|
| App hosting | Vercel Pro | $20/month, 1 deploying seat + $20 usage credit; extra developer seats $20/month | Good default for Next.js; watch function/transfer usage and set spend alerts. Source: [Vercel pricing](https://vercel.com/pricing), checked 30 Dec 2026; Dec 2026 Pro update: [Vercel blog](https://vercel.com/blog/new-pro-pricing-plan) |
| Database | Neon Launch | No monthly minimum; $0.106/CU-hour, $0.35/GB-month storage, 500 GB transfer/project then $0.09/GB | Small always-on 0.25 CU is about $19.35/month before storage; scale-to-zero can reduce small-tenant cost. Source: [Neon plans](https://neon.com/docs/introduction/plans), checked 30 Dec 2026 |
| Database/auth/storage bundle | Supabase Pro | From $25/month per organization with $10 compute credit; 100k MAU, 100 GB file storage, 250 GB egress in published summaries | One Micro project can fit the $25 base; extra projects/compute add cost. Sources: [Supabase billing FAQ](https://supabase.com/docs/guides/platform/billing-faq), [Supabase storage pricing](https://supabase.com/docs/guides/storage/pricing), checked 30 Dec 2026 |
| App + DB PaaS | Railway Pro | $20/month minimum with $20 usage included; usage about $20/vCPU-month, $10/GB RAM-month, $0.15/GB volume, $0.05/GB egress | Predictable enough for small deployments; database/worker usage adds up. Dated summary of official pricing checked 16 Dec 2026: [Railway pricing guide](https://shipyardmcp.com/blog/railway-pricing-for-a-small-saas) |
| App + DB PaaS | Render Pro | $25/month workspace + compute; small web service $7/month, small Postgres $6/month, storage $0.30/GB | Simple instance pricing; Pro workspace fee matters for one small customer. Dated summary checked 25 Dec 2026: [Render pricing guide](https://tray.ai/blog/render-pricing/) |
| VPS | Hetzner CX23 | €5.99/month excl. VAT for 2 vCPU/4 GB/40 GB/20 TB in EU, but availability was limited in Dec 2026 checks | Cheapest raw server; Bishoy owns patching, backups, security, and uptime. Dated summary checked 24 Dec 2026: [Hetzner review](https://devopsfirm.com/blog/hetzner-review/) |
| Auth | Self-hosted Better Auth/Auth.js | $0 license; pay database/hosting and engineering time | Recommended to avoid per-user auth fees; security implementation must be tested. Clerk comparison checked 17 Dec 2026: [Socket Journal](https://socketjournal.com/clerk-vs-authjs/) |
| Hosted auth option | Clerk Pro | $25/month or $20/month billed annually; 50k retained users/app included in Dec 2026 summaries | Useful if hosted auth/MFA/SSO speed matters more than data control. Dated summary checked 24 Dec 2026: [Clerk pricing guide](https://shipyardmcp.com/blog/clerk-pricing-monthly-active-users) |
| File storage | Cloudflare R2 | 10 GB-month free; Standard storage $0.015/GB-month in Dec 2026, rising to $0.0185 for new subscriptions from 1 Jan 2027; egress free | Ideal for contracts, IDs, payslips, policies. Source: [Cloudflare R2 pricing](https://developers.cloudflare.com/r2/pricing/), checked 30 Dec 2026 |
| Email | Resend Pro | $20/month for 50,000 emails; extra $0.90/1,000 | Free tier 3,000/month with 100/day cap is enough for demos/small pilots, not payroll-day bursts. Source: [Resend pricing](https://resend.com/pricing), checked 30 Dec 2026 |
| Error monitoring | Sentry Team | $29/month monthly or $26/month billed annually in Dec 2026 summaries; 50k errors included | Use before SLA commitments; set quotas/spike protection. Source: [Sentry pricing](https://sentry.io/pricing/?), checked 30 Dec 2026 |
| Uptime/incident | Better Stack | Free 10 monitors; responder license $29/month billed yearly or $34 monthly in Dec 2026 summaries | Free tier is enough initially; paid responder only when SLA/support justifies it. Dated summary checked 29 Dec 2026: [Better Stack comparison](https://airadarpack.com/teardowns/better-stack-checkly-uptimerobot-competitor-teardown) |

### 4.3 Architecture choices by offer

| Offer | Recommended hosting | Who owns accounts? | Who pays? |
|---|---|---|---|
| Custom deployment | Vercel + Neon or Supabase; R2; Resend; Sentry | Customer owns production accounts; Bishoy gets admin/developer access | Customer pays vendors directly; Bishoy charges setup + optional care plan |
| Managed SaaS | Shared Vercel/Neon/R2/Resend/Sentry with strict tenant isolation; dedicated DB/project for larger customers | Bishoy | Bishoy includes capped infrastructure in subscription |
| White-label/source | Licensee choice; provide Docker/Vercel/Railway/Render deployment guide | Licensee | Licensee pays all infrastructure |
| Regulated / data-residency customer | Customer cloud/VPC or approved regional hosting after legal review | Customer | Customer pays infrastructure + compliance/implementation premium |

### 4.4 Non-negotiable production controls

Before charging for production HR/payroll data:

- Server-side RBAC on every API/action; never trust client-side role filtering.
- Tenant ID derived from session/server context, not request body.
- Automated tenant-isolation tests.
- Password hashing/session security, email verification, password reset, MFA for admins.
- Audit log for payroll, salary, bank, role, and document changes.
- Encrypted transport, secure cookies, CSRF protection, rate limiting, file-type/size validation, private file URLs.
- Daily backups plus a tested restore into a clean environment.
- Error monitoring, uptime checks, spend alerts, and log retention without leaking salary/ID data.
- Data export and deletion procedures.
- Payroll calculation tests with customer-approved examples before go-live.

---

## 5. Cost scenarios: 10, 50, and 200 employees

### 5.1 Assumptions

- One company/tenant.
- Normal HR usage, not a public consumer app.
- Documents: 2 GB at 10 employees, 10 GB at 50, 40 GB at 200 **(estimate)**.
- Email: 500/month at 10 employees, 2,500/month at 50, 10,000/month at 200 **(estimate)**.
- Database: 1 GB at 10 employees, 5 GB at 50, 20 GB at 200 including history/audit **(estimate)**.
- Shared SaaS allocation assumes several tenants share Vercel/Sentry/Resend fixed costs.
- Dedicated deployment assumes customer-specific Vercel/Neon or equivalent and paid monitoring.
- Excludes Bishoy's support labor, payment fees, taxes, SMS/WhatsApp, biometric hardware, and custom integrations.

### 5.2 Infrastructure-only monthly cost

| Scenario | Shared managed SaaS allocation **(estimate)** | Dedicated customer deployment **(estimate)** | Main cost drivers |
|---|---:|---:|---|
| **10 employees** | **$18–$35/month** | **$65–$95/month** | Vercel Pro minimum, Neon/Supabase minimum, Resend/Sentry allocation |
| **50 employees** | **$25–$50/month** | **$80–$130/month** | Database compute, email volume, monitoring, backups |
| **200 employees** | **$45–$90/month** | **$130–$240/month** | Database compute/storage, file storage, email, monitoring, support tooling |

A Hetzner VPS route can reduce raw infrastructure to roughly **€6–€25/month (estimate)** for small/medium deployments, but only by shifting patching, backup, security, and incident labor to Bishoy. Price that labor in the care plan; do not pass the VPS saving to the customer as a discount.

### 5.3 Managed SaaS revenue vs infrastructure

Using recommended Growth pricing of $6/employee/month with a $179 minimum:

| Employees | Monthly revenue | Infrastructure **(estimate)** | Gross after infrastructure **(estimate)** | Reality check |
|---:|---:|---:|---:|---|
| 10 | $179 minimum | $18–$35 | $144–$161 | Minimum fee is essential; support/onboarding dominate |
| 50 | $300 | $25–$50 | $250–$275 | Healthy if support stays under ~3 hours/month |
| 200 | $1,200 | $45–$90 | $1,110–$1,155 | Very healthy infra margin; payroll/support risk is the real cost |

At $45/hour, one support hour consumes a large share of a 10-employee account. Therefore:

- Charge setup/onboarding separately.
- Keep minimum monthly fees.
- Define included support hours.
- Charge for payroll corrections, bulk imports after go-live, custom reports, and policy changes.
- Do not offer unlimited WhatsApp support.

### 5.4 Custom deployment economics

Example Growth deployment **(estimate)**:

- Setup fee: $4,800.
- Customer pays hosting directly: roughly $80–$130/month for a dedicated 50-employee setup.
- Bishoy care plan: $299/month.
- If support averages 3 hours/month at $45/hour internal value, labor value is $135, leaving room for monitoring/admin and margin.
- If support averages 8 hours/month, the care plan is underpriced; raise the plan or move changes to paid change requests.

---

## 6. Payments from Egypt / MENA

### 6.1 Recommended payment stack

| Customer type | Recommended route | Why | Watch-outs |
|---|---|---|---|
| Upwork client | Upwork contract/milestones | Trust, escrow-like workflow, no separate checkout | Freelancer fee 0–15% per contract; price proposals accordingly |
| International company, custom project | Bank SWIFT to Egyptian bank or Payoneer receiving account | Simple for invoices and larger tickets | Bank/Payoneer fees, FX, source-of-funds documents |
| International SaaS subscriptions | Paddle as merchant of record, payout by wire/Payoneer | Paddle handles checkout, subscriptions, VAT/sales tax, fraud/chargebacks | Approval/KYC, monthly payout, $100 minimum, no EGP payout |
| Egyptian company paying EGP | Local gateway such as Paymob/Kashier/Fawry, or bank transfer/InstaPay for B2B invoices | Local cards/wallets and EGP settlement | Merchant onboarding, VAT/e-invoicing, settlement timing, contract rate |
| Gulf company | SWIFT/Payoneer/Paddle invoice; local gateway only if Bishoy has a Gulf entity/partner | Avoids pretending to have local acquiring | Currency, withholding tax, customer procurement requirements |

### 6.2 Stripe

As of December 2026 checks, **Egypt is not listed as a Stripe-supported country for opening a standard Stripe account** with an Egyptian business/bank account. Stripe's supported list includes the UAE, but a UAE account requires the appropriate UAE business setup. Do not open Stripe using another person's identity/company/bank account. Sources checked 30 Dec 2026: [Stripe in Egypt guide](https://incandout.com/from/egypt/stripe/), [Kashier guide](https://www.kashier.io/blog/is-stripe-available-in-egypt).

**Decision:** Do not build the business plan around direct Stripe from Egypt. Revisit only if Bishoy forms a legitimate foreign entity for tax/legal reasons, not merely to bypass Stripe eligibility.

### 6.3 Paddle — preferred merchant of record

Paddle's published pay-as-you-go fee is **5% + $0.50 per checkout transaction**, with no monthly fee; invoices paid by bank transfer are reported at **3.5%**. Paddle acts as merchant of record/reseller, handling payments, subscriptions, tax compliance, fraud, chargebacks, and buyer billing support. December 2026 summaries indicate sellers in Egypt can apply, with monthly payouts by wire or Payoneer, a $100 minimum, and no EGP payout currency. Sources checked 30 Dec 2026: [Paddle Egypt guide](https://foundlie.com/blog/paddle-and-lemon-squeezy-for-sellers-in-egypt), [Paddle pricing summary](https://adlega.com/compare/paddle-pricing/).

Use Paddle for:

- managed SaaS subscriptions sold internationally;
- white-label/source license checkout if Paddle approves the product;
- annual subscriptions where VAT/sales-tax handling matters.

Confirm before launch:

- Bishoy's seller eligibility as individual vs company.
- Whether implementation services are eligible or only software/subscription sales.
- Payout currency, wire/Payoneer fees, FX margin, and tax forms.
- Refund/chargeback policy and customer terms.

### 6.4 Lemon Squeezy — do not build on it

Lemon Squeezy historically charged **5% + $0.50**, plus surcharges such as 1.5% international, 1.5% PayPal, and 0.5% subscriptions, with 1% non-US bank payout fees. However, December 2026 reports say new store sign-ups closed on 16 Nov 2026 and processing stops on 31 Mar 2027 as Stripe folds it into Managed Payments. Sources checked 30 Dec 2026: [Lemon Squeezy pricing guide](https://goodpay.dev/articles/lemon-squeezy-pricing/), [Paddle/Lemon Egypt guide](https://foundlie.com/blog/paddle-and-lemon-squeezy-for-sellers-in-egypt).

**Decision:** Do not start a new PeopleOps billing system on Lemon Squeezy.

### 6.5 Payoneer

Payoneer's official pricing page, last updated 1 Jan 2026, lists:

- receiving into a non-local-currency receiving account: **1%**, minimum $1;
- payer by credit card: up to **3.99% + $0.49**;
- withdrawal with conversion/cross-currency: **1.2%–4%**;
- annual account fee **$29.95** only if the account receives less than $6,000 in any 12 consecutive months.

Source: [Payoneer pricing](https://www.payoneer.com/pricing/), checked 30 Dec 2026. December 2026 Egypt-specific summaries report a 4% withdrawal cost for Egypt-registered accounts in relevant currency-conversion cases; verify the exact fee inside Bishoy's account before quoting a net price. Source: [Payoneer fees guide](https://foundlie.com/blog/payoneer-fees).

**Decision:** Payoneer is useful for receiving international B2B payments and Paddle payouts, but the all-in receiving + withdrawal/FX cost can be material. For large custom projects, compare SWIFT to an Egyptian bank and state who bears transfer/FX fees in the contract.

### 6.6 Local Egyptian gateways

December 2026 summaries of published Egyptian gateway pricing report Paymob and Kashier at **2.75% + EGP 3 per local card transaction**, with no setup/monthly fee in the published standard terms; Fawry pricing is commonly quote-based or plan-based. Settlement timing and wallet fees vary by contract. Sources checked 30 Dec 2026: [Egypt gateway comparison](https://startupik.com/payment-gateways-for-startups-in-egypt/), [Paymob/Fawry/Kashier comparison](https://novaroids.com/en/blogs/payment-gateway-egypt).

Use a local gateway only when:

- Bishoy has the required Egyptian business/tax registration and merchant approval;
- customers actually need EGP card/wallet checkout;
- VAT, e-invoicing, refunds, and settlement accounting are handled.

For B2B custom deployments in Egypt, bank transfer against a proper invoice/contract is usually simpler than card checkout.

### 6.7 Upwork fees

Upwork's freelancer pricing page says the Freelancer Service Fee is **0–15% per contract**, including fixed-price and Project Catalog work, with the rate shown before proposal/acceptance. Source: [Upwork freelancer pricing](https://www.upwork.com/pricing/freelancer), checked 30 Dec 2026.

**Pricing rule:** Quote Upwork packages so the project still works at a 10–15% fee. Do not move an Upwork client off-platform in violation of Upwork terms.

---

## 7. Sales process

### 7.1 Qualification

Ask before demoing deeply:

1. How many employees, branches, and countries?
2. Which modules are must-have in phase 1?
3. Current system/spreadsheets and pain: attendance, leave, payroll, hiring, documents?
4. Payroll country, components, cut-off date, payslip/bank file needs?
5. Attendance method: manual, mobile GPS, QR, biometric device?
6. Who approves leave/payroll and what are the approval chains?
7. Data location/security requirements?
8. Decision maker, budget range, target go-live date?
9. Who will own data migration and policy decisions on the customer side?

Disqualify or re-scope if the customer expects full Saudi/Egypt payroll compliance, biometric integration, and migration for a $500 fixed price.

### 7.2 Demo flow — 25 minutes

1. **Pain first (3 min):** confirm the top three operational pains.
2. **Dashboard (3 min):** pending leave, attendance, candidates, payroll total.
3. **Employee lifecycle (7 min):** candidate → offer → onboarding checklist → assets/IT.
4. **Manager workflow (5 min):** leave approval, balance deduction, audit log.
5. **Payroll (5 min):** run payroll, open payslip, explain configurable components and country-pack scope honestly.
6. **Arabic/RTL + roles (2 min):** switch language and role.
7. **Close:** recommend one offer, setup price, timeline, migration needs, and next step: paid discovery or signed proposal.

Use seeded demo data only. Never demo with a real customer's employee data.

### 7.3 Paid discovery

For payroll-heavy or multi-branch customers, sell a **$300–$500 paid discovery** credited toward setup if they proceed within 30 days **(estimate)**. Deliver:

- module scope;
- approval-flow map;
- payroll component list;
- migration template;
- integration list;
- fixed quote and timeline;
- explicit exclusions.

This prevents free consulting and protects Bishoy's limited daily hours.

### 7.4 Proposal structure

Every proposal should contain:

- customer pains and phase-1 outcomes;
- included modules and exclusions;
- setup fee, monthly fee, hosting responsibility, support/SLA;
- migration scope and customer responsibilities;
- timeline with customer dependencies;
- payment milestones;
- IP/license terms;
- data ownership, export, retention, and exit;
- payroll compliance boundary;
- change-request rate;
- proposal expiry date, ideally 14 days.

### 7.5 Contract clauses to include

Get Egyptian legal/tax advice before using templates commercially. At minimum, cover:

- scope and acceptance criteria;
- fees, taxes, FX, late payment, suspension for non-payment;
- customer data ownership and Bishoy's processor role;
- confidentiality and security controls;
- subcontractors/hosting providers;
- IP/license and source-code rights;
- warranty period and defect definition;
- support hours/SLA and exclusions;
- liability cap and exclusion of indirect/payroll losses;
- termination, data export window, deletion after exit;
- non-solicitation/confidentiality where appropriate;
- governing law and dispute process.

### 7.6 Data migration

Included migration should be bounded:

- Provide CSV templates for employees, departments, leave balances, salary components, and opening balances.
- Customer cleans and approves data; Bishoy imports and reports errors.
- One test import + one production import included.
- Historical payroll/attendance migration quoted separately by years/records.
- Reconcile headcount, department totals, leave balances, and one sample payroll run before go-live.
- Never accept passwords or unnecessary ID/bank documents through chat/email; use secure upload.

### 7.7 Onboarding

1. Kickoff: roles, policies, payroll calendar, approval chains.
2. Configure company, branches, departments, leave types, shifts, payroll components.
3. Import employees and balances.
4. Train HR admins first, managers second, employees last.
5. Parallel payroll run for one cycle where payroll is in scope.
6. Go-live checklist: backups, monitoring, admin MFA, support channel, escalation contacts.
7. 14-day hypercare for defects; new requests go to change log.

---

## 8. Marketing channels and positioning

### 8.1 Ideal customer profile

Start narrow:

- 20–200 employees.
- Egypt, Saudi Arabia, UAE, Jordan, or Arabic-speaking teams abroad.
- Currently using spreadsheets, WhatsApp approvals, or a basic attendance tool.
- Needs Arabic/English, leave/attendance/payroll structure, and faster implementation.
- Has an HR/admin owner who can make decisions.

Avoid initially:

- Enterprises requiring SAP/Workday-level governance.
- Companies needing certified payroll compliance in multiple countries on day one.
- Customers who want source code cheaply.
- Customers with no internal owner for policies/data.

### 8.2 Channels ranked

| Rank | Channel | Motion | Cost **(estimate)** |
|---:|---|---|---:|
| 1 | Warm network / referrals | Ask founders, HR managers, accountants, IT consultants for introductions | Time only |
| 2 | LinkedIn organic + direct outreach | Arabic/English posts showing workflows; discreet outreach to HR/ops managers | Time only |
| 3 | Upwork Project Catalog + targeted proposals | Sell custom deployment packages; use demo and fixed scope | Connects/fees; no Connect buying unless ROI is proven |
| 4 | Partnerships | Accountants, payroll consultants, HR consultants, biometric vendors, IT service firms | Referral fee 10–15% of setup **(estimate)** |
| 5 | Arabic content/SEO | Guides on leave policy, payroll components, attendance, HR spreadsheets vs HRMS | Time only |
| 6 | Product directories / review sites | List only after real customers and support process exist | Time; avoid paid listings early |
| 7 | Paid ads | Test only after landing page conversion and demo booking are proven | Small test budget; do not start here |

### 8.3 LinkedIn positioning

Bishoy's LinkedIn must remain discreet about job searching and must not imply Altibbi endorsement. Position PeopleOps as a product/building-in-public and engineering capability, not as a desperate sales pitch.

Content pillars:

- “How approval chains should work in a 50-person company.”
- “Payroll components HR and engineering must agree on before automation.”
- “Arabic RTL HR software: weekend, leave, and payslip details global tools miss.”
- Short demo clips: leave approval, onboarding checklist, payroll run.
- Build notes: tenant isolation, audit logs, backup/restore, RBAC.

Outreach script shape:

> I built an Arabic/English HRMS foundation for SMB teams and I'm opening two paid pilot deployments this quarter. It covers attendance, leave, onboarding, configurable payroll, performance, and documents, tailored to your approval flow. If spreadsheets/WhatsApp approvals are becoming painful, I can show a 20-minute demo and map phase 1. No pressure if timing is wrong.

Do not spam. Personalize by company size, hiring activity, branch expansion, or HR role hiring.

### 8.4 Upwork positioning

Headline:

> **I build tailored Arabic/English HRMS platforms for SMB & MENA teams**

Project Catalog packages should mirror Offer A, with clear exclusions:

- Launch deployment.
- Growth deployment.
- Scale/custom HRMS.

Proposal rules:

- Lead with the customer's module/pain, not a generic bio.
- Mention working demo and Arabic/RTL.
- Ask employee count + payroll country.
- State production auth/database and migration scope.
- Price for Upwork's 0–15% fee.
- Do not promise country payroll compliance or biometric integration unless scoped and priced.

---

## 9. 30-60-90 day plan

### Days 1–30 — Make it sellable and get pilot conversations

**Product**

- Production auth, PostgreSQL schema, tenant isolation, RBAC tests.
- Private file storage, email invites/password reset, audit log hardening.
- Backup/restore drill and monitoring/spend alerts.
- Demo tenant with realistic Arabic/English seed data.
- One-page offer sheet and 3-minute demo video.

**Sales**

- Build list of 50 target companies/contacts.
- Publish 6–8 LinkedIn posts/demo clips.
- Create/update Upwork Project Catalog offer.
- Reach out to 30 warm/qualified contacts.
- Goal: 10 discovery calls, 3 paid discoveries or pilot proposals.

**Operations**

- Contract/proposal template reviewed.
- Payment route decided per customer type.
- Support inbox/channel and response-time rules.

### Days 31–60 — Close and deliver first paid deployment

**Product**

- Deliver first custom deployment.
- Add only features paid for by the pilot or required for production safety.
- Payroll parallel-run checklist if payroll is in scope.
- Migration templates and admin training guide.

**Sales**

- Turn pilot into case study/testimonial with permission.
- Partner outreach to 10 accountants/HR consultants/IT firms.
- Publish comparison content: spreadsheets vs HRMS; ZenHR vs tailored deployment; SAP vs SMB implementation.
- Goal: 1–2 paying deployments, 5 qualified proposals.

**Operations**

- Track support hours per customer.
- Measure hosting cost per tenant.
- Refine setup price if delivery/support exceeds estimate.

### Days 61–90 — Productize managed SaaS carefully

**Product**

- Multi-tenant admin, billing status, tenant suspension/export, usage caps.
- Paddle checkout if approved; otherwise invoice-based annual billing.
- Status page, incident template, restore drill repeated.
- Country payroll pack only for the country with paying demand.

**Sales**

- Offer managed SaaS to small companies that cannot fund custom deployment.
- Webinar/demo session for HR managers with a partner.
- Referral offer for existing customers/partners.
- Goal: 3 paying customers total or clear evidence to keep focus on custom deployments.

**Decision gate at day 90**

Continue SaaS only if:

- at least 3 paying customers;
- support load fits Bishoy's 4 hours/day alongside employment;
- gross margin after support labor is positive;
- no unresolved payroll/data-security incidents;
- customers renew or expand.

Otherwise, keep PeopleOps as a high-ticket custom deployment asset.

---

## 10. Risks and compliance

### 10.1 Product and delivery risks

| Risk | Impact | Mitigation |
|---|---|---|
| Demo mistaken for production SaaS | Refunds, reputation damage | Honest scope, paid discovery, acceptance criteria |
| Payroll calculation errors | Employee trust/legal exposure | Customer-approved components, parallel run, test cases, liability cap |
| Tenant data leak | Severe reputational/legal harm | Server-side tenant isolation, tests, least privilege, audit logs |
| Support overload | Burns Bishoy's limited hours | Minimums, included hours, care plans, change requests |
| Source-code leakage | Competitor creation | High license price, private repo, license restrictions |
| Hosting bill surprise | Margin loss | Spend alerts, caps, customer-paid dedicated hosting |
| Vendor lock-in | Migration pain | Postgres, S3-compatible storage, export tools |
| Key-person risk | Customers fear Bishoy availability | Documentation, backups, customer-owned accounts for custom deployments, exit export |

### 10.2 Egypt data protection

Egypt's Personal Data Protection Law No. 151 of 2020 regulates electronically processed personal data and cross-border transfers. December 2026 legal summaries state that transferring, storing, or sharing personal data outside Egypt generally requires an adequately protected destination and a licence/permit from the Personal Data Protection Center, with narrow exceptions. HR data can include sensitive categories such as health, biometric, financial, and children's data in some contexts. This is not legal advice; Bishoy should obtain Egyptian counsel before hosting Egyptian employee data abroad or marketing compliance. Sources checked 30 Dec 2026: [Egypt cross-border transfer guide](https://ellaithy.co/en/insights/egypt-cross-border-data-transfer), [Egypt PDPL transfer checklist](https://broadrouter.com/blog/egypt-data-protection-law-llm-api/).

Practical implications:

- Ask Egyptian customers where data may be hosted.
- Prefer customer-owned accounts and documented sub-processors.
- Do not promise “PDPL compliant” without legal review.
- Minimize ID, bank, health, and biometric data collection.
- Define retention/deletion and breach-notification responsibilities in contract.

### 10.3 Saudi PDPL and Gulf customers

Saudi PDPL Article 29 and SDAIA's transfer regulation allow cross-border transfers only for permitted purposes and with adequate protection or appropriate safeguards such as SCCs, binding common rules, or accreditation, plus risk assessment where required. Sources checked 30 Dec 2026: [Saudi PDPL transfer guide](https://waqisec.com/en/guides/pdpl-cross-border-transfer/), [Saudi transfer regulation summary](https://www.wadiraksa.com/instrument/transfer-regulation).

Practical implications:

- For Saudi customers, discuss data residency and transfer safeguards before choosing EU/US hosting.
- Do not claim GOSI/WPS/Mudad/Muqeem compliance until integrations and payroll rules are implemented and tested.
- Price legal/compliance review into Scale deployments.

### 10.4 Tax, invoicing, and business status

- Confirm Egyptian tax registration, VAT treatment, e-invoicing, and foreign-income reporting with an accountant.
- Paddle as merchant of record helps with customer VAT/sales tax on software sales; it does not replace Bishoy's own income-tax obligations.
- Local gateways require merchant onboarding and proper invoicing.
- Keep contracts, invoices, payment receipts, and source-of-funds documents organized for bank/Payoneer reviews.

### 10.5 Employment/conflict risk

Bishoy is employed and job-searching discreetly. Before selling publicly:

- Check employment contract for IP, moonlighting, non-compete, and conflict rules.
- Do not use employer time, devices, data, customers, or confidential information.
- Do not imply employer endorsement.
- Keep LinkedIn positioning professional and product-focused.

---

## 11. Final pricing card

### Public-facing summary

| Offer | Price | Monthly | Hosting paid by |
|---|---:|---:|---|
| Custom Launch deployment | $2,900 setup | Optional care from $149/month | Customer |
| Custom Growth deployment | $4,800 setup | Optional care from $299/month | Customer |
| Custom Scale deployment | $7,500+ setup | Care from $299–$599/month | Customer |
| Managed Core SaaS | $750 setup | $4/employee/month, $99 minimum | Bishoy, capped |
| Managed Growth SaaS | $1,500 setup | $6/employee/month, $179 minimum | Bishoy, capped |
| Managed Plus SaaS | $2,500 setup | $8/employee/month, $349 minimum | Bishoy, capped |
| Internal source license | $12,000 | Maintenance 20%/year | Licensee |
| Agency white-label license | $25,000 | Maintenance 20%/year | Licensee |

**Recommended first sale:** one Growth custom deployment at $4,800, customer-owned hosting, $299/month care plan after go-live, paid discovery credited toward setup. That is the cleanest path to revenue without pretending PeopleOps is already a mature SaaS.

---

## 12. Sources

Checked 30 December 2026 unless a different check date is stated in the text.

### Hosting, database, auth, storage, email, monitoring

- Vercel pricing: https://vercel.com/pricing
- Vercel Pro plan update, Dec 2026: https://vercel.com/blog/new-pro-pricing-plan
- Neon plans: https://neon.com/docs/introduction/plans
- Supabase billing FAQ: https://supabase.com/docs/guides/platform/billing-faq
- Supabase storage pricing: https://supabase.com/docs/guides/storage/pricing
- Railway pricing summary checked 16 Dec 2026: https://shipyardmcp.com/blog/railway-pricing-for-a-small-saas
- Render pricing summary checked 25 Dec 2026: https://tray.ai/blog/render-pricing/
- Hetzner pricing/availability summary checked 24 Dec 2026: https://devopsfirm.com/blog/hetzner-review/
- Clerk vs Auth.js checked 17 Dec 2026: https://socketjournal.com/clerk-vs-authjs/
- Clerk pricing summary checked 24 Dec 2026: https://shipyardmcp.com/blog/clerk-pricing-monthly-active-users
- Cloudflare R2 pricing: https://developers.cloudflare.com/r2/pricing/
- Resend pricing: https://resend.com/pricing
- Sentry pricing: https://sentry.io/pricing/?
- Better Stack pricing summary checked 29 Dec 2026: https://airadarpack.com/teardowns/better-stack-checkly-uptimerobot-competitor-teardown

### Payments

- Stripe availability in Egypt, checked Dec 2026: https://incandout.com/from/egypt/stripe/
- Stripe availability in Egypt, Kashier guide checked 20 Dec 2026: https://www.kashier.io/blog/is-stripe-available-in-egypt
- Paddle/Lemon Squeezy for Egypt sellers, provider pages checked 20 Dec 2026: https://foundlie.com/blog/paddle-and-lemon-squeezy-for-sellers-in-egypt
- Paddle pricing summary checked Dec 2026: https://adlega.com/compare/paddle-pricing/
- Lemon Squeezy pricing/shutdown summary checked 12 Dec 2026: https://goodpay.dev/articles/lemon-squeezy-pricing/
- Payoneer pricing, page last updated 1 Jan 2026: https://www.payoneer.com/pricing/
- Payoneer Egypt fees summary checked Dec 2026: https://foundlie.com/blog/payoneer-fees
- Egypt payment gateways summary reviewed Nov 2026: https://startupik.com/payment-gateways-for-startups-in-egypt/
- Egypt payment gateway fees checked 26 Nov 2026: https://novaroids.com/en/blogs/payment-gateway-egypt
- Upwork freelancer pricing: https://www.upwork.com/pricing/freelancer

### Competitors and compliance

- ZenHR FAQ: https://www.zenhr.com/en/faqs
- ZenHR bundle/add-on summary checked 28 Dec 2026: https://beoblo.ai/sa/en/compare/beoblo-vs-zenhr/
- SAP SuccessFactors pricing guide, Dec 2026: https://www.pin.com/blog/sap-successfactors-pricing/
- SAP SuccessFactors review updated 14 Dec 2026: https://www.hr.software/reviews/sap-successfactors
- Egypt cross-border data transfer guide, Nov 2026: https://ellaithy.co/en/insights/egypt-cross-border-data-transfer
- Egypt PDPL transfer checklist, Dec 2026: https://broadrouter.com/blog/egypt-data-protection-law-llm-api/
- Saudi PDPL cross-border transfer guide reviewed 1 Oct 2026: https://waqisec.com/en/guides/pdpl-cross-border-transfer/
- Saudi transfer regulation summary verified 20 Oct 2026: https://www.wadiraksa.com/instrument/transfer-regulation

## Wow bundle positioning update — 30 December 2026

The demo now leads with outcomes a buyer can understand in two minutes, not only module coverage:

1. **Employee Mobile PWA** — passkey-style unlock, QR/GPS attendance, leave/payslip/documents and offline queue.
2. **Smart Attendance** — managers review anomalies (outside geofence, new/shared device, missing punches) instead of raw punch lists.
3. **Payroll trust** — Confidence Center plus a Simulator that shows employee net and employer cost before any live change.
4. **Egypt/KSA operations** — compliance calendar for contracts, probation, iqama/work permits, social insurance and WPS checks.
5. **People experience** — 30-day onboarding journey, shift-swap marketplace, anonymous pulse with small-group suppression, employee life timeline and searchable document vault.

**Sales honesty:** biometric/passkey unlock, QR/GPS readings and e-sign are simulators in the demo. Sell them as scoped production integrations (WebAuthn, device enrollment, rotating QR/anti-spoofing, biometric terminals, encrypted document storage and approved e-signature provider), not as already-live compliance. Pulse/retention outputs are supportive aggregate signals, never individual predictions. Compliance items are configurable operational reminders, not legal advice.

**Demo order for prospects:** Mobile unlock → QR/GPS clock-in → Smart Attendance anomaly → Arabic Copilot → Payroll Confidence/Simulator → Compliance deadline → Pulse/Vault search → tenant + Arabic RTL switch.
