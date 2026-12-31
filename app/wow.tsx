"use client";
import { useState } from "react";
import { money } from "@/lib/logic.mjs";
import {
  simulatePayroll, geofenceCheck, attendanceAnomalies, complianceCalendar,
  shiftSwapMatches, onboardingProgress, pulseSummary, retentionSignals,
  searchDocuments, employeeTimeline, syncOfflineQueue,
} from "@/lib/wow.mjs";

type Row = Record<string, any>;
const initials = (n: string) => String(n || "?").split(" ").map((x) => x[0]).slice(0, 2).join("").toUpperCase();
export const Pill = ({ v }: { v: any }) => {
  const s = String(v ?? "—");
  const cls = /active|approved|paid|present|published|resolved|signed|ready|trusted|inside|complete|stable|synced|acknowledged/i.test(s) ? "green"
    : /pending|probation|late|draft|at risk|in progress|submitted|due|watch|queued|new device|plan/i.test(s) ? "amber"
    : /rejected|high|overdue|outside|support conversation/i.test(s) ? "red"
    : /remote|interview|offer|scheduled|simulator|demo/i.test(s) ? "blue" : "";
  return <span className={`pill ${cls}`}>{s}</span>;
};
const Person = ({ name, sub }: { name: string; sub?: string }) => (
  <span className="person"><span className="avatar">{initials(name)}</span><span><b>{name}</b>{sub && <span>{sub}</span>}</span></span>
);
const Head = ({ title, hint, badge }: any) => (
  <div className="sectionhead"><div><h3>{title}</h3><span className="hint">{hint}</span></div>{badge}</div>
);

