import { payrollLine } from "./logic.mjs";

const AR_DIGITS = { "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4", "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9" };

export function normalizeText(value = "") {
  return String(value)
    .replace(/[٠-٩]/g, (d) => AR_DIGITS[d])
    .normalize("NFKD")
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[إأآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .toLowerCase()
    .trim();
}

const has = (text, words) => words.some((w) => text.includes(normalizeText(w)));

export function parseCommand(input, employees = []) {
  const raw = String(input || "").trim();
  const text = normalizeText(raw);
  const employee = employees.find((e) => {
    const name = normalizeText(e.name);
    return text.includes(name) || name.split(" ").some((part) => part.length > 2 && text.includes(part));
  }) || null;
  const daysMatch = text.match(/(\d+)\s*(?:days?|يوم|ايام|أيام)/);
  const dateMatch = raw.match(/\d{4}-\d{2}-\d{2}/);
  const base = { raw, employeeName: employee?.name || null, days: daysMatch ? Number(daysMatch[1]) : null, startDate: dateMatch?.[0] || null };

  if (!text) return { ...base, intent: "unknown", confidence: 0 };
  if (has(text, ["approve", "اعتمد", "وافق", "موافقه علي", "موافقة على"]) && has(text, ["leave", "اجازه", "إجازة", "طلب"])) {
    return { ...base, intent: "approve_leave", write: true, confidence: 0.94 };
  }
  if (has(text, ["request leave", "book leave", "apply for leave", "اطلب اجازه", "طلب اجازه", "عايز اجازه", "عاوز اجازه", "احجز اجازه", "قدم اجازه"])) {
    return { ...base, intent: "leave_request", write: true, confidence: 0.95 };
  }
  if (has(text, ["leave balance", "remaining leave", "رصيد الاجازه", "رصيد اجازتي", "باقي كام يوم اجازه", "كام يوم اجازه", "اجازتي المتبقيه"])) {
    return { ...base, intent: "leave_balance", confidence: 0.96 };
  }
  if (has(text, ["payslip", "salary slip", "explain my salary", "why is my net", "قسيمه الراتب", "مفردات المرتب", "اشرح مرتبي", "ليه صافي", "صافي المرتب", "خصومات المرتب"])) {
    return { ...base, intent: "payslip_explanation", confidence: 0.94 };
  }
  if (has(text, ["attendance exception", "attendance issues", "who is late", "missing attendance", "استثناءات الحضور", "مشاكل الحضور", "مين اتاخر", "مين متاخر", "غياب اليوم", "حضور ناقص"])) {
    return { ...base, intent: "attendance_exceptions", confidence: 0.93 };
  }
  if (has(text, ["pending approval", "approvals waiting", "what needs approval", "الموافقات المعلقه", "طلبات مستنيه موافقه", "ايه مستني موافقه", "اعتمادات معلقه"])) {
    return { ...base, intent: "pending_approvals", confidence: 0.93 };
  }
  if (has(text, ["document expiry", "expiring document", "documents expire", "انتهاء المستندات", "مستندات هتنتهي", "وثائق منتهيه", "تجديد المستندات", "انتهاء الوثائق"])) {
    return { ...base, intent: "document_expiry", confidence: 0.93 };
  }
  if (has(text, ["payroll summary", "total payroll", "payroll cost", "ملخص الرواتب", "اجمالي الرواتب", "تكلفه الرواتب", "المرتبات كلها"])) {
    return { ...base, intent: "payroll_summary", confidence: 0.92 };
  }
  if (has(text, ["headcount", "how many employees", "employee count", "عدد الموظفين", "كام موظف", "حجم الفريق"])) {
    return { ...base, intent: "headcount", confidence: 0.92 };
  }
  if (has(text, ["payroll simulator", "simulate salary", "what if salary", "محاكاه الرواتب", "محاكاة الرواتب", "لو زودنا المرتب", "تاثير زياده المرتب"])) {
    return { ...base, intent: "payroll_simulation", confidence: 0.93 };
  }
  if (has(text, ["compliance calendar", "expiring contract", "probation ending", "iqama", "work permit", "تقويم الامتثال", "انتهاء العقد", "فتره الاختبار هتخلص", "الاقامه", "تصريح العمل"])) {
    return { ...base, intent: "compliance", confidence: 0.93 };
  }
  if (has(text, ["shift swap", "swap shift", "تبديل شيفت", "بدل شيفت", "اغير الشيفت"])) {
    return { ...base, intent: "shift_swap", confidence: 0.92 };
  }
  if (has(text, ["onboarding journey", "new joiner", "first 30 days", "رحله الموظف الجديد", "اول 30 يوم", "تهيئه الموظف"])) {
    return { ...base, intent: "onboarding", confidence: 0.92 };
  }
  if (has(text, ["pulse survey", "employee engagement", "retention risk", "استبيان الموظفين", "رضا الموظفين", "مخاطر ترك العمل"])) {
    return { ...base, intent: "pulse", confidence: 0.91 };
  }
  if (has(text, ["document vault", "find contract", "hr letter", "خزنه المستندات", "دور علي عقد", "خطاب اتش ار", "شهاده مرتب"])) {
    return { ...base, intent: "document_vault", confidence: 0.92 };
  }
  if (has(text, ["mobile attendance", "clock in from phone", "qr attendance", "حضور من الموبايل", "اسجل حضور", "حضور بالكيو ار"])) {
    return { ...base, intent: "mobile_attendance", confidence: 0.92 };
  }
  if (has(text, ["morning brief", "what should i do today", "today priorities", "ملخص الصباح", "اولويات اليوم", "اعمل ايه النهارده", "مهامي النهارده"])) {
    return { ...base, intent: "morning_brief", confidence: 0.9 };
  }
  return { ...base, intent: "unknown", confidence: 0.25 };
}

export function explainPayslip(employee, settings = {}) {
  const line = payrollLine(employee, settings);
  const pct = (n) => line.gross ? Math.round((n / line.gross) * 1000) / 10 : 0;
  return {
    ...line,
    employee: employee.name,
    takeHomeRate: pct(line.net),
    lines: [
      { label: "Base salary", labelAr: "الراتب الأساسي", amount: line.base, kind: "earning" },
      { label: "Allowances", labelAr: "البدلات", amount: line.allowances, kind: "earning" },
      { label: "Overtime", labelAr: "العمل الإضافي", amount: line.overtime, kind: "earning" },
      { label: "Bonus", labelAr: "المكافأة", amount: line.bonus, kind: "earning" },
      { label: "Income tax", labelAr: "ضريبة الدخل", amount: -line.tax, kind: "deduction" },
      { label: "Social insurance", labelAr: "التأمينات الاجتماعية", amount: -line.social, kind: "deduction" },
      { label: "Other deductions", labelAr: "خصومات أخرى", amount: -line.other, kind: "deduction" },
    ].filter((x) => x.amount !== 0),
    summary: `${employee.name} keeps ${pct(line.net)}% of gross pay; deductions are ${pct(line.deductions)}% of gross.`,
    summaryAr: `${employee.name} يحتفظ بـ${pct(line.net)}٪ من إجمالي الراتب، والخصومات تمثل ${pct(line.deductions)}٪ من الإجمالي.`,
  };
}

export function payrollChecks(employees = [], settings = {}, payslips = [], attendance = [], period = "Current period") {
  const issues = [];
  const add = (severity, code, employee, title, detail, fix) => issues.push({ id: `${code}-${employee || "all"}-${issues.length}`, severity, code, employee, title, detail, fix });
  const attendanceNames = new Set(attendance.map((a) => a.employee));
  const slipKeys = new Map();

  for (const slip of payslips.filter((p) => !period || p.period === period || period === "Current period")) {
    const key = `${slip.employee}|${slip.period}`;
    slipKeys.set(key, (slipKeys.get(key) || 0) + 1);
  }

  for (const employee of employees) {
    const line = payrollLine(employee, settings);
    const previous = Number(employee.previousSalary || employee.salary || 0);
    const change = previous ? ((Number(employee.salary || 0) - previous) / previous) * 100 : 0;
    if (Math.abs(change) >= 10) add("high", "salary_change", employee.name, "Large salary change", `${employee.name}'s base salary changed ${change.toFixed(1)}% versus the previous period.`, "Confirm the approved salary-change letter before locking payroll.");
    if (!employee.iban && !employee.bankAccount) add("critical", "missing_bank", employee.name, "Missing bank / IBAN", `${employee.name} has no bank account or IBAN on file.`, "Collect and verify bank details; do not pay by cash workaround.");
    if (line.net <= 0) add("critical", "negative_net", employee.name, "Zero or negative net pay", `${employee.name}'s calculated net is ${line.net}.`, "Review deductions, loans and unpaid leave before approval.");
    if (Number(employee.overtime || 0) > Math.max(500, Number(employee.salary || 0) * 0.15)) add("medium", "overtime_spike", employee.name, "Overtime spike", `${employee.name}'s overtime is ${employee.overtime}, above the normal threshold.`, "Match overtime to approved timesheets and manager sign-off.");
    if (attendance.length && !attendanceNames.has(employee.name)) add("medium", "attendance_gap", employee.name, "Attendance gap", `${employee.name} has no attendance record in the checked period.`, "Confirm leave, remote work or missing punches before payroll lock.");
  }

  for (const [key, count] of slipKeys) {
    if (count > 1) {
      const [employee, slipPeriod] = key.split("|");
      add("critical", "duplicate_payslip", employee, "Duplicate payslip", `${count} payslips exist for ${employee} in ${slipPeriod}.`, "Void the duplicate and keep one auditable payslip.");
    }
  }

  const weights = { critical: 18, high: 10, medium: 5, low: 2 };
  const penalty = issues.reduce((sum, issue) => sum + (weights[issue.severity] || 3), 0);
  const score = Math.max(0, Math.min(100, 100 - penalty));
  return {
    score,
    status: score >= 90 ? "Ready" : score >= 75 ? "Review" : score >= 55 ? "At risk" : "Do not lock",
    issues: issues.sort((a, b) => (weights[b.severity] || 0) - (weights[a.severity] || 0)),
    totals: {
      employees: employees.length,
      gross: employees.reduce((s, e) => s + payrollLine(e, settings).gross, 0),
      net: employees.reduce((s, e) => s + payrollLine(e, settings).net, 0),
      critical: issues.filter((i) => i.severity === "critical").length,
      high: issues.filter((i) => i.severity === "high").length,
      medium: issues.filter((i) => i.severity === "medium").length,
    },
  };
}

export function parseCsv(text = "") {
  const rows = [];
  let row = [], cell = "", quoted = false;
  const src = String(text).replace(/^\uFEFF/, "");
  for (let i = 0; i < src.length; i++) {
    const ch = src[i], next = src[i + 1];
    if (quoted && ch === '"' && next === '"') { cell += '"'; i++; continue; }
    if (ch === '"') { quoted = !quoted; continue; }
    if (!quoted && ch === ",") { row.push(cell.trim()); cell = ""; continue; }
    if (!quoted && (ch === "\n" || ch === "\r")) {
      if (ch === "\r" && next === "\n") i++;
      row.push(cell.trim()); cell = "";
      if (row.some(Boolean)) rows.push(row);
      row = []; continue;
    }
    cell += ch;
  }
  row.push(cell.trim());
  if (row.some(Boolean)) rows.push(row);
  if (!rows.length) return { headers: [], rows: [] };
  const headers = rows[0].map((h, i) => h || `Column ${i + 1}`);
  return { headers, rows: rows.slice(1).map((values, index) => ({ rowNumber: index + 2, values: Object.fromEntries(headers.map((h, i) => [h, values[i] || ""])) })) };
}

const FIELD_SYNONYMS = {
  name: ["name", "full name", "employee", "employee name", "الاسم", "اسم الموظف"],
  email: ["email", "e-mail", "work email", "البريد", "الايميل", "الإيميل"],
  dept: ["department", "dept", "team", "القسم", "الاداره", "الإدارة"],
  role: ["role", "job title", "title", "position", "المسمي", "المسمى الوظيفي", "الوظيفه"],
  salary: ["salary", "monthly salary", "base salary", "الراتب", "المرتب"],
  manager: ["manager", "reports to", "المدير"],
  location: ["location", "city", "branch", "الموقع", "الفرع", "المدينه"],
  iban: ["iban", "bank account", "bank", "الحساب البنكي", "الايبان"],
};

export function suggestMapping(headers = []) {
  const mapping = {};
  for (const [field, synonyms] of Object.entries(FIELD_SYNONYMS)) {
    mapping[field] = headers.find((h) => synonyms.map(normalizeText).includes(normalizeText(h))) || "";
  }
  return mapping;
}

export function validateImport(parsed, mapping = {}, existingEmployees = []) {
  const existingEmails = new Set(existingEmployees.map((e) => normalizeText(e.email)).filter(Boolean));
  const seenEmails = new Set();
  const records = (parsed?.rows || []).map(({ rowNumber, values }) => {
    const get = (field) => mapping[field] ? String(values[mapping[field]] || "").trim() : "";
    const record = { rowNumber, name: get("name"), email: get("email"), dept: get("dept"), role: get("role"), salary: Number(String(get("salary")).replace(/[^0-9.-]/g, "")), manager: get("manager"), location: get("location"), iban: get("iban") };
    const errors = [], warnings = [];
    if (!record.name) errors.push("Missing name");
    if (!record.email) errors.push("Missing email");
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(record.email)) errors.push("Invalid email");
    const emailKey = normalizeText(record.email);
    if (emailKey && seenEmails.has(emailKey)) errors.push("Duplicate email in file");
    if (emailKey) seenEmails.add(emailKey);
    if (emailKey && existingEmails.has(emailKey)) errors.push("Employee already exists");
    if (!record.dept) warnings.push("Missing department");
    if (!record.role) warnings.push("Missing job title");
    if (!record.salary || record.salary <= 0) warnings.push("Missing/invalid salary");
    if (!record.iban) warnings.push("Missing IBAN");
    return { ...record, errors, warnings, valid: errors.length === 0 };
  });
  return {
    records,
    summary: {
      total: records.length,
      valid: records.filter((r) => r.valid).length,
      invalid: records.filter((r) => !r.valid).length,
      warnings: records.reduce((s, r) => s + r.warnings.length, 0),
      duplicates: records.filter((r) => r.errors.some((e) => e.includes("Duplicate") || e.includes("already exists"))).length,
    },
  };
}

