import { payrollLine } from "./logic.mjs";
import { normalizeText } from "./differentiation.mjs";

const dayMs = 86400000;
export const daysUntil = (date, now = new Date("2026-12-30T08:00:00Z")) =>
  Math.ceil((new Date(date + "T00:00:00Z") - new Date(now)) / dayMs);

export function simulatePayroll(employee, settings = {}, changes = {}) {
  const before = payrollLine(employee, settings);
  const simulatedEmployee = {
    ...employee,
    salary: Math.max(0, Number(employee.salary || 0) + Number(changes.salaryDelta || 0)),
    allowances: Math.max(0, Number(employee.allowances || 0) + Number(changes.allowanceDelta || 0)),
    overtime: Math.max(0, Number(employee.overtime || 0) + Number(changes.overtimeDelta || 0)),
    bonus: Math.max(0, Number(employee.bonus || 0) + Number(changes.bonusDelta || 0)),
    deductions: Math.max(0, Number(employee.deductions || 0) + Number(changes.deductionDelta || 0)),
  };
  const after = payrollLine(simulatedEmployee, settings);
  const employerCost = (line) => line.gross + line.social;
  return {
    employee: employee.name,
    before,
    after,
    delta: {
      gross: after.gross - before.gross,
      net: after.net - before.net,
      deductions: after.deductions - before.deductions,
      employerCost: employerCost(after) - employerCost(before),
    },
    employerCostBefore: employerCost(before),
    employerCostAfter: employerCost(after),
    annualizedEmployerDelta: (employerCost(after) - employerCost(before)) * 12,
    note: "Simulation only — the live payroll run is unchanged until HR applies an approved change.",
  };
}

export function geofenceCheck(distanceMeters, radiusMeters = 150) {
  const distance = Number(distanceMeters || 0);
  return {
    inside: distance <= radiusMeters,
    distanceMeters: distance,
    radiusMeters,
    status: distance <= radiusMeters ? "Inside geofence" : "Outside geofence",
  };
}

export function attendanceAnomalies(attendance = [], employees = [], events = []) {
  const issues = [];
  const add = (severity, employee, title, detail, action) =>
    issues.push({ id: `${employee}-${title}-${issues.length}`, severity, employee, title, detail, action });
  const recorded = new Set(attendance.map((a) => a.employee));
  for (const row of attendance) {
    if (row.status === "Late") add("medium", row.employee, "Late check-in", `Checked in at ${row.checkIn} for ${row.shift || "the scheduled shift"}.`, "Ask for reason or approve exception");
    if (row.status === "Absent") add("high", row.employee, "Absent without a matching leave record", "No attendance and no approved leave was found in the demo period.", "Contact employee / reconcile leave");
    if (row.checkIn && !row.checkOut && row.status !== "Working") add("medium", row.employee, "Missing check-out", `Checked in at ${row.checkIn} with no check-out.`, "Request correction");
  }
  for (const employee of employees) {
    if (!recorded.has(employee.name) && employee.status !== "Remote") {
      add("medium", employee.name, "No attendance record", `${employee.name} has no punch in the checked period.`, "Confirm leave, remote work or missing punch");
    }
  }
  for (const event of events) {
    if (event.insideGeofence === false) add("high", event.employee, "Punch outside geofence", `${event.method} punch was ${event.distanceMeters}m from ${event.location}.`, "Manager review before approval");
    if (event.deviceTrust === "New device") add("medium", event.employee, "New device punch", `${event.device} has not been seen for this employee before.`, "Verify device enrollment");
    if (event.sharedDevice) add("high", event.employee, "Possible buddy punching", "The same device was used for more than one employee in a short window.", "Investigate before payroll lock");
    if (event.offline) add("low", event.employee, "Offline punch synced", "Punch was captured offline and synced later with its original timestamp.", "No action unless location is disputed");
  }
  const weight = { high: 3, medium: 2, low: 1 };
  return issues.sort((a, b) => weight[b.severity] - weight[a.severity]);
}

export function complianceCalendar(items = [], now = new Date("2026-12-30T08:00:00Z")) {
  return items
    .map((item) => {
      const days = daysUntil(item.due, now);
      return {
        ...item,
        daysLeft: days,
        urgency: days < 0 ? "Overdue" : days <= 14 ? "Due soon" : days <= 45 ? "Plan now" : "Scheduled",
      };
    })
    .sort((a, b) => a.daysLeft - b.daysLeft);
}