export function MobileApp({ db, lang, role, mutate, go, say }: any) {
  const me = db.employees.find((e: Row) => e.name === "Sara Nabil") || db.employees[0];
  const [online, setOnline] = useState(true);
  const [unlocked, setUnlocked] = useState(false);
  const [method, setMethod] = useState("QR + geofence");
  const [distance, setDistance] = useState(42);
  const fence = geofenceCheck(distance, 150);
  const queue = db.offlineQueue || [];
  const clock = () => {
    const action = `${method} clock-in · ${fence.status}`;
    if (!online) {
      mutate((d: any) => { d.offlineQueue.unshift({ id: `OFF-${Date.now()}`, employee: me.name, action, created: "Just now", status: "Queued" }); return d; }, "Offline punch queued on device");
      return;
    }
    mutate((d: any) => {
      d.attendanceEvents.unshift({ id: `AE-${Date.now()}`, employee: me.name, method, location: "Cairo HQ", distanceMeters: distance, insideGeofence: fence.inside, device: "iPhone 15", deviceTrust: "Trusted", time: new Date().toTimeString().slice(0, 5), offline: false });
      const row = d.attendance.find((a: Row) => a.employee === me.name);
      if (row) { row.status = fence.inside ? "Present" : "Late"; row.checkIn = new Date().toTimeString().slice(0, 5); }
      return d;
    }, fence.inside ? "Clocked in inside geofence" : "Punch recorded outside geofence for manager review");
  };
  const sync = () => {
    const result = syncOfflineQueue(queue, online);
    if (online) mutate((d: any) => { d.offlineQueue = []; return d; }, result.message);
    else say(result.message);
  };
  return <div className="grid g2">
    <div className="mobilephone">
      <div className="mobilenotch" />
      {!unlocked ? <div className="mobilelock">
        <div className="logo" style={{ width: 58, height: 58, fontSize: 26 }}>C</div>
        <h2>ClearCrew</h2><p>{lang === "ar" ? "ادخل بالبصمة أو Face ID" : "Unlock with Face ID, fingerprint or passkey"}</p>
        <button className="faceid" onClick={() => { setUnlocked(true); say("Passkey simulator unlocked"); }}>◉</button>
        <button className="btn primary" onClick={() => setUnlocked(true)}>{lang === "ar" ? "محاكاة الدخول بالبصمة" : "Simulate biometric unlock"}</button>
        <small>Simulator only — production uses WebAuthn/passkeys bound to the employee device.</small>
      </div> : <>
        <div className="mobilehead"><span className="avatar">{initials(me.name)}</span><span><b>{me.name}</b><small>{me.role} · {db.settings[0].company}</small></span><Pill v={online ? "Online" : "Offline"} /></div>
        <div className="mobilehero"><span>{lang === "ar" ? "رصيد الإجازة" : "Leave balance"}</span><b>{me.leaveBalance} days</b><small>{lang === "ar" ? "آخر قسيمة راتب جاهزة" : "Latest payslip ready"} · {money(me.salary + me.allowances)}</small></div>
        <div className="mobilegrid">
          <button onClick={clock}>🕘<b>{lang === "ar" ? "تسجيل حضور" : "Clock in"}</b><small>{method}</small></button>
          <button onClick={() => go("leave")}>🌴<b>{lang === "ar" ? "طلب إجازة" : "Request leave"}</b><small>{me.leaveBalance} days left</small></button>
          <button onClick={() => go("command")}>✦<b>HR Copilot</b><small>{lang === "ar" ? "اسأل بالعربي" : "Ask in Arabic"}</small></button>
          <button onClick={() => go("vault")}>🗄️<b>{lang === "ar" ? "مستنداتي" : "My documents"}</b><small>Contract · HR letters</small></button>
        </div>
        <div className="mobilecard"><b>{lang === "ar" ? "إشعارات" : "Notifications"}</b>
          {db.notifications.slice(0, 3).map((n: Row) => <div className="check" key={n.id}><span>{n.read ? "○" : "●"}</span><span><b>{n.title}</b><br /><small>{n.detail}</small></span></div>)}
        </div>
        <div className="mobilecard"><b>Offline queue · {queue.length}</b>
          {queue.length ? queue.map((q: Row) => <div className="check" key={q.id}><span>↻</span><span>{q.action}<br /><small>{q.created} · {q.status}</small></span></div>) : <p className="hint">Nothing waiting. Offline punches keep their original timestamp.</p>}
          <button className="btn sm primary" onClick={sync}>Sync now</button>
        </div>
      </>}
    </div>
    <div className="grid" style={{ gap: 16 }}>
      <div className="card">
        <Head title={lang === "ar" ? "تطبيق الموظف — PWA" : "Employee Mobile PWA"} hint="Installable employee self-service: passkey unlock, attendance, leave, payslip, documents, Copilot and offline queue." badge={<Pill v="PWA simulator" />} />
        <div className="metricrows">
          <span>Authentication <b>Face ID / fingerprint / passkey simulator</b></span>
          <span>Attendance <b>QR · GPS geofence · trusted device</b></span>
          <span>Offline mode <b>Queue + sync with original timestamp</b></span>
          <span>Production boundary <b>WebAuthn, push notifications, device enrollment and server sync</b></span>
        </div>
        <div className="formgrid" style={{ marginTop: 16 }}>
          <div className="field"><label>Attendance method</label><select value={method} onChange={(e) => setMethod(e.target.value)}><option>QR + geofence</option><option>GPS geofence</option><option>Passkey + QR</option><option>Biometric device</option></select></div>
          <div className="field"><label>Distance from Cairo HQ (m)</label><input type="number" value={distance} onChange={(e) => setDistance(+e.target.value)} /></div>
        </div>
        <div className={`geofence ${fence.inside ? "inside" : "outside"}`}><span>◎</span><span><b>{fence.status}</b><small>{distance}m from office · allowed radius {fence.radiusMeters}m</small></span><Pill v={fence.inside ? "Approved location" : "Manager review"} /></div>
        <div className="toolbar" style={{ marginTop: 14 }}>
          <button className="btn" onClick={() => setOnline(!online)}>{online ? "Go offline (simulate)" : "Reconnect"}</button>
          <button className="btn primary" onClick={clock}>Clock in as {me.name}</button>
          <button className="btn" onClick={() => go("attendance")}>Open Smart Attendance →</button>
        </div>
        <p className="hint">Role: {role}. Employees see their own mobile workspace; managers/admins can preview the same flow without seeing another employee&apos;s private payslip in production.</p>
      </div>
      <div className="card"><Head title="Trusted devices" hint="New-device punches are flagged instead of silently trusted." />
        {(db.mobileDevices || []).map((d: Row) => <div className="check" key={d.id}><span>📱</span><span><b>{d.employee} · {d.device}</b><br /><small>{d.auth} · {d.lastSeen}</small></span><span style={{ marginInlineStart: "auto" }}><Pill v={d.status} /></span></div>)}
      </div>
    </div>
  </div>;
}