export function extractPolicyRules(text = "") {
  const raw = String(text || "");
  const normalized = normalizeText(raw);
  const numberNear = (words, fallback) => {
    for (const word of words) {
      const phrase = normalizeText(word);
      const idx = normalized.indexOf(phrase);
      if (idx < 0) continue;
      const after = normalized.slice(idx + phrase.length, idx + phrase.length + 45).match(/\d+/);
      const before = normalized.slice(Math.max(0, idx - 25), idx).match(/(\d+)\D*$/);
      if (["in advance", "قبلها", "مسبقا"].includes(phrase) && before) return Number(before[1]);
      if (after) return Number(after[0]);
      if (before) return Number(before[1]);
    }
    return fallback;
  };
  const approver = has(normalized, ["hr manager", "مدير الموارد", "الموارد البشريه"]) ? "HR Manager"
    : has(normalized, ["department head", "head of department", "رئيس القسم", "مدير الاداره"]) ? "Department Head"
    : "Direct Manager";
  const secondApprover = has(normalized, ["finance", "الماليه", "الحسابات"]) ? "Finance" : has(normalized, ["ceo", "الرئيس التنفيذي"]) ? "CEO" : "HR Manager";
  return {
    approver,
    secondApprover,
    noticeDays: numberNear(["notice", "in advance", "قبلها", "مسبقا", "قبل الاجازه"], 3),
    maxLeaveDays: numberNear(["maximum leave", "max leave", "اقصي اجازه", "حد اقصي"], 10),
    approvalThresholdDays: numberNear(["more than", "exceeds", "اكثر من", "تزيد عن"], 5),
    slaHours: numberNear(["within", "respond", "خلال", "ساعه", "ساعات"], 24),
    probationMonths: numberNear(["probation", "فتره الاختبار", "تحت الاختبار"], 3),
    overtimeMultiplier: /1\.5|150%|مرة ونصف|مره ونصف/.test(normalized) ? 1.5 : /2x|double|ضعف/.test(normalized) ? 2 : 1.25,
    remoteDays: numberNear(["remote", "work from home", "عن بعد", "من البيت"], 2),
    escalateAfterHours: numberNear(["escalate", "تصعيد", "تاخير الرد"], 48),
  };
}

