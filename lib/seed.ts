export type Row = Record<string, any>;
export type DB = Record<string, Row[]> & { settings: Row[] };

const emp = (id: string, name: string, role: string, dept: string, manager: string, salary: number, status = "Active", location = "Cairo", type = "Full-time"): Row => ({
  id, name, role, dept, manager, salary, allowances: Math.round(salary * .12), overtime: 0, bonus: 0, deductions: 0,
  email: name.toLowerCase().replaceAll(" ", ".") + "@novatech.example", phone: "+20 100 000 " + id.slice(-4),
  iban: "EG" + id.slice(-3).padStart(27, "0"), previousSalary: salary,
  status, location, type, joined: "2023-03-12", leaveBalance: 14, performance: 4.2, country: location === "Riyadh" ? "Saudi Arabia" : location === "Dubai" ? "UAE" : "Egypt", contractEnd: "2027-03-11", probationEnd: status === "Probation" ? "2027-02-15" : "2023-06-11", lastRaise: "2025-04-01", monthsSinceRaise: 20, absenceDays: 2, skills: ["Communication", "Teamwork"],
});

export function seedDB(company = "NovaTech", scale = 1): DB {
  const employees = [
    emp("EMP-001", "Layla Hassan", "Chief Executive Officer", "Executive", "—", 9500 * scale),
    emp("EMP-002", "Omar Adel", "Head of Engineering", "Engineering", "Layla Hassan", 7200 * scale),
    emp("EMP-003", "Sara Nabil", "Senior Frontend Engineer", "Engineering", "Omar Adel", 4800 * scale),
    emp("EMP-004", "Karim Samy", "Backend Engineer", "Engineering", "Omar Adel", 4300 * scale),
    emp("EMP-005", "Mona Fathy", "People Manager", "People", "Layla Hassan", 5200 * scale),
    emp("EMP-006", "Youssef Ali", "Talent Acquisition Lead", "People", "Mona Fathy", 3900 * scale),
    emp("EMP-007", "Nour ElDin", "Product Manager", "Product", "Layla Hassan", 5600 * scale, "Active", "Dubai"),
    emp("EMP-008", "Hana Mostafa", "UX Designer", "Product", "Nour ElDin", 4100 * scale, "Remote", "Alexandria", "Remote"),
    emp("EMP-009", "Ahmed Zaki", "Finance Manager", "Finance", "Layla Hassan", 5400 * scale),
    emp("EMP-010", "Dina Khalil", "Accountant", "Finance", "Ahmed Zaki", 3300 * scale),
    emp("EMP-011", "Tarek Aziz", "Sales Lead", "Sales", "Layla Hassan", 4700 * scale, "Active", "Riyadh"),
    emp("EMP-012", "Rana Wael", "Customer Success Specialist", "Sales", "Tarek Aziz", 3100 * scale, "Probation", "Cairo"),
  ];
  employees[2].overtime = 240; employees[2].previousSalary = Math.round(employees[2].salary / 1.18); // demo: salary-change check
  employees[3].bonus = 400; employees[3].iban = ""; // demo: missing-bank check
  employees[10].bonus = 650; employees[10].overtime = Math.round(employees[10].salary * 0.24); // demo: overtime-spike check
  employees[9].deductions = Math.round(employees[9].salary * 1.08); // demo: negative-net check
  employees[2].absenceDays = 6; employees[2].skills = ["React", "TypeScript", "Design systems"];
  employees[3].skills = ["Node.js", "APIs", "PostgreSQL"]; employees[10].absenceDays = 5; employees[10].monthsSinceRaise = 24;
  employees[11].joined = "2026-11-16"; employees[11].absenceDays = 1; employees[11].monthsSinceRaise = 0;
  return {
    employees,
    departments: [
      { id: "DEP-1", name: "Executive", head: "Layla Hassan", budget: 420000, location: "Cairo HQ" },
      { id: "DEP-2", name: "Engineering", head: "Omar Adel", budget: 980000, location: "Cairo HQ" },
      { id: "DEP-3", name: "People", head: "Mona Fathy", budget: 310000, location: "Cairo HQ" },
      { id: "DEP-4", name: "Product", head: "Nour ElDin", budget: 520000, location: "Dubai" },
      { id: "DEP-5", name: "Finance", head: "Ahmed Zaki", budget: 360000, location: "Cairo HQ" },
      { id: "DEP-6", name: "Sales", head: "Tarek Aziz", budget: 610000, location: "Riyadh" },
    ],
    jobs: [
      { id: "JOB-101", title: "Senior React Engineer", dept: "Engineering", location: "Cairo · Hybrid", type: "Full-time", status: "Open", applicants: 48 },
      { id: "JOB-102", title: "People Operations Specialist", dept: "People", location: "Cairo", type: "Full-time", status: "Open", applicants: 31 },
      { id: "JOB-103", title: "B2B Account Executive", dept: "Sales", location: "Riyadh", type: "Full-time", status: "Interviewing", applicants: 26 },
    ],
    candidates: [
      { id: "CAN-1", name: "Mariam Adel", job: "Senior React Engineer", stage: "Applied", score: 82, source: "LinkedIn", email: "mariam@example.com" },
      { id: "CAN-2", name: "Mostafa Kamel", job: "Senior React Engineer", stage: "Screening", score: 88, source: "Referral", email: "mostafa@example.com" },
      { id: "CAN-3", name: "Farida Samir", job: "People Operations Specialist", stage: "Interview", score: 91, source: "Company site", email: "farida@example.com" },
      { id: "CAN-4", name: "Ali Mansour", job: "B2B Account Executive", stage: "Interview", score: 79, source: "LinkedIn", email: "ali@example.com" },
      { id: "CAN-5", name: "Salma Reda", job: "Senior React Engineer", stage: "Offer", score: 94, source: "Referral", email: "salma@example.com" },
      { id: "CAN-6", name: "Hossam Fikry", job: "B2B Account Executive", stage: "Hired", score: 90, source: "Agency", email: "hossam@example.com" },
    ],
    lifecycle: [
      { id: "LC-1", employee: "Rana Wael", kind: "Onboarding", owner: "Mona Fathy", due: "2027-01-05", status: "In progress", tasks: [{ label: "Contract signed", done: true }, { label: "Laptop provisioned", done: true }, { label: "Buddy assigned", done: true }, { label: "30-day goals agreed", done: false }] },
      { id: "LC-2", employee: "Salma Reda", kind: "Onboarding", owner: "Youssef Ali", due: "2027-01-12", status: "Not started", tasks: [{ label: "Offer accepted", done: true }, { label: "Documents collected", done: false }, { label: "IT accounts created", done: false }, { label: "First-week schedule sent", done: false }] },
      { id: "LC-3", employee: "Contractor — Design", kind: "Offboarding", owner: "Nour ElDin", due: "2026-12-31", status: "In progress", tasks: [{ label: "Handover document", done: true }, { label: "Access revoked", done: false }, { label: "Asset returned", done: false }] },
    ],
    attendance: employees.slice(0, 8).map((e, i) => ({ id: `ATT-${i + 1}`, employee: e.name, date: "2026-12-29", checkIn: i === 3 ? "09:24" : "08:5" + i, checkOut: i === 2 ? "" : "17:1" + i, status: i === 3 ? "Late" : i === 2 ? "Working" : "Present", shift: "Day · 09:00–17:00" })),
    shifts: [
      { id: "SH-1", name: "Day", time: "09:00–17:00", days: "Sun–Thu", employees: 9 },
      { id: "SH-2", name: "Support", time: "12:00–20:00", days: "Sun–Thu", employees: 2 },
      { id: "SH-3", name: "Remote flexible", time: "Core 11:00–15:00", days: "Sun–Thu", employees: 1 },
    ],
    timesheets: [
      { id: "TS-1", employee: "Sara Nabil", week: "28 Dec – 1 Jan", hours: 38.5, overtime: 2, status: "Submitted" },
      { id: "TS-2", employee: "Karim Samy", week: "28 Dec – 1 Jan", hours: 40, overtime: 0, status: "Approved" },
      { id: "TS-3", employee: "Rana Wael", week: "28 Dec – 1 Jan", hours: 36, overtime: 0, status: "Draft" },
    ],
    leave: [
      { id: "LV-1", employee: "Sara Nabil", type: "Annual", start: "2027-01-04", end: "2027-01-07", days: 4, status: "Pending", reason: "Family trip" },
      { id: "LV-2", employee: "Ahmed Zaki", type: "Annual", start: "2027-01-11", end: "2027-01-14", days: 4, status: "Approved", reason: "Personal" },
      { id: "LV-3", employee: "Hana Mostafa", type: "Sick", start: "2026-12-28", end: "2026-12-29", days: 2, status: "Approved", reason: "Medical certificate attached" },
      { id: "LV-4", employee: "Tarek Aziz", type: "Unpaid", start: "2027-02-01", end: "2027-02-04", days: 4, status: "Pending", reason: "Personal" },
    ],
    payrollComponents: [
      { id: "PC-1", name: "Base salary", kind: "Earning", formula: "Contract salary", taxable: "Yes" },
      { id: "PC-2", name: "Transport & housing allowance", kind: "Earning", formula: "12% of base (demo)", taxable: "Yes" },
      { id: "PC-3", name: "Overtime", kind: "Earning", formula: "Approved hours × rate", taxable: "Yes" },
      { id: "PC-4", name: "Income tax", kind: "Deduction", formula: "Configurable % (demo 10%)", taxable: "—" },
      { id: "PC-5", name: "Social insurance", kind: "Deduction", formula: "Configurable % (demo 7%)", taxable: "—" },
    ],
    payrollRuns: [{ id: "PR-2026-11", period: "November 2026", status: "Paid", employees: 12, gross: 61240, net: 50880, date: "2026-11-28" }],
    payslips: [
      { id: "SLIP-DEMO-1", employee: "Sara Nabil", dept: "Engineering", period: "December 2026", base: employees[2].salary, allowances: employees[2].allowances, overtime: 240, bonus: 0, gross: employees[2].salary + employees[2].allowances + 240, tax: 562, social: 336, other: 0, deductions: 898, net: employees[2].salary + employees[2].allowances - 658 },
      { id: "SLIP-DEMO-2", employee: "Sara Nabil", dept: "Engineering", period: "December 2026", base: employees[2].salary, allowances: employees[2].allowances, overtime: 240, bonus: 0, gross: employees[2].salary + employees[2].allowances + 240, tax: 562, social: 336, other: 0, deductions: 898, net: employees[2].salary + employees[2].allowances - 658 },
    ],
    goals: [
      { id: "G-1", employee: "Sara Nabil", goal: "Ship design-system v2", progress: 78, due: "2027-03-31", status: "On track" },
      { id: "G-2", employee: "Youssef Ali", goal: "Reduce time-to-hire to 28 days", progress: 64, due: "2027-03-31", status: "On track" },
      { id: "G-3", employee: "Tarek Aziz", goal: "Grow KSA pipeline by 25%", progress: 52, due: "2027-03-31", status: "At risk" },
      { id: "G-4", employee: "Mona Fathy", goal: "Launch manager enablement program", progress: 86, due: "2027-02-28", status: "On track" },
    ],
    reviews: [
      { id: "RV-1", employee: "Sara Nabil", cycle: "2026 Annual", reviewer: "Omar Adel", rating: 4.6, status: "Manager review" },
      { id: "RV-2", employee: "Karim Samy", cycle: "2026 Annual", reviewer: "Omar Adel", rating: 4.1, status: "Self review" },
      { id: "RV-3", employee: "Hana Mostafa", cycle: "2026 Annual", reviewer: "Nour ElDin", rating: 4.4, status: "360 feedback" },
    ],
    courses: [
      { id: "CRS-1", title: "People Management Essentials", category: "Leadership", lessons: 18, enrolled: 7, progress: 62, status: "Published" },
      { id: "CRS-2", title: "Secure Coding for Web Teams", category: "Engineering", lessons: 24, enrolled: 5, progress: 44, status: "Published" },
      { id: "CRS-3", title: "Customer Discovery Masterclass", category: "Product", lessons: 12, enrolled: 4, progress: 80, status: "Published" },
      { id: "CRS-4", title: "Workplace Safety & Wellbeing", category: "Compliance", lessons: 6, enrolled: 12, progress: 92, status: "Mandatory" },
    ],
    assets: [
      { id: "AST-001", name: "MacBook Pro 14\"", category: "Laptop", assignedTo: "Sara Nabil", status: "Assigned", serial: "MBP-8841" },
      { id: "AST-002", name: "Dell XPS 15", category: "Laptop", assignedTo: "Karim Samy", status: "Assigned", serial: "XPS-2210" },
      { id: "AST-003", name: "iPhone 16", category: "Phone", assignedTo: "Tarek Aziz", status: "Assigned", serial: "IPH-5519" },
      { id: "AST-004", name: "MacBook Air 13\"", category: "Laptop", assignedTo: "—", status: "Available", serial: "MBA-3092" },
      { id: "AST-005", name: "Access card", category: "Access", assignedTo: "Rana Wael", status: "Assigned", serial: "CARD-118" },
    ],
    provisioning: [
      { id: "IT-1", employee: "Salma Reda", app: "Google Workspace", status: "Pending", owner: "IT" },
      { id: "IT-2", employee: "Salma Reda", app: "GitHub + Slack", status: "Pending", owner: "IT" },
      { id: "IT-3", employee: "Rana Wael", app: "CRM", status: "Provisioned", owner: "IT" },
    ],
    expenses: [
      { id: "EXP-1", employee: "Tarek Aziz", category: "Travel", amount: 420, date: "2026-12-22", status: "Pending", note: "Client visit — Riyadh" },
      { id: "EXP-2", employee: "Hana Mostafa", category: "Software", amount: 89, date: "2026-12-20", status: "Approved", note: "Design tool seat" },
      { id: "EXP-3", employee: "Omar Adel", category: "Training", amount: 650, date: "2026-12-18", status: "Paid", note: "Architecture workshop" },
    ],
    tickets: [
      { id: "HD-101", requester: "Dina Khalil", subject: "Payslip address update", category: "Payroll", priority: "Medium", status: "Open", owner: "People" },
      { id: "HD-102", requester: "Karim Samy", subject: "VPN access for new laptop", category: "IT", priority: "High", status: "In progress", owner: "IT" },
      { id: "HD-103", requester: "Rana Wael", subject: "Leave balance question", category: "People", priority: "Low", status: "Resolved", owner: "People" },
    ],
    announcements: [
      { id: "ANN-1", title: "Q1 planning week starts 4 January", audience: "All employees", date: "2026-12-29", author: "Layla Hassan" },
      { id: "ANN-2", title: "New hybrid-work policy published", audience: "All employees", date: "2026-12-24", author: "Mona Fathy" },
      { id: "ANN-3", title: "Engineering demo day — Friday", audience: "Engineering", date: "2026-12-23", author: "Omar Adel" },
    ],
    documents: [
      { id: "DOC-1", title: "Employee Handbook 2026", category: "Policy", version: "v3.2", updated: "2026-12-01", visibility: "All", owner: "People", status: "Published", signature: "Acknowledged", content: "Working hours, leave, conduct, hybrid work and escalation paths." },
      { id: "DOC-2", title: "Hybrid Work Policy", category: "Policy", version: "v1.4", updated: "2026-12-24", visibility: "All" },
      { id: "DOC-3", title: "Payroll Calendar 2027", category: "Finance", version: "v1.0", updated: "2026-12-15", visibility: "Managers" },
      { id: "DOC-4", title: "Code of Conduct", category: "Compliance", version: "v2.1", updated: "2026-11-20", visibility: "All" },
      { id: "DOC-5", title: "Passport — Karim Samy", category: "Employee document", version: "—", updated: "2026-12-10", visibility: "HR only", employee: "Karim Samy", expiryDate: "2027-01-18", owner: "People", status: "Renewal due", signature: "Verified", content: "Passport copy for travel and payroll identity verification." },
      { id: "DOC-6", title: "Work permit — Tarek Aziz", category: "Employee document", version: "—", updated: "2026-12-12", visibility: "HR only", employee: "Tarek Aziz", expiryDate: "2027-02-08", owner: "People", status: "Renewal due", signature: "Verified", content: "Saudi work permit and iqama renewal evidence." },
      { id: "DOC-7", title: "Professional certificate — Dina Khalil", category: "Employee document", version: "—", updated: "2026-12-15", visibility: "HR only", employee: "Dina Khalil", expiryDate: "2027-03-01" },
    ],

    employeeEvents: [
      { id: "EV-1", employee: "Sara Nabil", date: "2025-04-01", type: "Compensation", title: "Salary increase approved", detail: "Annual review cycle · Finance approved" },
      { id: "EV-2", employee: "Sara Nabil", date: "2026-09-14", type: "Promotion", title: "Promoted to Senior Frontend Engineer", detail: "Engineering ladder · Omar Adel" },
      { id: "EV-3", employee: "Rana Wael", date: "2026-11-16", type: "Joined", title: "Joined Customer Success", detail: "Probation ends 2027-02-15" },
      { id: "EV-4", employee: "Tarek Aziz", date: "2026-12-12", type: "Document", title: "Saudi work permit verified", detail: "Renewal due 2027-02-08" },
    ],
    attendanceEvents: [
      { id: "AE-1", employee: "Sara Nabil", method: "QR + geofence", location: "Cairo HQ", distanceMeters: 42, insideGeofence: true, device: "iPhone 15", deviceTrust: "Trusted", time: "08:52", offline: false },
      { id: "AE-2", employee: "Karim Samy", method: "GPS", location: "Cairo HQ", distanceMeters: 940, insideGeofence: false, device: "Pixel 8", deviceTrust: "New device", time: "09:24", offline: false },
      { id: "AE-3", employee: "Hana Mostafa", method: "Passkey + GPS", location: "Alexandria remote hub", distanceMeters: 65, insideGeofence: true, device: "MacBook Air", deviceTrust: "Trusted", time: "09:01", offline: true },
      { id: "AE-4", employee: "Rana Wael", method: "QR", location: "Cairo HQ", distanceMeters: 18, insideGeofence: true, device: "Shared tablet", deviceTrust: "Shared", sharedDevice: true, time: "08:58", offline: false },
    ],
    mobileDevices: [
      { id: "MD-1", employee: "Sara Nabil", device: "iPhone 15", auth: "Face ID passkey", status: "Trusted", lastSeen: "Today 08:52" },
      { id: "MD-2", employee: "Karim Samy", device: "Pixel 8", auth: "Fingerprint passkey", status: "New device", lastSeen: "Today 09:24" },
    ],
    offlineQueue: [
      { id: "OFF-1", employee: "Sara Nabil", action: "Expense receipt photo", created: "2026-12-30 08:40", status: "Queued" },
    ],
    complianceItems: [
      { id: "CMP-1", title: "Renew Karim Samy passport copy", country: "Egypt", category: "Employee document", employee: "Karim Samy", owner: "Mona Fathy", due: "2027-01-18", status: "Open", action: "Request renewed copy and verify identity" },
      { id: "CMP-2", title: "Rana Wael probation decision", country: "Egypt", category: "Probation", employee: "Rana Wael", owner: "Tarek Aziz", due: "2027-02-15", status: "Open", action: "Manager review + HR confirmation letter" },
      { id: "CMP-3", title: "Tarek Aziz iqama / work permit renewal", country: "Saudi Arabia", category: "Work authorization", employee: "Tarek Aziz", owner: "Mona Fathy", due: "2027-02-08", status: "Open", action: "Start Muqeem renewal and confirm fees" },
      { id: "CMP-4", title: "Egypt social insurance monthly filing", country: "Egypt", category: "Government filing", employee: "Company", owner: "Ahmed Zaki", due: "2027-01-15", status: "Open", action: "Reconcile payroll joiners/leavers before filing" },
      { id: "CMP-5", title: "KSA WPS payroll file check", country: "Saudi Arabia", category: "Payroll", employee: "Riyadh team", owner: "Ahmed Zaki", due: "2027-01-28", status: "Open", action: "Validate IBANs and salary file before bank upload" },
      { id: "CMP-6", title: "Annual contracts renewal review", country: "Egypt", category: "Contract", employee: "Engineering", owner: "Mona Fathy", due: "2027-03-11", status: "Scheduled", action: "Review renewals, notice periods and salary bands" },
    ],
    shiftSwaps: [
      { id: "SWAP-1", employee: "Sara Nabil", shift: "Support · Thu 12:00–20:00", date: "2027-01-07", location: "Cairo", reason: "Family commitment", status: "Open", candidate: "" },
      { id: "SWAP-2", employee: "Rana Wael", shift: "Day · Sun 09:00–17:00", date: "2027-01-10", location: "Cairo", reason: "University exam", status: "Manager review", candidate: "Dina Khalil" },
    ],
    onboardingJourneys: [
      { id: "ONB-1", employee: "Rana Wael", role: "Customer Success Specialist", buddy: "Dina Khalil", start: "2026-11-16", status: "In progress", tasks: [
        { label: "Contract and bank details", owner: "HR", day: 1, done: true }, { label: "Laptop, email and CRM access", owner: "IT", day: 1, done: true },
        { label: "Buddy intro and team tour", owner: "Manager", day: 2, done: true }, { label: "Product training path", owner: "Learning", day: 7, done: true },
        { label: "First customer calls shadowed", owner: "Manager", day: 14, done: false }, { label: "30-day goals and probation check-in", owner: "Manager", day: 30, done: false },
      ] },
      { id: "ONB-2", employee: "Salma Reda", role: "Senior React Engineer", buddy: "Sara Nabil", start: "2027-01-12", status: "Not started", tasks: [
        { label: "Offer and documents", owner: "HR", day: -7, done: true }, { label: "Laptop and GitHub/Slack access", owner: "IT", day: 1, done: false },
        { label: "Architecture walkthrough", owner: "Manager", day: 3, done: false }, { label: "First ticket with buddy review", owner: "Buddy", day: 7, done: false },
        { label: "30-day impact review", owner: "Manager", day: 30, done: false },
      ] },
    ],
    pulseResponses: [
      ...Array.from({ length: 6 }, (_, i) => ({ id: `PULSE-ENG-${i + 1}`, dept: "Engineering", energy: [4,4,3,5,4,3][i], belonging: [5,4,4,5,4,4][i], workload: [3,4,4,2,3,5][i], managerSupport: [5,4,4,5,3,4][i] })),
      ...Array.from({ length: 5 }, (_, i) => ({ id: `PULSE-PPL-${i + 1}`, dept: "People", energy: [5,4,4,3,4][i], belonging: [5,5,4,4,4][i], workload: [2,3,3,4,3][i], managerSupport: [5,5,4,4,5][i] })),
      { id: "PULSE-SALES-1", dept: "Sales", energy: 2, belonging: 3, workload: 5, managerSupport: 3 },
      { id: "PULSE-SALES-2", dept: "Sales", energy: 3, belonging: 3, workload: 4, managerSupport: 3 },
    ],
    vaultDocuments: [
      { id: "VAULT-1", title: "عقد عمل — Sara Nabil", category: "Contract", employee: "Sara Nabil", owner: "People", visibility: "HR only", status: "Signed", signature: "E-signed", updated: "2025-04-01", expiryDate: "2027-03-11", content: "Employment contract, probation, salary, confidentiality and notice period." },
      { id: "VAULT-2", title: "HR letter — salary certificate", category: "HR letter", employee: "Sara Nabil", owner: "People", visibility: "Employee + HR", status: "Ready", signature: "Company stamp", updated: "2026-12-28", expiryDate: "2027-01-28", content: "Salary certificate for bank use, generated from payroll record." },
      { id: "VAULT-3", title: "Saudi work permit — Tarek Aziz", category: "Work authorization", employee: "Tarek Aziz", owner: "People", visibility: "HR only", status: "Renewal due", signature: "Verified", updated: "2026-12-12", expiryDate: "2027-02-08", content: "Iqama and work permit renewal evidence for Saudi Arabia." },
      { id: "VAULT-4", title: "Employee Handbook acknowledgment", category: "Policy", employee: "All employees", owner: "People", visibility: "All", status: "Pending signatures", signature: "9/12 acknowledged", updated: "2026-12-01", expiryDate: "", content: "Handbook acknowledgment and code of conduct acceptance." },
    ],
    audit: [
      { id: "AUD-1", actor: "Mona Fathy", action: "Approved leave LV-2", time: "2026-12-29 09:14" },
      { id: "AUD-2", actor: "Youssef Ali", action: "Moved Salma Reda to Offer", time: "2026-12-28 16:40" },
      { id: "AUD-3", actor: "Ahmed Zaki", action: "Paid payroll PR-2026-11", time: "2026-11-28 12:05" },
    ],
    notifications: [
      { id: "NTF-1", title: "Leave request awaiting approval", detail: "Sara Nabil · 4 days annual leave", time: "2h ago", read: false },
      { id: "NTF-2", title: "Candidate reached Offer stage", detail: "Salma Reda · Senior React Engineer", time: "Yesterday", read: false },
      { id: "NTF-3", title: "Payroll run paid", detail: "November 2026 · 12 employees", time: "28 Nov", read: true },
    ],
    settings: [{ company, currency: "USD", taxRate: 10, socialRate: 7, weekend: "Fri–Sat", language: "en" }],
  };
}

export const tenants = [
  { id: "novatech", name: "NovaTech", plan: "Growth", scale: 1 },
  { id: "medicare", name: "MediCare Group", plan: "Scale", scale: 0.82 },
  { id: "retailhub", name: "RetailHub", plan: "Starter", scale: 0.64 },
];
export const roles = ["Admin", "HR Manager", "Manager", "Employee"] as const;
export type Role = typeof roles[number];