export function SmartAttendance({ db, mutate, canApprove }: any) {
  const issues = attendanceAnomalies(db.attendance, db.employees, db.attendanceEvents || []);
  const events = db.attendanceEvents || [];
  return <div className="grid" style={{ gap: 16 }}>
    <div className="grid g4">
      {[["QR punches", events.filter((e: Row) => e.method.includes("QR")).length], ["GPS/geofence", events.filter((e: Row) => e.method.includes("GPS") || e.method.includes("geofence")).length], ["Anomalies", issues.length], ["Offline synced", events.filter((e: Row) => e.offline).length]].map(([l, v]) => <div className="card" key={l}><div className="hint">{l}</div><div style={{ fontSize: 28, fontWeight: 850 }}>{v}</div></div>)}
    </div>
    <div className="grid g2">
      <div className="card"><Head title="Live punch feed" hint="Method, location, device trust and geofence result for every punch." badge={<Pill v="Simulator" />} />
        {events.map((e: Row) => <div className="check" key={e.id}><span>{e.insideGeofence ? "◎" : "⚠"}</span><span><b>{e.employee}</b><br /><small>{e.method} · {e.location} · {e.distanceMeters}m · {e.device} · {e.time}{e.offline ? " · offline synced" : ""}</small></span><span style={{ marginInlineStart: "auto" }}><Pill v={e.insideGeofence ? "Inside" : "Outside"} /></span></div>)}
        <p className="hint">Production: rotating QR codes, signed device keys, GPS accuracy checks, biometric terminals and anti-spoofing rules per site.</p>
      </div>
      <div className="card"><Head title="Anomalies needing review" hint="Only exceptions reach the manager — not every normal punch." badge={<span className="pill gold">{issues.length}</span>} />
        {issues.slice(0, 8).map((issue: Row) => <div className="briefrow" key={issue.id}><span className={`priority ${issue.severity === "high" ? "hot" : issue.severity === "medium" ? "warm" : ""}`}>{issue.severity}</span><span><b>{issue.title} · {issue.employee}</b><small>{issue.detail} → {issue.action}</small></span>
          {canApprove && <button className="btn sm" onClick={() => mutate((d: any) => { d.notifications.unshift({ id: `NTF-${Date.now()}`, title: `Attendance reviewed: ${issue.employee}`, detail: issue.title, time: "Just now", read: false }); return d; }, `Attendance exception reviewed for ${issue.employee}`)}>Review</button>}
        </div>)}
      </div>
    </div>
  </div>;
}

export function PayrollSimulator({ db, canPayroll }: any) {
  const [employeeName, setEmployeeName] = useState("Sara Nabil");
  const [salaryDelta, setSalaryDelta] = useState(500);
  const [allowanceDelta, setAllowanceDelta] = useState(0);
  const [bonusDelta, setBonusDelta] = useState(200);
  const [deductionDelta, setDeductionDelta] = useState(0);
  const employee = db.employees.find((e: Row) => e.name === employeeName) || db.employees[0];
  const result = simulatePayroll(employee, db.settings[0], { salaryDelta, allowanceDelta, bonusDelta, deductionDelta });
  if (!canPayroll) return <div className="card empty">Payroll Simulator is restricted to Admin and HR Manager roles.</div>;
  const delta = (n: number) => `${n >= 0 ? "+" : "−"}${money(Math.abs(n))}`;
  return <div className="grid g2">
    <div className="card"><Head title="Payroll Simulator" hint="Try a raise, allowance, bonus or deduction before touching the live payroll run." badge={<Pill v="No live change" />} />
      <div className="formgrid" style={{ marginTop: 16 }}>
        <div className="field"><label>Employee</label><select value={employee.name} onChange={(e) => setEmployeeName(e.target.value)}>{db.employees.map((e: Row) => <option key={e.id}>{e.name}</option>)}</select></div>
        {[["Salary change / month", salaryDelta, setSalaryDelta], ["Allowance change", allowanceDelta, setAllowanceDelta], ["Bonus", bonusDelta, setBonusDelta], ["Extra deduction", deductionDelta, setDeductionDelta]].map(([label, value, setter]: any) =>
          <div className="field" key={label}><label>{label}</label><input type="number" value={value} onChange={(e) => setter(+e.target.value)} /></div>)}
      </div>
      <div className="chips"><button onClick={() => { setSalaryDelta(500); setBonusDelta(0); }}>+500 raise</button><button onClick={() => { setSalaryDelta(0); setBonusDelta(1000); }}>1,000 bonus</button><button onClick={() => { setSalaryDelta(0); setAllowanceDelta(250); setBonusDelta(0); }}>+250 allowance</button><button onClick={() => { setSalaryDelta(0); setAllowanceDelta(0); setBonusDelta(0); setDeductionDelta(0); }}>Reset</button></div>
      <p className="hint">{result.note} Demo tax/social rates come from Settings; country packs replace them in production.</p>
    </div>
    <div className="card"><Head title={`Impact for ${employee.name}`} hint="Employee net and total employer cost, monthly and annualized." />
      <div className="simgrid">
        <div><span>Net before</span><b>{money(result.before.net)}</b></div><div><span>Net after</span><b>{money(result.after.net)}</b><small className={result.delta.net >= 0 ? "up" : "down"}>{delta(result.delta.net)}</small></div>
        <div><span>Employer cost before</span><b>{money(result.employerCostBefore)}</b></div><div><span>Employer cost after</span><b>{money(result.employerCostAfter)}</b><small>{delta(result.delta.employerCost)} / month</small></div>
      </div>
      <div className="metricrows"><span>Gross change <b>{delta(result.delta.gross)}</b></span><span>Deductions change <b>{delta(result.delta.deductions)}</b></span><span>Annualized employer impact <b>{delta(result.annualizedEmployerDelta)}</b></span></div>
    </div>
  </div>;
}