export function shiftSwapMatches(request, employees = [], attendance = []) {
  const requester = employees.find((e) => e.name === request.employee);
  return employees
    .filter((e) => e.name !== request.employee && e.status !== "Probation")
    .map((employee) => {
      let score = 45;
      const reasons = [];
      if (requester && employee.dept === requester.dept) { score += 25; reasons.push("Same department"); }
      if (requester && employee.manager === requester.manager) { score += 10; reasons.push("Same manager"); }
      if (employee.location === request.location) { score += 10; reasons.push("Same location"); }
      if (!attendance.some((a) => a.employee === employee.name && a.status === "Absent")) { score += 5; reasons.push("Reliable recent attendance"); }
      if (Number(employee.overtime || 0) > 500) { score -= 15; reasons.push("High recent overtime — check rest rules"); }
      return { employee: employee.name, dept: employee.dept, location: employee.location, score: Math.max(0, Math.min(100, score)), reasons };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);
}

export function onboardingProgress(journey) {
  const tasks = journey?.tasks || [];
  const done = tasks.filter((t) => t.done).length;
  const byOwner = {};
  for (const task of tasks) {
    byOwner[task.owner] ||= { total: 0, done: 0 };
    byOwner[task.owner].total++;
    if (task.done) byOwner[task.owner].done++;
  }
  const next = tasks.find((t) => !t.done) || null;
  return {
    percent: tasks.length ? Math.round((done / tasks.length) * 100) : 0,
    done,
    total: tasks.length,
    byOwner,
    nextTask: next,
    health: !next ? "Complete" : next.day <= 7 && done < 3 ? "Needs attention" : "On track",
  };
}

export function pulseSummary(responses = [], minimumGroup = 5) {
  const avg = (rows, key) => rows.length ? Math.round((rows.reduce((s, r) => s + Number(r[key] || 0), 0) / rows.length) * 10) / 10 : 0;
  const departments = [...new Set(responses.map((r) => r.dept))].map((dept) => {
    const rows = responses.filter((r) => r.dept === dept);
    return rows.length < minimumGroup
      ? { dept, responses: rows.length, suppressed: true, reason: `Hidden to protect anonymity (minimum ${minimumGroup} responses)` }
      : { dept, responses: rows.length, suppressed: false, energy: avg(rows, "energy"), belonging: avg(rows, "belonging"), workload: avg(rows, "workload"), managerSupport: avg(rows, "managerSupport") };
  });
  return {
    responses: responses.length,
    energy: avg(responses, "energy"),
    belonging: avg(responses, "belonging"),
    workload: avg(responses, "workload"),
    managerSupport: avg(responses, "managerSupport"),
    departments,
    note: "Anonymous aggregate only. Small groups are suppressed; do not use pulse data to identify individuals.",
  };
}

export function retentionSignals(employee, context = {}) {
  const factors = [];
  let score = 12;
  const add = (points, label) => { score += points; factors.push({ points, label }); };
  if (Number(employee.absenceDays || 0) >= 5) add(18, `${employee.absenceDays} absence days in the demo period`);
  if (Number(employee.performance || 0) && Number(employee.performance) < 3.5) add(14, "Recent performance below team midpoint");
  if (employee.status === "Probation") add(10, "Still in probation — onboarding support matters");
  if (Number(employee.monthsSinceRaise || 0) >= 18) add(16, `${employee.monthsSinceRaise} months since last recorded raise`);
  if (Number(employee.overtime || 0) > Number(employee.salary || 0) * 0.15) add(12, "Sustained overtime / workload pressure");
  if (context.openTickets) add(Math.min(10, context.openTickets * 4), `${context.openTickets} open HR/IT request(s)`);
  if (context.pendingLeave) add(4, "Leave decision still pending");
  score = Math.max(0, Math.min(100, score));
  return {
    employee: employee.name,
    score,
    band: score >= 55 ? "Support conversation recommended" : score >= 35 ? "Watch" : "Stable signals",
    factors,
    disclaimer: "Transparent demo signals for a supportive manager conversation — not a prediction that this person will leave.",
  };
}

export function searchDocuments(documents = [], query = "") {
  const q = normalizeText(query);
  if (!q) return documents;
  return documents.filter((doc) => normalizeText([doc.title, doc.category, doc.employee, doc.owner, doc.content, doc.visibility, doc.status].filter(Boolean).join(" ")).includes(q));
}

export function employeeTimeline(employee, db = {}) {
  const events = [...(db.employeeEvents || []).filter((e) => e.employee === employee.name)];
  const push = (date, type, title, detail) => events.push({ id: `${type}-${title}-${date}`, employee: employee.name, date, type, title, detail });
  if (employee.joined) push(employee.joined, "Joined", `Joined as ${employee.role}`, `${employee.dept} · ${employee.location}`);
  for (const leave of (db.leave || []).filter((x) => x.employee === employee.name)) push(leave.start, "Leave", `${leave.type} leave — ${leave.status}`, `${leave.days} working day(s) · ${leave.reason || ""}`);
  for (const review of (db.reviews || []).filter((x) => x.employee === employee.name)) push("2026-12-15", "Review", `${review.cycle} review`, `Rating ${review.rating} · ${review.status}`);
  for (const goal of (db.goals || []).filter((x) => x.employee === employee.name)) push(goal.due, "Goal", goal.goal, `${goal.progress}% · ${goal.status}`);
  for (const doc of (db.documents || []).filter((x) => x.employee === employee.name && x.expiryDate)) push(doc.expiryDate, "Document", `${doc.title} expires`, doc.status || doc.visibility || "Renewal required");
  for (const asset of (db.assets || []).filter((x) => x.assignedTo === employee.name)) push("2026-12-20", "Asset", asset.name, `${asset.category} · ${asset.serial}`);
  return events.sort((a, b) => String(b.date).localeCompare(String(a.date)));
}

export function syncOfflineQueue(queue = [], online = true) {
  if (!online) return { synced: [], remaining: queue, message: "Still offline — actions remain safely queued on the device." };
  return {
    synced: queue.map((item) => ({ ...item, status: "Synced" })),
    remaining: [],
    message: queue.length ? `${queue.length} offline action(s) synced with original timestamps.` : "Nothing waiting to sync.",
  };
}
