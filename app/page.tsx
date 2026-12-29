"use client";
import { useEffect, useState } from "react";
import { seedDB, tenants, roles, type DB, type Role, type Row } from "@/lib/seed";
import { money, payrollLine, leaveDays, attendanceHours, completion, slugId, toCsv } from "@/lib/logic.mjs";

const NAV = [
  ["dashboard", "◈", "Dashboard"], ["people", "👥", "People"], ["recruitment", "🎯", "Recruitment"],
  ["lifecycle", "🔄", "Lifecycle"], ["attendance", "🕘", "Attendance"], ["leave", "🌴", "Leave"],
  ["payroll", "💳", "Payroll"], ["performance", "📈", "Performance"], ["learning", "🎓", "Learning"],
  ["assets", "💻", "Assets & IT"], ["expenses", "🧾", "Expenses"], ["helpdesk", "🛎️", "Helpdesk"],
  ["announcements", "📣", "Announcements"], ["reports", "📊", "Reports"], ["audit", "🛡️", "Audit & Alerts"],
  ["settings", "⚙️", "Settings"],
] as const;
type View = typeof NAV[number][0];
const AR: Record<string, string> = { Dashboard: "لوحة القيادة", People: "الموظفون", Recruitment: "التوظيف", Lifecycle: "دورة حياة الموظف", Attendance: "الحضور", Leave: "الإجازات", Payroll: "الرواتب", Performance: "الأداء", Learning: "التعلم", "Assets & IT": "الأصول وتقنية المعلومات", Expenses: "المصروفات", Helpdesk: "الدعم", Announcements: "الإعلانات", Reports: "التقارير", "Audit & Alerts": "التدقيق والتنبيهات", Settings: "الإعدادات" };
const SUB: Record<string, string> = { dashboard: "People analytics at a glance", people: "Directory, departments and org chart", recruitment: "Jobs and candidate pipeline", lifecycle: "Onboarding and offboarding checklists", attendance: "Clock-in, shifts and timesheets", leave: "Balances, requests and approvals", payroll: "Configurable components, runs and payslips", performance: "Goals, reviews and 360 feedback", learning: "Courses and mandatory training", assets: "Devices, access and IT provisioning", expenses: "Claims and approvals", helpdesk: "Employee requests and tickets", announcements: "Company news, documents and policies", reports: "Exports and workforce insights", audit: "Who did what, and what needs attention", settings: "Company, roles and permissions" };

const FIELDS: Record<string, [string, string, string?][]> = {
  employees: [["name", "Full name"], ["role", "Job title"], ["dept", "Department"], ["manager", "Manager"], ["email", "Email"], ["location", "Location"], ["type", "Type"], ["salary", "Monthly salary (USD)", "number"], ["status", "Status"]],
  departments: [["name", "Department"], ["head", "Head"], ["location", "Location"], ["budget", "Annual budget", "number"]],
  jobs: [["title", "Job title"], ["dept", "Department"], ["location", "Location"], ["type", "Type"], ["status", "Status"]],
  candidates: [["name", "Candidate"], ["job", "Job"], ["stage", "Stage"], ["score", "Score", "number"], ["source", "Source"], ["email", "Email"]],
  leave: [["employee", "Employee"], ["type", "Type"], ["start", "Start", "date"], ["end", "End", "date"], ["reason", "Reason"]],
  goals: [["employee", "Employee"], ["goal", "Goal"], ["progress", "Progress %", "number"], ["due", "Due", "date"], ["status", "Status"]],
  reviews: [["employee", "Employee"], ["cycle", "Cycle"], ["reviewer", "Reviewer"], ["rating", "Rating", "number"], ["status", "Status"]],
  courses: [["title", "Course"], ["category", "Category"], ["lessons", "Lessons", "number"], ["status", "Status"]],
  assets: [["name", "Asset"], ["category", "Category"], ["assignedTo", "Assigned to"], ["serial", "Serial"], ["status", "Status"]],
  expenses: [["employee", "Employee"], ["category", "Category"], ["amount", "Amount", "number"], ["date", "Date", "date"], ["note", "Note"]],
  tickets: [["requester", "Requester"], ["subject", "Subject"], ["category", "Category"], ["priority", "Priority"], ["owner", "Owner"]],
  announcements: [["title", "Title"], ["audience", "Audience"], ["author", "Author"]],
  documents: [["title", "Title"], ["category", "Category"], ["version", "Version"], ["visibility", "Visibility"]],
  lifecycle: [["employee", "Employee"], ["kind", "Kind"], ["owner", "Owner"], ["due", "Due", "date"]],
};
const initials = (n: string) => n.split(" ").map((x) => x[0]).slice(0, 2).join("").toUpperCase();
const pillCls = (s: string) => /active|approved|paid|present|published|resolved|hired|provisioned|on track|available/i.test(s) ? "green" : /pending|probation|late|draft|at risk|in progress|submitted|mandatory/i.test(s) ? "amber" : /rejected|high/i.test(s) ? "red" : /remote|interview|offer|360/i.test(s) ? "blue" : "";
const Pill = ({ v }: { v: any }) => <span className={`pill ${pillCls(String(v))}`}>{String(v)}</span>;