export function EmployeeTimeline({ db, canPayroll }: any) {
  const [name, setName] = useState("Sara Nabil");
  const employee = db.employees.find((e: Row) => e.name === name) || db.employees[0];
  const events = employeeTimeline(employee, db);
  const retention = retentionSignals(employee, {
    openTickets: db.tickets.filter((t: Row) => t.requester === employee.name && t.status !== "Resolved").length,
    pendingLeave: db.leave.some((l: Row) => l.employee === employee.name && l.status === "Pending"),
  });
  return <div className="grid g2">
    <div className="card"><Head title="Employee Life Timeline" hint="One story per employee: joining, promotion, leave, reviews, goals, assets and expiring documents." />
      <select className="fullselect" value={employee.name} onChange={(e) => setName(e.target.value)}>{db.employees.map((e: Row) => <option key={e.id}>{e.name}</option>)}</select>
      <div style={{ marginTop: 16 }}><Person name={employee.name} sub={`${employee.role} · ${employee.dept} · ${employee.location}`} /></div>
      <div className="metricrows"><span>Joined <b>{employee.joined}</b></span><span>Manager <b>{employee.manager}</b></span><span>Leave balance <b>{employee.leaveBalance} days</b></span>{canPayroll && <span>Monthly salary <b>{money(employee.salary)}</b></span>}<span>Contract ends <b>{employee.contractEnd || "—"}</b></span></div>
    </div>
    <div className="grid" style={{ gap: 16 }}>
      <div className="card"><Head title="Timeline" hint="Newest first, assembled from connected HR records." />
        <div className="timeline">{events.map((e: Row) => <div key={e.id}><span>{e.type}</span><div><b>{e.title}</b><small>{e.date} · {e.detail}</small></div></div>)}</div>
      </div>
      <div className="card"><Head title="Retention support signals" hint={retention.disclaimer} badge={<Pill v={retention.band} />} />
        <div className="score" style={{ fontSize: 38, fontWeight: 900 }}>{retention.score}<small style={{ fontSize: 13, color: "var(--muted)" }}>/100 signal strength</small></div>
        {retention.factors.length ? retention.factors.map((f: Row) => <div className="check" key={f.label}><span>+{f.points}</span><span>{f.label}</span></div>) : <p className="hint">No elevated demo signals.</p>}
      </div>
    </div>
  </div>;
}

