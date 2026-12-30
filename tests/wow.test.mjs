import test from "node:test";
import assert from "node:assert/strict";
import {
  simulatePayroll, geofenceCheck, attendanceAnomalies, complianceCalendar,
  shiftSwapMatches, onboardingProgress, pulseSummary, retentionSignals,
  searchDocuments, employeeTimeline, syncOfflineQueue,
} from "../lib/wow.mjs";

const employees = [
  { name: "Sara Nabil", dept: "Engineering", manager: "Omar Adel", location: "Cairo", status: "Active", salary: 4800, allowances: 576, overtime: 240, joined: "2023-03-12", role: "Senior Frontend Engineer", absenceDays: 6, monthsSinceRaise: 20, performance: 4.6 },
  { name: "Karim Samy", dept: "Engineering", manager: "Omar Adel", location: "Cairo", status: "Active", salary: 4300, allowances: 516, overtime: 0 },
  { name: "Rana Wael", dept: "Sales", manager: "Tarek Aziz", location: "Cairo", status: "Probation", salary: 3100, allowances: 372, overtime: 0 },
];

test("payroll simulator changes net and employer cost without mutating employee", () => {
  const result = simulatePayroll(employees[0], { taxRate: 10, socialRate: 7 }, { salaryDelta: 500, bonusDelta: 200 });
  assert.ok(result.delta.net > 0);
  assert.ok(result.delta.employerCost > result.delta.gross);
  assert.equal(employees[0].salary, 4800);
  assert.match(result.note, /unchanged/);
});

test("smart attendance detects geofence, device and missing-record anomalies", () => {
  assert.equal(geofenceCheck(80, 150).inside, true);
  assert.equal(geofenceCheck(900, 150).inside, false);
  const issues = attendanceAnomalies(
    [{ employee: "Sara Nabil", status: "Late", checkIn: "09:24", checkOut: "17:00", shift: "Day" }],
    employees,
    [{ employee: "Karim Samy", method: "GPS", insideGeofence: false, distanceMeters: 900, location: "Cairo HQ", deviceTrust: "New device", device: "Pixel", sharedDevice: true }],
  );
  const titles = new Set(issues.map((x) => x.title));
  for (const title of ["Late check-in", "Punch outside geofence", "New device punch", "Possible buddy punching", "No attendance record"]) assert.ok(titles.has(title), title);
});

test("compliance calendar sorts Egypt/KSA deadlines by urgency", () => {
  const result = complianceCalendar([
    { title: "KSA iqama", country: "Saudi Arabia", due: "2027-02-08" },
    { title: "Egypt contract", country: "Egypt", due: "2027-01-10" },
    { title: "Overdue filing", country: "Egypt", due: "2026-12-20" },
  ]);
  assert.equal(result[0].urgency, "Overdue");
  assert.equal(result[1].title, "Egypt contract");
  assert.equal(result[2].country, "Saudi Arabia");
});

test("shift swap matches prefer same department and exclude probation", () => {
  const matches = shiftSwapMatches({ employee: "Sara Nabil", location: "Cairo" }, employees, []);
  assert.equal(matches[0].employee, "Karim Samy");
  assert.ok(!matches.some((x) => x.employee === "Rana Wael"));
});

test("onboarding progress reports owners and next task", () => {
  const result = onboardingProgress({ tasks: [
    { label: "Contract", owner: "HR", day: 1, done: true },
    { label: "Laptop", owner: "IT", day: 2, done: false },
    { label: "Buddy", owner: "Manager", day: 3, done: false },
  ] });
  assert.equal(result.percent, 33);
  assert.equal(result.nextTask.owner, "IT");
  assert.equal(result.byOwner.HR.done, 1);
});

test("pulse suppresses small anonymous groups", () => {
  const responses = [
    ...Array.from({ length: 5 }, () => ({ dept: "Engineering", energy: 4, belonging: 5, workload: 3, managerSupport: 4 })),
    { dept: "Sales", energy: 2, belonging: 2, workload: 5, managerSupport: 2 },
  ];
  const result = pulseSummary(responses);
  assert.equal(result.departments.find((x) => x.dept === "Engineering").suppressed, false);
  assert.equal(result.departments.find((x) => x.dept === "Sales").suppressed, true);
});

test("retention signals are transparent and non-deterministic", () => {
  const result = retentionSignals(employees[0], { openTickets: 1, pendingLeave: true });
  assert.ok(result.score >= 35);
  assert.ok(result.factors.length >= 3);
  assert.match(result.disclaimer, /not a prediction/);
});

test("document search, timeline and offline sync work", () => {
  const docs = [{ title: "عقد عمل سارة", category: "Contract", content: "probation and salary" }, { title: "Handbook", category: "Policy" }];
  assert.equal(searchDocuments(docs, "عقد").length, 1);
  const timeline = employeeTimeline(employees[0], { leave: [{ employee: "Sara Nabil", start: "2027-01-04", type: "Annual", status: "Pending", days: 4 }], employeeEvents: [] });
  assert.ok(timeline.some((x) => x.type === "Leave"));
  assert.equal(syncOfflineQueue([{ id: 1 }], false).remaining.length, 1);
  assert.equal(syncOfflineQueue([{ id: 1 }], true).synced[0].status, "Synced");
});