export default function Home() {
  const [role, setRole] = useState<Role | null>(null);
  const [tenantId, setTenantId] = useState("novatech");
  const [dbs, setDbs] = useState<Record<string, DB>>(() => Object.fromEntries(tenants.map((t) => [t.id, seedDB(t.name, t.scale)])));
  const [view, setView] = useState<View>("dashboard");
  const [tab, setTab] = useState("");
  const [query, setQuery] = useState("");
  const [lang, setLang] = useState<"en" | "ar">("en");
  const [modal, setModal] = useState<{ coll: string; row?: Row } | null>(null);
  const [payslip, setPayslip] = useState<Row | null>(null);
  const [toast, setToast] = useState("");
  const [ready, setReady] = useState(false);
  const db = dbs[tenantId];
  const tenant = tenants.find((t) => t.id === tenantId)!;
  const settings = db.settings[0];

  useEffect(() => {
    const p = new URLSearchParams(location.search);
    try {
      const saved = localStorage.getItem("peopleops-v1");
      if (saved) { const s = JSON.parse(saved); setDbs(s.dbs); setTenantId(s.tenantId); setLang(s.lang || "en"); }
    } catch { /* fresh demo */ }
    if (p.get("demo")) setRole((roles as readonly string[]).includes(p.get("demo")!) ? p.get("demo") as Role : "Admin");
    if (p.get("view")) setView(p.get("view") as View);
    if (p.get("lang") === "ar") setLang("ar");
    setReady(true);
  }, []);
  useEffect(() => { if (ready) localStorage.setItem("peopleops-v1", JSON.stringify({ dbs, tenantId, lang })); }, [dbs, tenantId, lang, ready]);

  const can = (v: View) => role === "Admin" || role === "HR Manager" || (role === "Manager" && !["payroll", "settings"].includes(v)) || (role === "Employee" && !["payroll", "settings", "reports", "audit", "recruitment"].includes(v));
  const canApprove = role === "Admin" || role === "HR Manager" || role === "Manager";
  const say = (m: string) => { setToast(m); setTimeout(() => setToast(""), 3200); };
  const mutate = (fn: (d: DB) => DB, action?: string) => {
    setDbs((prev) => {
      const next = structuredClone(prev[tenantId]);
      const out = fn(next);
      if (action) out.audit.unshift({ id: slugId("AUD"), actor: role || "Demo user", action, time: new Date().toISOString().slice(0, 16).replace("T", " ") });
      return { ...prev, [tenantId]: out };
    });
    if (action) say(action);
  };
  const notify = (title: string, detail: string) => mutate((d) => { d.notifications.unshift({ id: slugId("NTF"), title, detail, time: "Just now", read: false }); return d; });
  const go = (v: View) => { setView(v); setTab(""); setQuery(""); };
  const filtered = (rows: Row[]) => !query ? rows : rows.filter((r) => JSON.stringify(r).toLowerCase().includes(query.toLowerCase()));
  const exportCsv = (name: string, rows: Row[]) => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([toCsv(rows)], { type: "text/csv" })); a.download = `${name}.csv`; a.click();
    say(`Exported ${name}.csv`);
  };
  const saveRow = (coll: string, values: Row, existing?: Row) => {
    mutate((d) => {
      if (existing) d[coll] = d[coll].map((r) => r.id === existing.id ? { ...r, ...values } : r);
      else d[coll].unshift({ id: slugId(coll.slice(0, 3).toUpperCase()), status: "Active", ...values });
      return d;
    }, existing ? "Record updated" : "Record created");
    setModal(null);
  };
  const delRow = (coll: string, row: Row) => { if (confirm(`Delete ${row.name || row.title || row.id}?`)) mutate((d) => { d[coll] = d[coll].filter((r) => r.id !== row.id); return d; }, "Record deleted"); };

  if (!role) return (
    <div className="login">
      <section className="left">
        <div className="brand" style={{ padding: 0 }}><div className="logo">P</div><div><b>PeopleOps</b><span>HRMS</span></div></div>
        <h1>The whole employee lifecycle, in one calm workspace.</h1>
        <p>Hiring, onboarding, attendance, leave, payroll, performance, learning, assets and helpdesk — built for SMB and MENA teams, Arabic/English and RTL-ready, without enterprise bloat.</p>
        <div className="feats">
          <div>🎯 <b>Recruitment ATS</b><br />Pipeline from application to offer</div>
          <div>💳 <b>Configurable payroll</b><br />Components, runs and payslips</div>
          <div>🔄 <b>Lifecycle automation</b><br />Onboarding & offboarding checklists</div>
          <div>🌍 <b>Multi-tenant</b><br />Three demo companies included</div>
        </div>
      </section>
      <section className="right"><div className="loginbox">
        <h2>Welcome back</h2><p>Choose a demo role to explore. No password needed — this is a showcase build with seeded data stored in your browser.</p>
        {(["Admin", "HR Manager", "Manager", "Employee"] as Role[]).map((r) => (
          <button key={r} className="rolecard" onClick={() => setRole(r)}>
            <span className="avatar">{initials(r)}</span>
            <span><b>{r}</b><span>{r === "Admin" ? "Full access incl. payroll & settings" : r === "HR Manager" ? "People operations end to end" : r === "Manager" ? "Team, approvals, performance" : "Self-service view"}</span></span>
          </button>
        ))}
        <p style={{ fontSize: 12.5 }}>Demo data only. Production deployments add real authentication, a database and country payroll rules.</p>
      </div></section>
    </div>
  );

  const t = (s: string) => lang === "ar" ? (AR[s] || s) : s;
  const unread = db.notifications.filter((n) => !n.read).length;
  const pendingLeave = db.leave.filter((l) => l.status === "Pending").length;

  const Table = ({ coll, cols, rows, actions }: { coll: string; cols: [string, string, ((r: Row) => any)?][]; rows: Row[]; actions?: (r: Row) => any }) => (
    <div className="card" style={{ padding: 6 }}>
      {rows.length === 0 ? <div className="empty">No records match. Add one to get started.</div> :
      <table><thead><tr>{cols.map(([k, label]) => <th key={k}>{label}</th>)}<th></th></tr></thead>
        <tbody>{filtered(rows).map((r) => <tr key={r.id}>
          {cols.map(([k, , fmt]) => <td key={k}>{fmt ? fmt(r) : k === "status" || k === "stage" || k === "priority" ? <Pill v={r[k]} /> : String(r[k] ?? "—")}</td>)}
          <td style={{ whiteSpace: "nowrap", textAlign: "end" }}>
            {actions?.(r)}
            {FIELDS[coll] && <><button className="btn sm" onClick={() => setModal({ coll, row: r })}>Edit</button>{" "}
            <button className="btn sm danger" onClick={() => delRow(coll, r)}>Delete</button></>}
          </td></tr>)}</tbody></table>}
    </div>
  );
  const Person = ({ name, sub }: { name: string; sub?: string }) => <span className="person"><span className="avatar">{initials(name)}</span><span><b>{name}</b>{sub && <span>{sub}</span>}</span></span>;
  const Toolbar = ({ coll, label, extra }: { coll?: string; label?: string; extra?: any }) => (
    <div className="toolbar">{extra}<span className="sp" />
      {coll && <button className="btn" onClick={() => exportCsv(coll, db[coll])}>⬇ Export CSV</button>}
      {coll && FIELDS[coll] && <button className="btn primary" onClick={() => setModal({ coll })}>+ {label || "Add"}</button>}
    </div>
  );
  const Tabs = ({ items }: { items: [string, string][] }) => (
    <div className="tabs">{items.map(([id, label]) => <button key={id} className={(tab || items[0][0]) === id ? "on" : ""} onClick={() => setTab(id)}>{label}</button>)}</div>
  );

  const deptCounts = db.departments.map((d) => ({ name: d.name, n: db.employees.filter((e) => e.dept === d.name).length }));
  const payrollTotal = db.employees.reduce((s, e) => s + payrollLine(e, settings).net, 0);
  const present = db.attendance.filter((a) => a.status !== "Absent").length;

  const Dashboard = () => (
    <div className="grid" style={{ gap: 18 }}>
      <section className="hero">
        <div><h2>{lang === "ar" ? `أهلاً بك في ${tenant.name}` : `Good morning, ${role}`}</h2>
          <p>{pendingLeave} leave request(s) awaiting approval · {db.candidates.filter((c) => c.stage === "Interview").length} candidates in interview · {db.tickets.filter((x) => x.status !== "Resolved").length} open helpdesk tickets.</p></div>
        <div className="stats"><div><b>{db.employees.length}</b><span>Employees</span></div><div><b>{db.departments.length}</b><span>Departments</span></div><div><b>{money(payrollTotal)}</b><span>Monthly net payroll</span></div></div>
      </section>
      <div className="grid g4">
        {[["👥", "Headcount", db.employees.length, "+8% this quarter", true], ["🕘", "Present today", `${present}/${db.attendance.length}`, "94% attendance", true], ["🎯", "Open roles", db.jobs.filter((j) => j.status === "Open").length, `${db.candidates.length} active candidates`, true], ["🌴", "Pending leave", pendingLeave, "Needs approval", pendingLeave === 0]].map(([ic, l, v, d, up]: any) => (
          <div className="card kpi" key={l}><div><div className="l">{l}</div><div className="v">{v}</div><span className={up ? "up" : "down"}>{d}</span></div><div className="ic">{ic}</div></div>
        ))}
      </div>
      <div className="grid g3">
        <div className="card"><h3>Headcount by department</h3><span className="hint">Live from the employee directory</span>
          <div className="bars">{deptCounts.map((d, i) => <div className={`col ${i === 1 ? "hot" : ""}`} key={d.name}><b>{d.n}</b><i style={{ height: `${Math.max(14, d.n * 34)}px` }} /><label>{d.name}</label></div>)}</div></div>
        <div className="card"><h3>Workforce mix</h3><span className="hint">By employment type</span>
          <div className="donut" style={{ background: "conic-gradient(var(--teal) 0 72%, #2b5c96 72% 90%, var(--gold) 90% 100%)" }}><div><span><b>{db.employees.length}</b><span>people</span></span></div></div>
          <div className="legend"><span><i style={{ background: "var(--teal)" }} />Full-time · 72%</span><span><i style={{ background: "#2b5c96" }} />Remote · 18%</span><span><i style={{ background: "var(--gold)" }} />Probation · 10%</span></div></div>
        <div className="card"><h3>Needs attention</h3><span className="hint">Approvals and alerts</span>
          {db.notifications.slice(0, 4).map((n) => <div className="check" key={n.id}><span>{n.read ? "○" : "●"}</span><span><b>{n.title}</b><br /><span style={{ color: "var(--muted)", fontSize: 12 }}>{n.detail} · {n.time}</span></span></div>)}
          <button className="btn sm" style={{ marginTop: 12 }} onClick={() => go("leave")}>Review approvals →</button></div>
      </div>
      <div className="grid g2">
        <div className="card"><h3>Upcoming leave</h3><span className="hint">Approved and pending</span>
          {db.leave.slice(0, 4).map((l) => <div className="check" key={l.id}><Person name={l.employee} sub={`${l.type} · ${l.start} → ${l.end}`} /><span style={{ marginInlineStart: "auto" }}><Pill v={l.status} /></span></div>)}</div>
        <div className="card"><h3>Announcements</h3><span className="hint">Latest company news</span>
          {db.announcements.slice(0, 3).map((a) => <div className="check" key={a.id}><span>📣</span><span><b>{a.title}</b><br /><span style={{ color: "var(--muted)", fontSize: 12 }}>{a.audience} · {a.date}</span></span></div>)}</div>
      </div>
    </div>
  );

  const People = () => {
    const cur = tab || "directory";
    return <div>
      <Toolbar coll={cur === "departments" ? "departments" : "employees"} label={cur === "departments" ? "Add department" : "Add employee"}
        extra={<Tabs items={[["directory", "Directory"], ["departments", "Departments"], ["org", "Org chart"]]} />} />
      {cur === "directory" && <Table coll="employees" rows={db.employees} cols={[
        ["name", "Employee", (r) => <Person name={r.name} sub={r.email} />], ["role", "Title"], ["dept", "Department"],
        ["manager", "Manager"], ["location", "Location"], ["type", "Type"], ["status", "Status"],
        ["leaveBalance", "Leave left", (r) => `${r.leaveBalance} days`]]} />}
      {cur === "departments" && <Table coll="departments" rows={db.departments} cols={[
        ["name", "Department"], ["head", "Head", (r) => <Person name={r.head} />], ["location", "Location"],
        ["budget", "Annual budget", (r) => money(r.budget)],
        ["id", "Headcount", (r) => db.employees.filter((e) => e.dept === r.name).length]]} />}
      {cur === "org" && <div className="card"><div className="org">
        <div className="node"><b>{db.employees[0]?.name}</b><span>{db.employees[0]?.role}</span></div><div className="stem" />
        <div className="row">{db.departments.slice(1).map((d) => <div key={d.id} style={{ textAlign: "center" }}>
          <div className="node"><b>{d.head}</b><span>{d.name} · {db.employees.filter((e) => e.dept === d.name).length} people</span></div>
          {db.employees.filter((e) => e.manager === d.head).map((e) => <div key={e.id}><div className="stem" style={{ margin: "0 auto" }} /><div className="node" style={{ minWidth: 160, padding: 9 }}><b style={{ fontSize: 13 }}>{e.name}</b><span>{e.role}</span></div></div>)}
        </div>)}</div></div></div>}
    </div>;
  };

  const stages = ["Applied", "Screening", "Interview", "Offer", "Hired", "Rejected"];
  const Recruitment = () => {
    const cur = tab || "pipeline";
    const move = (c: Row, dir: number) => {
      const next = stages[Math.min(stages.length - 2, Math.max(0, stages.indexOf(c.stage) + dir))];
      mutate((d) => { d.candidates = d.candidates.map((x) => x.id === c.id ? { ...x, stage: next } : x); return d; }, `${c.name} moved to ${next}`);
      if (next === "Offer") notify("Candidate reached Offer stage", `${c.name} · ${c.job}`);
    };
    return <div>
      <Toolbar coll={cur === "jobs" ? "jobs" : "candidates"} label={cur === "jobs" ? "Add job" : "Add candidate"}
        extra={<Tabs items={[["pipeline", "Pipeline"], ["jobs", "Jobs"]]} />} />
      {cur === "pipeline" ? <div className="kanban">{stages.map((s) => <div className="kcol" key={s}>
        <h4>{s}<span className="pill">{db.candidates.filter((c) => c.stage === s).length}</span></h4>
        {filtered(db.candidates.filter((c) => c.stage === s)).map((c) => <div className="kcard" key={c.id}>
          <Person name={c.name} sub={c.job} /><p>{c.source} · {c.email}</p>
          <div className="bar"><i style={{ width: c.score + "%" }} /></div>
          <div className="row"><span className="pill gold">Score {c.score}</span><span>
            <button className="btn sm" onClick={() => move(c, -1)}>←</button>{" "}
            <button className="btn sm" onClick={() => move(c, 1)}>→</button>{" "}
            <button className="btn sm" onClick={() => setModal({ coll: "candidates", row: c })}>Edit</button></span></div>
        </div>)}
      </div>)}</div>
      : <Table coll="jobs" rows={db.jobs} cols={[["title", "Job"], ["dept", "Department"], ["location", "Location"], ["type", "Type"], ["applicants", "Applicants"], ["status", "Status"]]} />}
    </div>;
  };

  const Lifecycle = () => <div>
    <Toolbar coll="lifecycle" label="New checklist" />
    <div className="grid g3">{filtered(db.lifecycle).map((l) => <div className="card" key={l.id}>
      <div style={{ display: "flex", justifyContent: "space-between" }}><Pill v={l.kind} /><Pill v={l.status} /></div>
      <h3 style={{ marginTop: 12 }}>{l.employee}</h3><span className="hint">Owner {l.owner} · Due {l.due}</span>
      <div className="bar" style={{ margin: "14px 0 6px" }}><i style={{ width: completion(l.tasks) + "%" }} /></div>
      <span className="hint">{completion(l.tasks)}% complete</span>
      {(l.tasks as Row[]).map((task, i) => <label className="check" key={i}>
        <input type="checkbox" checked={task.done} onChange={() => mutate((d) => {
          const item = d.lifecycle.find((x) => x.id === l.id)!; item.tasks[i].done = !item.tasks[i].done;
          item.status = completion(item.tasks) === 100 ? "Completed" : "In progress"; return d;
        }, `${task.label} ${task.done ? "reopened" : "completed"}`)} />
        <span className={task.done ? "done" : ""}>{task.label}</span></label>)}
    </div>)}</div>
  </div>;

  const Attendance = () => {
    const cur = tab || "today";
    const clock = () => mutate((d) => {
      const mine = d.attendance.find((a) => a.employee === "Sara Nabil") || d.attendance[0];
      if (mine && !mine.checkOut) { mine.checkOut = new Date().toTimeString().slice(0, 5); mine.status = "Present"; }
      return d;
    }, "Clocked out — timesheet updated");
    return <div>
      <Toolbar extra={<Tabs items={[["today", "Today"], ["shifts", "Shifts"], ["timesheets", "Timesheets"]]} />} />
      {cur === "today" && <>
        <div className="grid g4" style={{ marginBottom: 16 }}>
          {[["Present", present], ["Late", db.attendance.filter((a) => a.status === "Late").length], ["Working now", db.attendance.filter((a) => !a.checkOut).length], ["Avg hours", (db.attendance.reduce((s, a) => s + attendanceHours(a.checkIn, a.checkOut), 0) / Math.max(1, db.attendance.filter((a) => a.checkOut).length)).toFixed(1)]].map(([l, v]) => <div className="card" key={l}><div className="hint">{l}</div><div style={{ fontSize: 27, fontWeight: 850 }}>{v}</div></div>)}
        </div>
        <div className="toolbar"><button className="btn primary" onClick={clock}>🕘 Clock out (demo: Sara Nabil)</button><span className="sp" /><button className="btn" onClick={() => exportCsv("attendance", db.attendance)}>⬇ Export CSV</button></div>
        <Table coll="attendance" rows={db.attendance} cols={[["employee", "Employee", (r) => <Person name={r.employee} />], ["date", "Date"], ["checkIn", "Check-in"], ["checkOut", "Check-out", (r) => r.checkOut || "—"], ["id", "Hours", (r) => attendanceHours(r.checkIn, r.checkOut) || "—"], ["shift", "Shift"], ["status", "Status"]]} />
      </>}
      {cur === "shifts" && <Table coll="shifts" rows={db.shifts} cols={[["name", "Shift"], ["time", "Time"], ["days", "Days"], ["employees", "Employees"]]} />}
      {cur === "timesheets" && <Table coll="timesheets" rows={db.timesheets} cols={[["employee", "Employee", (r) => <Person name={r.employee} />], ["week", "Week"], ["hours", "Hours"], ["overtime", "Overtime"], ["status", "Status"]]}
        actions={(r) => canApprove && r.status !== "Approved" ? <button className="btn sm" onClick={() => mutate((d) => { d.timesheets = d.timesheets.map((x) => x.id === r.id ? { ...x, status: "Approved" } : x); return d; }, `Timesheet approved for ${r.employee}`)}>Approve</button> : null} />}
    </div>;
  };

  const decideLeave = (l: Row, status: string) => mutate((d) => {
    d.leave = d.leave.map((x) => x.id === l.id ? { ...x, status } : x);
    if (status === "Approved") d.employees = d.employees.map((e) => e.name === l.employee ? { ...e, leaveBalance: Math.max(0, e.leaveBalance - l.days) } : e);
    return d;
  }, `Leave ${status.toLowerCase()} for ${l.employee}`);
  const Leave = () => <div>
    <Toolbar coll="leave" label="Request leave" />
    <div className="grid g4" style={{ marginBottom: 16 }}>
      {db.employees.slice(2, 6).map((e) => <div className="card" key={e.id}><Person name={e.name} sub={e.dept} />
        <div style={{ fontSize: 26, fontWeight: 850, marginTop: 10 }}>{e.leaveBalance} <span style={{ fontSize: 13, color: "var(--muted)" }}>days left</span></div>
        <div className="bar"><i style={{ width: Math.min(100, e.leaveBalance / 21 * 100) + "%" }} /></div></div>)}
    </div>
    <Table coll="leave" rows={db.leave} cols={[["employee", "Employee", (r) => <Person name={r.employee} />], ["type", "Type"], ["start", "From"], ["end", "To"], ["days", "Working days"], ["reason", "Reason"], ["status", "Status"]]}
      actions={(r) => canApprove && r.status === "Pending" ? <><button className="btn sm primary" onClick={() => decideLeave(r, "Approved")}>Approve</button>{" "}<button className="btn sm danger" onClick={() => decideLeave(r, "Rejected")}>Reject</button>{" "}</> : null} />
    <p className="hint" style={{ color: "var(--muted)" }}>Working-day calculation excludes the Fri–Sat weekend by default (configurable per country/company in production). Approving deducts the balance.</p>
  </div>;

  const runPayroll = () => {
    const period = new Date().toLocaleString("en-US", { month: "long", year: "numeric" });
    mutate((d) => {
      const slips = d.employees.map((e) => ({ id: slugId("SLIP"), employee: e.name, dept: e.dept, period, ...payrollLine(e, d.settings[0]) }));
      d.payslips = [...slips, ...d.payslips];
      d.payrollRuns.unshift({ id: slugId("PR"), period, status: "Calculated", employees: slips.length, gross: slips.reduce((s, x) => s + x.gross, 0), net: slips.reduce((s, x) => s + x.net, 0), date: new Date().toISOString().slice(0, 10) });
      return d;
    }, `Payroll calculated for ${period}`);
    notify("Payroll run calculated", period);
  };
  const Payroll = () => {
    const cur = tab || "runs";
    return <div>
      <Toolbar extra={<Tabs items={[["runs", "Runs"], ["payslips", "Payslips"], ["components", "Components"]]} />} />
      {cur === "runs" && <>
        <div className="hero" style={{ marginBottom: 16 }}><div><h2 style={{ fontSize: 20 }}>Next payroll</h2><p>Configurable demo rules: {settings.taxRate}% tax · {settings.socialRate}% social insurance. Country packs are added per deployment — no compliance claim is made by this demo.</p></div>
          <button className="btn primary" style={{ alignSelf: "center" }} onClick={runPayroll}>▶ Run payroll now</button></div>
        <Table coll="payrollRuns" rows={db.payrollRuns} cols={[["period", "Period"], ["employees", "Employees"], ["gross", "Gross", (r) => money(r.gross)], ["net", "Net", (r) => money(r.net)], ["date", "Date"], ["status", "Status"]]}
          actions={(r) => r.status !== "Paid" ? <button className="btn sm primary" onClick={() => mutate((d) => { d.payrollRuns = d.payrollRuns.map((x) => x.id === r.id ? { ...x, status: "Paid" } : x); return d; }, `Payroll ${r.period} marked paid`)}>Mark paid</button> : null} />
      </>}
      {cur === "payslips" && (db.payslips.length ? <Table coll="payslips" rows={db.payslips} cols={[["employee", "Employee", (r) => <Person name={r.employee} sub={r.dept} />], ["period", "Period"], ["gross", "Gross", (r) => money(r.gross)], ["deductions", "Deductions", (r) => money(r.deductions)], ["net", "Net pay", (r) => <b>{money(r.net)}</b>]]}
        actions={(r) => <button className="btn sm" onClick={() => setPayslip(r)}>View payslip</button>} />
        : <div className="card empty">No payslips yet — run payroll from the Runs tab.</div>)}
      {cur === "components" && <Table coll="payrollComponents" rows={db.payrollComponents} cols={[["name", "Component"], ["kind", "Kind"], ["formula", "Formula"], ["taxable", "Taxable"]]} />}
    </div>;
  };

  const Performance = () => {
    const cur = tab || "goals";
    return <div><Toolbar coll={cur} label={cur === "goals" ? "Add goal" : "Add review"} extra={<Tabs items={[["goals", "Goals"], ["reviews", "Reviews & 360"]]} />} />
      {cur === "goals" ? <div className="grid g2">{filtered(db.goals).map((g) => <div className="card" key={g.id}>
        <div style={{ display: "flex", justifyContent: "space-between" }}><Person name={g.employee} /><Pill v={g.status} /></div>
        <h3 style={{ marginTop: 12 }}>{g.goal}</h3><span className="hint">Due {g.due}</span>
        <div className="bar" style={{ margin: "12px 0 6px" }}><i style={{ width: g.progress + "%" }} /></div><b>{g.progress}%</b>
        <input type="range" min="0" max="100" value={g.progress} style={{ width: "100%", accentColor: "var(--teal)" }}
          onChange={(e) => mutate((d) => { d.goals = d.goals.map((x) => x.id === g.id ? { ...x, progress: +e.target.value } : x); return d; })} />
      </div>)}</div>
      : <Table coll="reviews" rows={db.reviews} cols={[["employee", "Employee", (r) => <Person name={r.employee} />], ["cycle", "Cycle"], ["reviewer", "Reviewer"], ["rating", "Rating", (r) => "★ " + r.rating], ["status", "Stage"]]} />}
    </div>;
  };

  const Learning = () => <div><Toolbar coll="courses" label="Add course" />
    <div className="grid g2">{filtered(db.courses).map((c) => <div className="card" key={c.id}>
      <div style={{ display: "flex", justifyContent: "space-between" }}><Pill v={c.category} /><Pill v={c.status} /></div>
      <h3 style={{ marginTop: 12 }}>{c.title}</h3><span className="hint">{c.lessons} lessons · {c.enrolled} enrolled</span>
      <div className="bar" style={{ margin: "12px 0 6px" }}><i style={{ width: c.progress + "%" }} /></div><b>{c.progress}%</b> average completion
      <div style={{ marginTop: 12 }}><button className="btn sm primary" onClick={() => mutate((d) => { d.courses = d.courses.map((x) => x.id === c.id ? { ...x, enrolled: x.enrolled + 1 } : x); return d; }, `Enrolled in ${c.title}`)}>Enroll me</button></div>
    </div>)}</div></div>;

  const Assets = () => {
    const cur = tab || "assets";
    return <div><Toolbar coll={cur === "assets" ? "assets" : undefined} label="Add asset" extra={<Tabs items={[["assets", "Assets"], ["provisioning", "IT provisioning"]]} />} />
      {cur === "assets" ? <Table coll="assets" rows={db.assets} cols={[["name", "Asset"], ["category", "Category"], ["serial", "Serial"], ["assignedTo", "Assigned to"], ["status", "Status"]]}
        actions={(r) => r.status === "Available"
          ? <button className="btn sm primary" onClick={() => mutate((d) => { d.assets = d.assets.map((x) => x.id === r.id ? { ...x, status: "Assigned", assignedTo: "Salma Reda" } : x); return d; }, `${r.name} assigned to Salma Reda`)}>Assign</button>
          : <button className="btn sm" onClick={() => mutate((d) => { d.assets = d.assets.map((x) => x.id === r.id ? { ...x, status: "Available", assignedTo: "—" } : x); return d; }, `${r.name} returned`)}>Return</button>} />
      : <Table coll="provisioning" rows={db.provisioning} cols={[["employee", "Employee", (r) => <Person name={r.employee} />], ["app", "Application"], ["owner", "Owner"], ["status", "Status"]]}
        actions={(r) => r.status === "Pending" ? <button className="btn sm primary" onClick={() => mutate((d) => { d.provisioning = d.provisioning.map((x) => x.id === r.id ? { ...x, status: "Provisioned" } : x); return d; }, `${r.app} provisioned for ${r.employee}`)}>Provision</button> : null} />}
      <p className="hint" style={{ color: "var(--muted)" }}>Provisioning is a tracked workflow in this demo; real Google/Microsoft/GitHub automation is an integration added per deployment.</p>
    </div>;
  };

  const Expenses = () => <div><Toolbar coll="expenses" label="Submit expense" />
    <Table coll="expenses" rows={db.expenses} cols={[["employee", "Employee", (r) => <Person name={r.employee} />], ["category", "Category"], ["note", "Note"], ["date", "Date"], ["amount", "Amount", (r) => money(r.amount)], ["status", "Status"]]}
      actions={(r) => canApprove && r.status === "Pending" ? <><button className="btn sm primary" onClick={() => mutate((d) => { d.expenses = d.expenses.map((x) => x.id === r.id ? { ...x, status: "Approved" } : x); return d; }, "Expense approved")}>Approve</button>{" "}<button className="btn sm danger" onClick={() => mutate((d) => { d.expenses = d.expenses.map((x) => x.id === r.id ? { ...x, status: "Rejected" } : x); return d; }, "Expense rejected")}>Reject</button>{" "}</> : null} /></div>;

  const Helpdesk = () => <div><Toolbar coll="tickets" label="New request" />
    <Table coll="tickets" rows={db.tickets} cols={[["subject", "Subject"], ["requester", "Requester"], ["category", "Category"], ["priority", "Priority"], ["owner", "Owner"], ["status", "Status"]]}
      actions={(r) => r.status !== "Resolved" ? <button className="btn sm primary" onClick={() => mutate((d) => { d.tickets = d.tickets.map((x) => x.id === r.id ? { ...x, status: x.status === "Open" ? "In progress" : "Resolved" } : x); return d; }, `Ticket ${r.id} updated`)}>{r.status === "Open" ? "Start" : "Resolve"}</button> : null} /></div>;

  const Announcements = () => {
    const cur = tab || "announcements";
    return <div><Toolbar coll={cur} label={cur === "announcements" ? "Publish announcement" : "Add document"} extra={<Tabs items={[["announcements", "Announcements"], ["documents", "Documents & policies"]]} />} />
      {cur === "announcements" ? <div className="grid g3">{filtered(db.announcements).map((a) => <div className="card" key={a.id}>
        <span style={{ fontSize: 24 }}>📣</span><h3 style={{ marginTop: 10 }}>{a.title}</h3>
        <span className="hint">{a.audience} · {a.date}<br />by {a.author}</span></div>)}</div>
      : <Table coll="documents" rows={db.documents} cols={[["title", "Document"], ["category", "Category"], ["version", "Version"], ["updated", "Updated"], ["visibility", "Visibility"]]} />}
    </div>;
  };

  const Reports = () => <div>
    <div className="grid g3">
      {[["Headcount report", "Employees, departments, locations, types", "employees"], ["Attendance report", "Clock-in/out, lateness and hours", "attendance"], ["Leave report", "Requests, balances and approvals", "leave"], ["Payroll summary", "Runs, gross and net totals", "payrollRuns"], ["Recruitment funnel", "Candidates by stage and source", "candidates"], ["Expense report", "Claims by category and status", "expenses"]].map(([title, desc, coll]) => (
        <div className="card" key={coll}><span style={{ fontSize: 24 }}>📊</span><h3 style={{ marginTop: 10 }}>{title}</h3><p className="hint">{desc}</p>
          <button className="btn sm primary" onClick={() => exportCsv(coll, db[coll])}>⬇ Download CSV</button></div>))}
    </div>
    <div className="card" style={{ marginTop: 16 }}><h3>Department cost overview</h3><span className="hint">Monthly salary cost by department (demo data)</span>
      {deptCounts.map((d) => { const cost = db.employees.filter((e) => e.dept === d.name).reduce((s, e) => s + e.salary, 0); return (
        <div className="check" key={d.name}><span style={{ width: 130 }}><b>{d.name}</b></span>
          <span className="bar" style={{ flex: 1 }}><i style={{ width: Math.min(100, cost / 220) + "%" }} /></span><b>{money(cost)}</b></div>); })}
    </div>
  </div>;

  const Audit = () => <div className="grid g2">
    <div className="card"><h3>Notifications</h3><span className="hint">{unread} unread</span>
      {db.notifications.map((n) => <div className="check" key={n.id}><span>{n.read ? "○" : "●"}</span>
        <span><b>{n.title}</b><br /><span style={{ color: "var(--muted)", fontSize: 12 }}>{n.detail} · {n.time}</span></span>
        {!n.read && <button className="btn sm" style={{ marginInlineStart: "auto" }} onClick={() => mutate((d) => { d.notifications = d.notifications.map((x) => x.id === n.id ? { ...x, read: true } : x); return d; })}>Mark read</button>}</div>)}
    </div>
    <div className="card"><h3>Audit log</h3><span className="hint">Every mutation in this demo is recorded</span>
      {db.audit.slice(0, 12).map((a) => <div className="check" key={a.id}><span>🛡️</span><span><b>{a.actor}</b> — {a.action}<br /><span style={{ color: "var(--muted)", fontSize: 12 }}>{a.time}</span></span></div>)}
    </div>
  </div>;

  const Settings = () => <div className="grid g2">
    <div className="card"><h3>Company settings</h3><span className="hint">Applied to payroll calculations immediately</span>
      <form style={{ marginTop: 16 }} onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget);
        mutate((d) => { d.settings[0] = { ...d.settings[0], company: f.get("company"), currency: f.get("currency"), taxRate: +f.get("taxRate")!, socialRate: +f.get("socialRate")!, weekend: f.get("weekend") }; return d; }, "Settings saved"); }}>
        <div className="formgrid">
          <div className="field"><label>Company</label><input name="company" defaultValue={settings.company} /></div>
          <div className="field"><label>Currency</label><select name="currency" defaultValue={settings.currency}><option>USD</option><option>EGP</option><option>SAR</option><option>AED</option></select></div>
          <div className="field"><label>Tax rate % (demo)</label><input name="taxRate" type="number" defaultValue={settings.taxRate} /></div>
          <div className="field"><label>Social rate % (demo)</label><input name="socialRate" type="number" defaultValue={settings.socialRate} /></div>
          <div className="field"><label>Weekend</label><select name="weekend" defaultValue={settings.weekend}><option>Fri–Sat</option><option>Sat–Sun</option></select></div>
          <div className="field"><label>Interface language</label><select value={lang} onChange={(e) => setLang(e.target.value as "en" | "ar")}><option value="en">English</option><option value="ar">العربية (RTL)</option></select></div>
        </div>
        <button className="btn primary">Save settings</button>{" "}
        <button type="button" className="btn danger" onClick={() => { localStorage.removeItem("peopleops-v1"); location.reload(); }}>Reset demo data</button>
      </form>
      <p className="hint" style={{ marginTop: 14 }}>Multi-tenancy: use the company switcher in the sidebar — each tenant keeps isolated demo data. Production uses tenant-scoped database rows and server-side authorization.</p>
    </div>
    <div className="card"><h3>Roles & permissions (RBAC)</h3><span className="hint">Enforced in this demo UI; enforced server-side in production</span>
      <table className="matrix"><thead><tr><th>Capability</th><th>Admin</th><th>HR</th><th>Manager</th><th>Employee</th></tr></thead>
      <tbody>{[["People directory", 1, 1, 1, 1], ["Recruitment", 1, 1, 1, 0], ["Approve leave/expenses", 1, 1, 1, 0], ["Payroll", 1, 1, 0, 0], ["Reports & audit", 1, 1, 1, 0], ["Settings", 1, 1, 0, 0]].map(([cap, ...v]: any) =>
        <tr key={cap}><td>{cap}</td>{v.map((x: number, i: number) => <td key={i}>{x ? "✓" : "—"}</td>)}</tr>)}</tbody></table>
    </div>
  </div>;

  const views: Record<View, () => any> = { dashboard: Dashboard, people: People, recruitment: Recruitment, lifecycle: Lifecycle, attendance: Attendance, leave: Leave, payroll: Payroll, performance: Performance, learning: Learning, assets: Assets, expenses: Expenses, helpdesk: Helpdesk, announcements: Announcements, reports: Reports, audit: Audit, settings: Settings };
  const Current = views[can(view) ? view : "dashboard"];
  const navLabel = NAV.find((n) => n[0] === view)?.[2] || "Dashboard";

  return (
    <div className="shell" dir={lang === "ar" ? "rtl" : "ltr"}>
      <aside className="sidebar">
        <div className="brand"><div className="logo">P</div><div><b>PeopleOps</b><span>HRMS</span></div></div>
        <div className="tenant"><label>Company / Tenant</label>
          <select value={tenantId} onChange={(e) => { setTenantId(e.target.value); say(`Switched to ${tenants.find((t) => t.id === e.target.value)?.name}`); }}>
            {tenants.map((t) => <option key={t.id} value={t.id}>{t.name} · {t.plan}</option>)}
          </select></div>
        <nav className="nav">{NAV.filter(([v]) => can(v)).map(([v, ic, label]) => (
          <button key={v} className={view === v ? "on" : ""} onClick={() => go(v)}>
            <span className="ic">{ic}</span>{t(label)}
            {v === "leave" && pendingLeave > 0 && <span className="bdg">{pendingLeave}</span>}
            {v === "audit" && unread > 0 && <span className="bdg">{unread}</span>}
          </button>))}
        </nav>
        <div className="sidefoot">PeopleOps demo · data stays in your browser<br />Built with Next.js + TypeScript</div>
      </aside>
      <div className="main">
        <header className="topbar">
          <div><h1>{t(navLabel)}</h1><div className="sub">{SUB[view]}</div></div>
          <label className="search">🔍<input placeholder="Search this module…" value={query} onChange={(e) => setQuery(e.target.value)} /></label>
          <button className="btn" onClick={() => setLang(lang === "en" ? "ar" : "en")}>{lang === "en" ? "العربية" : "English"}</button>
          <button className="iconbtn" onClick={() => go("audit")} aria-label="Notifications">🔔{unread > 0 && <span className="dot" />}</button>
          <select className="rolepick" value={role} onChange={(e) => { setRole(e.target.value as Role); go("dashboard"); }}>
            {roles.map((r) => <option key={r}>{r}</option>)}
          </select>
          <span className="avatar">{initials(role)}</span>
          <button className="btn" onClick={() => setRole(null)}>Sign out</button>
        </header>
        <main className="content"><Current /></main>
      </div>

      {modal && <div className="modalwrap" onClick={() => setModal(null)}><div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>{modal.row ? "Edit" : "Add"} {modal.coll.replace(/s$/, "")}</h2><div className="hint">Saved instantly to this tenant&apos;s demo data and written to the audit log.</div>
        <form onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); const values: Row = {};
          FIELDS[modal.coll].forEach(([k, , type]) => { values[k] = type === "number" ? +(f.get(k) || 0) : f.get(k); });
          if (modal.coll === "leave") { values.days = leaveDays(values.start, values.end); values.status = "Pending"; }
          if (modal.coll === "expenses" || modal.coll === "tickets") values.status = modal.row?.status || (modal.coll === "expenses" ? "Pending" : "Open");
          if (modal.coll === "lifecycle" && !modal.row) { values.status = "Not started"; values.tasks = [{ label: "Documents collected", done: false }, { label: "IT accounts created", done: false }, { label: "Manager intro scheduled", done: false }]; }
          if (modal.coll === "announcements" && !modal.row) values.date = new Date().toISOString().slice(0, 10);
          if (modal.coll === "documents" && !modal.row) values.updated = new Date().toISOString().slice(0, 10);
          if (modal.coll === "employees" && !modal.row) { values.allowances = Math.round(values.salary * .12); values.overtime = 0; values.bonus = 0; values.deductions = 0; values.leaveBalance = 21; values.phone = ""; values.joined = new Date().toISOString().slice(0, 10); }
          if (modal.coll === "courses" && !modal.row) { values.enrolled = 0; values.progress = 0; }
          if (modal.coll === "jobs" && !modal.row) values.applicants = 0;
          saveRow(modal.coll, values, modal.row); }}>
          <div className="formgrid">{FIELDS[modal.coll].map(([k, label, type]) => (
            <div className="field" key={k}><label>{label}</label>
              {k === "stage" ? <select name={k} defaultValue={modal.row?.[k] || "Applied"}>{stages.map((s) => <option key={s}>{s}</option>)}</select>
              : k === "dept" ? <select name={k} defaultValue={modal.row?.[k] || "Engineering"}>{db.departments.map((d) => <option key={d.id}>{d.name}</option>)}</select>
              : <input name={k} type={type || "text"} required={k === "name" || k === "title" || k === "employee"} defaultValue={modal.row?.[k] ?? ""} />}
            </div>))}</div>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <button type="button" className="btn" onClick={() => setModal(null)}>Cancel</button>
            <button className="btn primary">{modal.row ? "Save changes" : "Create"}</button>
          </div>
        </form>
      </div></div>}

      {payslip && <div className="modalwrap" onClick={() => setPayslip(null)}><div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>Payslip — {payslip.period}</h2><div className="hint">{payslip.employee} · {payslip.dept} · {tenant.name}</div>
        <table><tbody>
          {[["Base salary", payslip.base], ["Allowances", payslip.allowances], ["Overtime", payslip.overtime], ["Bonus", payslip.bonus], ["Gross pay", payslip.gross], ["Income tax", -payslip.tax], ["Social insurance", -payslip.social], ["Other deductions", -payslip.other]].map(([l, v]: any) =>
            <tr key={l}><td>{l}</td><td style={{ textAlign: "end" }}>{money(v)}</td></tr>)}
          <tr><td><b>Net pay</b></td><td style={{ textAlign: "end" }}><b>{money(payslip.net)}</b></td></tr>
        </tbody></table>
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 16 }}>
          <button className="btn" onClick={() => window.print()}>Print</button>
          <button className="btn primary" onClick={() => setPayslip(null)}>Close</button>
        </div>
      </div></div>}
      {toast && <div className="toast">✓ {toast}</div>}
    </div>
  );
}