export function ComplianceCalendar({ db, role, mutate }: any) {
  const [country, setCountry] = useState("All");
  const items = complianceCalendar(db.complianceItems || []).filter((x: Row) => country === "All" || x.country === country)
    .filter((x: Row) => role !== "Employee" || x.employee === "Sara Nabil" || x.employee === "Company");
  return <div className="grid" style={{ gap: 16 }}>
    <div className="hero"><div><h2 style={{ fontSize: 22 }}>Egypt & Saudi compliance calendar</h2><p>Contracts, probation decisions, iqama/work permits, social insurance and WPS checks — each with an owner and next action.</p></div>
      <div className="stats"><div><b>{items.filter((x: Row) => x.urgency === "Due soon" || x.urgency === "Overdue").length}</b><span>Urgent</span></div><div><b>{items.length}</b><span>Tracked</span></div></div></div>
    <div className="tabs">{["All", "Egypt", "Saudi Arabia"].map((c) => <button key={c} className={country === c ? "on" : ""} onClick={() => setCountry(c)}>{c}</button>)}</div>
    <div className="grid g2">{items.map((item: Row) => <div className="card" key={item.id}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}><Pill v={item.country} /><Pill v={item.urgency} /></div>
      <h3 style={{ marginTop: 12 }}>{item.title}</h3><span className="hint">{item.category} · {item.employee} · Owner {item.owner}</span>
      <div className="metricrows"><span>Due <b>{item.due}</b></span><span>Days left <b>{item.daysLeft}</b></span><span>Next action <b>{item.action}</b></span></div>
      {role !== "Employee" && item.status !== "Done" && <button className="btn sm primary" style={{ marginTop: 12 }} onClick={() => mutate((d: any) => { d.complianceItems = d.complianceItems.map((x: Row) => x.id === item.id ? { ...x, status: "Done" } : x); return d; }, `Compliance item completed: ${item.title}`)}>Mark done</button>}
      {item.status === "Done" && <div style={{ marginTop: 12 }}><Pill v="Done" /></div>}
    </div>)}</div>
    <p className="hint" style={{ color: "var(--muted)" }}>Demo calendar with configurable items. Production country packs must be reviewed by local HR/legal advisors; ClearCrew does not claim legal advice.</p>
  </div>;
}

export function ShiftSwaps({ db, mutate, canApprove }: any) {
  const [employee, setEmployee] = useState("Sara Nabil");
  const create = () => mutate((d: any) => {
    d.shiftSwaps.unshift({ id: `SWAP-${Date.now()}`, employee, shift: "Support · Thu 12:00–20:00", date: "2027-01-07", location: "Cairo", reason: "Requested from marketplace", status: "Open", candidate: "" });
    return d;
  }, `Shift swap requested by ${employee}`);
  return <div className="grid" style={{ gap: 16 }}>
    <div className="card"><Head title="Shift Swap Marketplace" hint="Employees offer a shift; ClearCrew ranks suitable colleagues by department, manager, location, attendance and overtime/rest risk." badge={<Pill v="Manager approval" />} />
      <div className="toolbar" style={{ marginTop: 14 }}><select className="rolepick" value={employee} onChange={(e) => setEmployee(e.target.value)}>{db.employees.map((e: Row) => <option key={e.id}>{e.name}</option>)}</select>
        <button className="btn primary" onClick={create}>Offer my Thu support shift</button></div>
    </div>
    {(db.shiftSwaps || []).map((swap: Row) => {
      const matches = shiftSwapMatches(swap, db.employees, db.attendance);
      return <div className="card" key={swap.id}><div className="sectionhead"><div><h3>{swap.shift}</h3><span className="hint">{swap.employee} · {swap.date} · {swap.reason}</span></div><Pill v={swap.status} /></div>
        <div className="grid g4" style={{ marginTop: 14 }}>{matches.map((m: Row) => <div className="matchcard" key={m.employee}><Person name={m.employee} sub={`${m.dept} · ${m.location}`} /><div className="score" style={{ fontSize: 26, fontWeight: 900, marginTop: 10 }}>{m.score}<small style={{ fontSize: 11, color: "var(--muted)" }}>/100 fit</small></div>
          <p className="hint">{m.reasons.join(" · ")}</p>
          {swap.status === "Open" && <button className="btn sm primary" onClick={() => mutate((d: any) => { d.shiftSwaps = d.shiftSwaps.map((x: Row) => x.id === swap.id ? { ...x, candidate: m.employee, status: "Manager review" } : x); return d; }, `${m.employee} proposed for ${swap.employee}'s shift`)}>Propose swap</button>}
        </div>)}</div>
        {swap.candidate && <div className="toolbar" style={{ marginTop: 12 }}><span>Proposed: <b>{swap.candidate}</b></span><span className="sp" />
          {canApprove && swap.status === "Manager review" && <button className="btn sm primary" onClick={() => mutate((d: any) => { d.shiftSwaps = d.shiftSwaps.map((x: Row) => x.id === swap.id ? { ...x, status: "Approved" } : x); d.notifications.unshift({ id: `NTF-${Date.now()}`, title: "Shift swap approved", detail: `${swap.employee} ↔ ${swap.candidate}`, time: "Just now", read: false }); return d; }, "Shift swap approved")}>Approve swap</button>}</div>}
      </div>;
    })}
  </div>;
}

