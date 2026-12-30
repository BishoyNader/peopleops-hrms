import test from "node:test";
import assert from "node:assert/strict";
import { parseCommand, payrollChecks, parseCsv, suggestMapping, validateImport, extractPolicyRules, morningBrief } from "../lib/differentiation.mjs";

const employees = [
  { name: "Sara Nabil", email: "sara@example.com", salary: 4800, previousSalary: 4000, allowances: 576, overtime: 240, iban: "EG001" },
  { name: "Karim Samy", email: "karim@example.com", salary: 4300, previousSalary: 4300, allowances: 516, overtime: 900 },
  { name: "Dina Khalil", email: "dina@example.com", salary: 1000, previousSalary: 1000, allowances: 0, deductions: 1500, iban: "EG002" },
];

test("copilot parser understands Arabic and English intents", () => {
  assert.equal(parseCommand("رصيد إجازتي كام؟", employees).intent, "leave_balance");
  assert.equal(parseCommand("عايز إجازة ٣ أيام من 2027-01-04", employees).days, 3);
  assert.equal(parseCommand("Explain Sara Nabil payslip", employees).intent, "payslip_explanation");
  assert.equal(parseCommand("مين اتأخر النهارده؟", employees).intent, "attendance_exceptions");
  assert.equal(parseCommand("اعتمد إجازة Sara Nabil", employees).write, true);
});

test("payroll confidence finds salary, bank, overtime, negative net, duplicate and attendance risks", () => {
  const result = payrollChecks(employees, { taxRate: 10, socialRate: 7 }, [
    { employee: "Sara Nabil", period: "December 2026" },
    { employee: "Sara Nabil", period: "December 2026" },
  ], [{ employee: "Sara Nabil" }], "December 2026");
  const codes = new Set(result.issues.map((i) => i.code));
  for (const code of ["salary_change", "missing_bank", "overtime_spike", "negative_net", "duplicate_payslip", "attendance_gap"]) assert.ok(codes.has(code), code);
  assert.ok(result.score < 75);
});

test("migration CSV parser maps Arabic headers and validates duplicates/missing fields", () => {
  const parsed = parseCsv('اسم الموظف,الإيميل,القسم,الراتب\n"Ali, Hassan",ali@example.com,Engineering,3000\nMona,ali@example.com,,bad\nSara,sara@example.com,People,4000\nNo Email,,People,2000');
  const mapping = suggestMapping(parsed.headers);
  assert.equal(mapping.name, "اسم الموظف");
  const report = validateImport(parsed, mapping, employees);
  assert.equal(report.summary.total, 4);
  assert.equal(report.summary.valid, 1);
  assert.equal(report.summary.duplicates, 2);
  assert.ok(report.records[1].warnings.length >= 2);
  assert.ok(report.records[3].errors.includes("Missing email"));
});

test("policy extraction and morning brief prioritize work", () => {
  const rules = extractPolicyRules("Leave must be requested 5 days in advance. Requests more than 7 days need HR Manager and Finance approval within 12 hours. Probation is 3 months. Overtime is 1.5x.");
  assert.equal(rules.noticeDays, 5);
  assert.equal(rules.approvalThresholdDays, 7);
  assert.equal(rules.slaHours, 12);
  assert.equal(rules.overtimeMultiplier, 1.5);
  const brief = morningBrief({ employees, attendance: [], leave: [{ employee: "Sara Nabil", status: "Pending", days: 2, start: "2027-01-04", end: "2027-01-05" }], documents: [{ title: "Passport", employee: "Karim Samy", expiryDate: "2027-01-10" }] });
  assert.equal(brief[0].view, "leave");
  assert.ok(brief.some((x) => x.title.includes("Document expiring")));
});