export function morningBrief(db = {}, now = new Date("2026-12-30T08:00:00Z")) {
  const items = [];
  const push = (priority, title, detail, view, action) => items.push({ priority, title, detail, view, action });
  for (const leave of (db.leave || []).filter((x) => x.status === "Pending")) push(95, `Approve leave: ${leave.employee}`, `${leave.days} working day(s), ${leave.start} → ${leave.end}`, "leave", "Review");
  for (const expense of (db.expenses || []).filter((x) => x.status === "Pending")) push(78, `Expense waiting: ${expense.employee}`, `${expense.category} · ${expense.amount}`, "expenses", "Decide");
  for (const ticket of (db.tickets || []).filter((x) => x.status !== "Resolved")) push(ticket.priority === "High" ? 92 : 65, `Helpdesk: ${ticket.subject}`, `${ticket.requester} · ${ticket.priority} priority`, "helpdesk", "Open");
  for (const doc of db.documents || []) {
    if (!doc.expiryDate) continue;
    const days = Math.ceil((new Date(doc.expiryDate) - now) / 86400000);
    if (days <= 45) push(days <= 14 ? 90 : 72, `Document expiring: ${doc.title}`, `${doc.employee || doc.visibility || "Company"} · ${days} day(s) left`, "announcements", "Renew");
  }
  for (const att of (db.attendance || []).filter((x) => ["Late", "Absent"].includes(x.status))) push(82, `Attendance exception: ${att.employee}`, `${att.status} · check-in ${att.checkIn || "—"}`, "attendance", "Check");
  const missingAttendance = (db.employees || []).filter((e) => !(db.attendance || []).some((a) => a.employee === e.name));
  if (missingAttendance.length) push(76, `${missingAttendance.length} attendance record(s) missing`, missingAttendance.slice(0, 3).map((e) => e.name).join(", "), "attendance", "Reconcile");
  for (const candidate of (db.candidates || []).filter((x) => x.stage === "Offer")) push(84, `Offer follow-up: ${candidate.name}`, `${candidate.job} · score ${candidate.score}`, "recruitment", "Follow up");
  for (const item of (db.lifecycle || []).filter((x) => x.status !== "Completed")) push(70, `${item.kind}: ${item.employee}`, `Owner ${item.owner} · due ${item.due}`, "lifecycle", "Continue");
  return items.sort((a, b) => b.priority - a.priority);
}