export function OnboardingJourneys({ db, mutate }: any) {
  return <div className="grid g2">{(db.onboardingJourneys || []).map((journey: Row) => {
    const progress = onboardingProgress(journey);
    return <div className="card" key={journey.id}>
      <div className="sectionhead"><div><h3>{journey.employee}</h3><span className="hint">{journey.role} · Buddy {journey.buddy} · Starts {journey.start}</span></div><Pill v={progress.health} /></div>
      <div className="bar" style={{ margin: "16px 0 6px" }}><i style={{ width: progress.percent + "%" }} /></div><b>{progress.percent}%</b> <span className="hint">· {progress.done}/{progress.total} tasks · Next: {progress.nextTask?.label || "Complete"}</span>
      <div className="chips">{Object.entries(progress.byOwner).map(([owner, v]: any) => <button key={owner}>{owner}: {v.done}/{v.total}</button>)}</div>
      <div className="timeline">{journey.tasks.map((task: Row, i: number) => <div key={task.label}><span>Day {task.day}</span><div>
        <label className="check" style={{ border: 0, padding: 0 }}><input type="checkbox" checked={task.done} onChange={() => mutate((d: any) => { const item = d.onboardingJourneys.find((x: Row) => x.id === journey.id); item.tasks[i].done = !item.tasks[i].done; item.status = onboardingProgress(item).percent === 100 ? "Completed" : "In progress"; return d; }, `${task.label} ${task.done ? "reopened" : "completed"}`)} />
          <span className={task.done ? "done" : ""}><b>{task.label}</b><br /><small>Owner: {task.owner}</small></span></label>
      </div></div>)}</div>
    </div>;
  })}</div>;
}

export function Pulse({ db, role, mutate }: any) {
  const [dept, setDept] = useState("Engineering");
  const [scores, setScores] = useState({ energy: 4, belonging: 4, workload: 3, managerSupport: 4 });
  const summary = pulseSummary(db.pulseResponses || []);
  const submit = () => mutate((d: any) => {
    d.pulseResponses.push({ id: `PULSE-${Date.now()}`, dept, ...scores });
    return d;
  }, "Anonymous pulse response recorded — no employee name stored");
  const metric = (label: string, value: number, invert = false) => <div className="card"><div className="hint">{label}</div><div style={{ fontSize: 30, fontWeight: 900 }}>{value}<small style={{ fontSize: 13, color: "var(--muted)" }}>/5</small></div><div className="bar"><i style={{ width: (value / 5 * 100) + "%", background: invert && value >= 4 ? "var(--amber)" : undefined }} /></div></div>;
  return <div className="grid" style={{ gap: 16 }}>
    <div className="hero"><div><h2 style={{ fontSize: 22 }}>Anonymous Pulse</h2><p>Two-minute team health check. Results are aggregate only and small groups are hidden to protect anonymity.</p></div>
      <div className="stats"><div><b>{summary.responses}</b><span>Responses</span></div><div><b>{summary.belonging}/5</b><span>Belonging</span></div></div></div>
    <div className="grid g4">{metric("Energy", summary.energy)}{metric("Belonging", summary.belonging)}{metric("Workload pressure", summary.workload, true)}{metric("Manager support", summary.managerSupport)}</div>
    <div className="grid g2">
      <div className="card"><Head title="Answer this week's pulse" hint="No name, email or employee ID is stored with the response in this demo." badge={<Pill v="Anonymous" />} />
        <div className="field" style={{ marginTop: 14 }}><label>Department (aggregate only)</label><select value={dept} onChange={(e) => setDept(e.target.value)}>{db.departments.map((d: Row) => <option key={d.id}>{d.name}</option>)}</select></div>
        {([["energy", "I have energy for my work"], ["belonging", "I feel I belong here"], ["workload", "My workload feels heavy"], ["managerSupport", "My manager supports me"]] as const).map(([key, label]) =>
          <div className="field" key={key}><label>{label} · {scores[key]}/5</label><input type="range" min="1" max="5" value={scores[key]} onChange={(e) => setScores({ ...scores, [key]: +e.target.value })} style={{ width: "100%", accentColor: "var(--teal)" }} /></div>)}
        <button className="btn primary" onClick={submit}>Submit anonymously</button>
        <p className="hint" style={{ marginTop: 10 }}>{summary.note}</p>
      </div>
      <div className="card"><Head title="Department results" hint="Groups under five responses are suppressed." />
        {summary.departments.map((d: Row) => <div className="check" key={d.dept}><span>{d.suppressed ? "🔒" : "●"}</span><span><b>{d.dept}</b><br /><small>{d.suppressed ? d.reason : `${d.responses} responses · Energy ${d.energy} · Belonging ${d.belonging} · Workload ${d.workload} · Support ${d.managerSupport}`}</small></span></div>)}
        {role !== "Employee" && <><h3 style={{ marginTop: 18 }}>Retention support watchlist</h3><span className="hint">Transparent signals only — use for supportive conversations, never as a label.</span>
          {db.employees.map((e: Row) => retentionSignals(e, { pendingLeave: db.leave.some((l: Row) => l.employee === e.name && l.status === "Pending") }))
            .filter((x: Row) => x.score >= 35).sort((a: Row, b: Row) => b.score - a.score).slice(0, 4)
            .map((x: Row) => <div className="briefrow" key={x.employee}><span className="priority warm">{x.score}</span><span><b>{x.employee}</b><small>{x.factors.map((f: Row) => f.label).join(" · ")}</small></span><Pill v={x.band} /></div>)}</>}
      </div>
    </div>
  </div>;
}

export function DocumentVault({ db, role, mutate }: any) {
  const [query, setQuery] = useState("");
  const all = [...(db.vaultDocuments || []), ...(db.documents || []).map((d: Row) => ({ ...d, signature: d.signature || "—", content: d.content || d.title }))];
  const visible = all.filter((d: Row) => role === "Admin" || role === "HR Manager" || d.visibility === "All" || d.employee === "Sara Nabil" || d.visibility === "Employee + HR");
  const results = searchDocuments(visible, query);
  const sign = (doc: Row) => mutate((d: any) => {
    const target = (d.vaultDocuments || []).find((x: Row) => x.id === doc.id) || (d.documents || []).find((x: Row) => x.id === doc.id);
    if (target) { target.signature = "E-signed"; target.status = "Signed"; }
    return d;
  }, `E-signature simulator completed: ${doc.title}`);
  return <div className="grid" style={{ gap: 16 }}>
    <div className="card"><Head title="Document Vault" hint="Contracts, HR letters, permits and policies — searchable in Arabic/English, with expiry and e-sign status." badge={<Pill v="E-sign simulator" />} />
      <div className="commandbar" style={{ marginTop: 14 }}><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search: عقد، contract، iqama، salary certificate…" aria-label="Search document vault" /><button className="btn" onClick={() => setQuery("")}>Clear</button></div>
      <div className="chips"><button onClick={() => setQuery("عقد")}>عقد</button><button onClick={() => setQuery("iqama")}>iqama</button><button onClick={() => setQuery("salary")}>salary</button><button onClick={() => setQuery("policy")}>policy</button></div>
      <p className="hint">Visibility is role-filtered in the demo. Production needs encrypted object storage, signed URLs, retention rules, audit trails and a legally approved e-signature provider.</p>
    </div>
    <div className="grid g2">{results.map((doc: Row) => <div className="card" key={doc.id}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}><Pill v={doc.category} /><Pill v={doc.status || doc.visibility} /></div>
      <h3 style={{ marginTop: 12 }}>{doc.title}</h3><span className="hint">{doc.employee || doc.visibility} · Owner {doc.owner || "People"} · Updated {doc.updated}</span>
      <p className="hint" style={{ lineHeight: 1.55 }}>{doc.content}</p>
      <div className="metricrows"><span>Signature <b>{doc.signature || "—"}</b></span><span>Expiry <b>{doc.expiryDate || "No expiry"}</b></span><span>Visibility <b>{doc.visibility}</b></span></div>
      {!/signed|acknowledged|verified|stamp/i.test(doc.signature || "") && <button className="btn sm primary" style={{ marginTop: 12 }} onClick={() => sign(doc)}>E-sign (simulator)</button>}
    </div>)}</div>
    {!results.length && <div className="card empty">No documents match “{query}”.</div>}
  </div>;
}
