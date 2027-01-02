"use client";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import NumberFlow, { type Format } from "@number-flow/react";
import dynamic from "next/dynamic";
/* dnd kit only loads when the Recruitment pipeline is opened. */
const CandidateKanban = dynamic(() => import("./kanban"), {
  ssr: false,
  loading: () => <div className="card empty">Loading pipeline…</div>,
});
import { seedDB, tenants, roles, type DB, type Role, type Row } from "@/lib/seed";
import { money, payrollLine, leaveDays, attendanceHours, completion, slugId, toCsv } from "@/lib/logic.mjs";
import { parseCommand, explainPayslip, payrollChecks, parseCsv, suggestMapping, validateImport, extractPolicyRules, morningBrief } from "@/lib/differentiation.mjs";
import { MobileApp, SmartAttendance, PayrollSimulator, EmployeeTimeline, ComplianceCalendar, ShiftSwaps, OnboardingJourneys, Pulse, DocumentVault } from "./wow";
import { simulatePayroll, complianceCalendar, shiftSwapMatches, onboardingProgress, pulseSummary } from "@/lib/wow.mjs";

const NAV = [
  ["dashboard", "◈", "Dashboard"], ["command", "✦", "Command Center"], ["mobile", "📱", "Employee Mobile"], ["people", "👥", "People"], ["recruitment", "🎯", "Recruitment"],
  ["lifecycle", "🔄", "Lifecycle"], ["attendance", "🕘", "Attendance"], ["leave", "🌴", "Leave"],
  ["payroll", "💳", "Payroll"], ["performance", "📈", "Performance"], ["learning", "🎓", "Learning"],
  ["assets", "💻", "Assets & IT"], ["expenses", "🧾", "Expenses"], ["helpdesk", "🛎️", "Helpdesk"],
  ["announcements", "📣", "Announcements"], ["compliance", "🧭", "Compliance"], ["pulse", "💬", "Pulse"], ["vault", "🗄️", "Document Vault"], ["reports", "📊", "Reports"], ["audit", "🛡️", "Audit & Alerts"],
  ["settings", "⚙️", "Settings"],
] as const;
type View = typeof NAV[number][0];
const AR: Record<string, string> = { Dashboard: "لوحة القيادة", "Command Center": "مركز القيادة", People: "الموظفون", Recruitment: "التوظيف", Lifecycle: "دورة حياة الموظف", Attendance: "الحضور", Leave: "الإجازات", Payroll: "الرواتب", Performance: "الأداء", Learning: "التعلم", "Assets & IT": "الأصول وتقنية المعلومات", Expenses: "المصروفات", Helpdesk: "الدعم", Announcements: "الإعلانات", Reports: "التقارير", "Audit & Alerts": "التدقيق والتنبيهات", Settings: "الإعدادات", "Employee Mobile": "موبايل الموظف", Compliance: "الامتثال", Pulse: "نبض الموظفين", "Document Vault": "خزنة المستندات" };
const SUB: Record<string, string> = { dashboard: "People analytics at a glance", command: "Copilot, payroll confidence, WhatsApp simulator, migration and policy workflows", people: "Directory, departments and org chart", recruitment: "Jobs and candidate pipeline", lifecycle: "Onboarding and offboarding checklists", attendance: "Clock-in, shifts and timesheets", leave: "Balances, requests and approvals", payroll: "Configurable components, runs and payslips", performance: "Goals, reviews and 360 feedback", learning: "Courses and mandatory training", assets: "Devices, access and IT provisioning", expenses: "Claims and approvals", helpdesk: "Employee requests and tickets", announcements: "Company news, documents and policies", reports: "Exports and workforce insights", audit: "Who did what, and what needs attention", settings: "Company, roles and permissions", mobile: "Passkey PWA, QR/GPS attendance, offline queue and self-service", compliance: "Egypt & Saudi deadlines with owners and next actions", pulse: "Anonymous engagement pulse and retention support signals", vault: "Contracts, HR letters, permits, e-sign and expiry search" };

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

/* Motion (MIT) easing — cubic-bezier curves in the spirit of Bézier Easing
   references (easeOutQuint / easeInOutCubic); no extra package needed.
   All motion is wrapped in <MotionConfig reducedMotion="user">, and
   NumberFlow respects the OS reduced-motion preference by default. */
const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
const EASE_IN_OUT: [number, number, number, number] = [0.65, 0, 0.35, 1];
const USD: Format = { style: "currency", currency: "USD", maximumFractionDigits: 0 };
/* NumberFlow (MIT): KPI numbers roll to their new value when data changes.
   Western numerals (en-US) to match the rest of the UI in both languages. */
const Num = ({ value, format }: { value: number; format?: Format }) => (
  <NumberFlow value={value} locales="en-US" format={format} />
);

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
  const [command, setCommand] = useState("");
  const [copilot, setCopilot] = useState<any[]>([{ from: "assistant", text: "Ask in Arabic or English: «رصيد إجازتي كام؟», “Explain Sara's payslip”, or “What needs approval?”" }]);
  const [pendingAction, setPendingAction] = useState<any>(null);
  const [waPersona, setWaPersona] = useState<"employee" | "manager">("employee");
  const [waInput, setWaInput] = useState("");
  const [waMessages, setWaMessages] = useState<any[]>([
    { from: "system", text: "Integration-ready simulator — no WhatsApp message is sent from this demo." },
    { from: "bot", text: "أهلاً Sara 👋 اكتبي: رصيد إجازتي، أو اطلبي إجازة، أو اسألي عن قسيمة الراتب." },
  ]);
  const [csvText, setCsvText] = useState("اسم الموظف,الإيميل,القسم,المسمى الوظيفي,الراتب,المدير,الموقع,IBAN\nAli Hassan,ali.hassan@example.com,Engineering,Frontend Engineer,3600,Omar Adel,Cairo,EG123\nMona Samy,ali.hassan@example.com,,Designer,bad,,Alexandria,\nSara Nabil,sara.nabil@novatech.example,Engineering,Senior Frontend Engineer,4800,Omar Adel,Cairo,EG999\nNo Email,,People,HR Specialist,2800,Mona Fathy,Cairo,EG555");
  const [csvMapping, setCsvMapping] = useState<any>(null);
  const [policyText, setPolicyText] = useState("Annual leave must be requested 5 days in advance. Requests more than 7 days need HR Manager and Finance approval within 12 hours. Probation is 3 months. Approved overtime is paid at 1.5x. Employees may work remote 2 days per week. Escalate unanswered approvals after 48 hours.");
  const [policyRules, setPolicyRules] = useState<any>(null);
  const [explainEmployee, setExplainEmployee] = useState("Sara Nabil");
  const db = dbs[tenantId];
  const tenant = tenants.find((t) => t.id === tenantId)!;
  const settings = db.settings[0];
  const parsedCsv = useMemo(() => parseCsv(csvText), [csvText]);
  const effectiveMapping = csvMapping || suggestMapping(parsedCsv.headers);
  const importReport = useMemo(() => validateImport(parsedCsv, effectiveMapping, db.employees), [parsedCsv, effectiveMapping, db.employees]);

  useEffect(() => {
    const p = new URLSearchParams(location.search);
    try {
      const saved = localStorage.getItem("clearcrew-v2") || localStorage.getItem("sijna-v2") || localStorage.getItem("peopleops-v2");
      if (saved) { const s = JSON.parse(saved); const merged = Object.fromEntries(tenants.map((t) => [t.id, { ...seedDB(t.name, t.scale), ...(s.dbs?.[t.id] || {}) }])); setDbs(merged); setTenantId(s.tenantId); setLang(s.lang || "en"); }
    } catch { /* fresh demo */ }
    if (p.get("demo")) setRole((roles as readonly string[]).includes(p.get("demo")!) ? p.get("demo") as Role : "Admin");
    if (p.get("view")) setView(p.get("view") as View);
    if (p.get("lang") === "ar") setLang("ar");
    setReady(true);
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => undefined);
  }, []);
  useEffect(() => { if (ready) localStorage.setItem("clearcrew-v2", JSON.stringify({ dbs, tenantId, lang })); }, [dbs, tenantId, lang, ready]);

  const can = (v: View) => role === "Admin" || role === "HR Manager" || (role === "Manager" && !["payroll", "settings"].includes(v)) || (role === "Employee" && !["payroll", "settings", "reports", "audit", "recruitment"].includes(v));
  const canApprove = role === "Admin" || role === "HR Manager" || role === "Manager";
  const canPayroll = role === "Admin" || role === "HR Manager";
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
    <MotionConfig reducedMotion="user">
    <div className="login">
      <section className="left">
        <div className="brand" dir="ltr" style={{ padding: 0 }}><div className="logo" aria-hidden="true">C</div><div><b>ClearCrew</b><span>Clear people. Clear pay.</span></div></div>
        <h1>كل رحلة الموظف، في مكان واحد هادئ.</h1>
        <p>توظيف وتهيئة وحضور وإجازات ورواتب وأداء وتعلّم وأصول ودعم — لفرق مصر والمنطقة العربية، بالعربي والإنجليزي، من غير تعقيد الأنظمة العملاقة.</p>
        <div className="feats">
          <div>🎯 <b>Recruitment ATS</b><br />Pipeline from application to offer</div>
          <div>💳 <b>Configurable payroll</b><br />Components, runs and payslips</div>
          <div>🔄 <b>Lifecycle automation</b><br />Onboarding & offboarding checklists</div>
          <div>✦ <b>Command Center</b><br />Arabic Copilot, payroll confidence & WhatsApp simulator</div>
          <div>📱 <b>Employee Mobile</b><br />Passkey PWA, QR/GPS attendance & offline queue</div>
          <div>🧭 <b>Compliance + Pulse</b><br />Egypt/KSA deadlines and anonymous team health</div>
        </div>
      </section>
      <section className="right"><div className="loginbox">
        <h2>أهلًا بعودتك</h2><p>اختر دورًا تجريبيًا للاستكشاف. لا كلمة مرور — هذه نسخة عرض ببيانات تجريبية محفوظة في متصفحك.</p>
        {(["Admin", "HR Manager", "Manager", "Employee"] as Role[]).map((r, i) => (
          <motion.button key={r} className="rolecard" onClick={() => setRole(r)}
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.38, delay: 0.08 + i * 0.07, ease: EASE_OUT }}
            whileHover={{ y: -2 }} whileTap={{ scale: 0.99 }}>
            <span className="avatar">{initials(r)}</span>
            <span><b>{r}</b><span>{r === "Admin" ? "Full access incl. payroll & settings" : r === "HR Manager" ? "People operations end to end" : r === "Manager" ? "Team, approvals, performance" : "Self-service view"}</span></span>
          </motion.button>
        ))}
        <p style={{ fontSize: 12.5 }}>Demo data only. Production deployments add real authentication, a database and country payroll rules.</p>
      </div></section>
    </div>
    </MotionConfig>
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

  const confidence = payrollChecks(db.employees, settings, db.payslips, db.attendance, "December 2026");
  const brief = morningBrief(db);
  const effectivePolicy = policyRules || extractPolicyRules(policyText);
  const selfEmployee = db.employees.find((e) => e.name === "Sara Nabil") || db.employees[0];
  const isArabic = (text: string) => /[\u0600-\u06FF]/.test(text) || lang === "ar";

  const answerCommand = (input: string) => {
    const parsed = parseCommand(input, db.employees);
    const ar = isArabic(input);
    const employee = db.employees.find((e) => e.name === parsed.employeeName) || selfEmployee;
    let text = "";
    let actionView: View | undefined;
    let pending: any = null;
    switch (parsed.intent) {
      case "leave_balance":
        text = ar ? `${employee.name} لديه/لديها ${employee.leaveBalance} يوم إجازة متبقٍ. آخر طلبات: ${db.leave.filter((l) => l.employee === employee.name).map((l) => `${l.type} (${l.status})`).join("، ") || "لا توجد طلبات"}.`
          : `${employee.name} has ${employee.leaveBalance} leave day(s) remaining.`;
        actionView = "leave"; break;
      case "leave_request": {
        const days = parsed.days || 1;
        const start = parsed.startDate || "2027-01-04";
        const endDate = new Date(start + "T00:00:00Z"); endDate.setUTCDate(endDate.getUTCDate() + Math.max(0, days - 1));
        const end = endDate.toISOString().slice(0, 10);
        pending = { kind: "leave_request", employee: employee.name, days, start, end };
        text = ar ? `جاهز أقدّم طلب إجازة ${days} يوم لـ${employee.name} من ${start} إلى ${end}. ده إجراء كتابة، أكّد قبل التنفيذ.`
          : `Ready to request ${days} day(s) for ${employee.name}, ${start} → ${end}. This writes data, so please confirm.`;
        break;
      }
      case "approve_leave": {
        const req = db.leave.find((l) => l.status === "Pending" && (!parsed.employeeName || l.employee === parsed.employeeName));
        if (!req) text = ar ? "لا توجد طلبات إجازة معلقة مطابقة." : "No matching pending leave request.";
        else if (!canApprove) text = ar ? "دورك الحالي لا يسمح باعتماد الإجازات." : "Your current role cannot approve leave.";
        else { pending = { kind: "approve_leave", leave: req }; text = ar ? `جاهز أعتمد إجازة ${req.employee} (${req.days} يوم). أكّد قبل التنفيذ.` : `Ready to approve ${req.employee}'s ${req.days}-day leave. Please confirm.`; }
        actionView = "leave"; break;
      }
      case "payslip_explanation": {
        if (!canPayroll && employee.name !== selfEmployee.name) text = ar ? "تقدر تشوف شرح قسيمة راتبك فقط في هذا الدور." : "This role can explain only your own payslip.";
        else { const ex = explainPayslip(employee, settings); text = ar ? `${ex.summaryAr} الإجمالي ${money(ex.gross)}، الخصومات ${money(ex.deductions)}، الصافي ${money(ex.net)}.` : `${ex.summary} Gross ${money(ex.gross)}, deductions ${money(ex.deductions)}, net ${money(ex.net)}.`; setExplainEmployee(employee.name); }
        actionView = "command"; break;
      }
      case "attendance_exceptions": {
        const late = db.attendance.filter((a) => ["Late", "Absent"].includes(a.status));
        const missing = db.employees.filter((e) => !db.attendance.some((a) => a.employee === e.name));
        text = ar ? `استثناءات الحضور: ${late.map((a) => `${a.employee} (${a.status})`).join("، ") || "لا تأخير"}؛ و${missing.length} موظف بلا سجل حضور في الفترة التجريبية.`
          : `Attendance exceptions: ${late.map((a) => `${a.employee} (${a.status})`).join(", ") || "none late"}; ${missing.length} employee(s) have no attendance record in the demo period.`;
        actionView = "attendance"; break;
      }
      case "pending_approvals": {
        const expenses = db.expenses.filter((x) => x.status === "Pending").length;
        const sheets = db.timesheets.filter((x) => x.status === "Submitted").length;
        text = ar ? `المعلّق الآن: ${pendingLeave} إجازة، ${expenses} مصروف، ${sheets} timesheet. الأولوية لطلبات الإجازة الأقرب تاريخًا.`
          : `Waiting now: ${pendingLeave} leave, ${expenses} expense and ${sheets} timesheet approval(s).`;
        actionView = "leave"; break;
      }
      case "document_expiry": {
        const docs = db.documents.filter((d) => d.expiryDate).sort((a, b) => a.expiryDate.localeCompare(b.expiryDate));
        text = docs.length ? (ar ? `أقرب المستندات للانتهاء: ${docs.map((d) => `${d.title} — ${d.expiryDate}`).join("؛ ")}.` : `Nearest document expiries: ${docs.map((d) => `${d.title} — ${d.expiryDate}`).join("; ")}.`)
          : (ar ? "لا توجد تواريخ انتهاء مسجلة." : "No document expiry dates recorded.");
        actionView = "announcements"; break;
      }
      case "payroll_summary":
        text = canPayroll ? (ar ? `ملخص الرواتب: ${db.employees.length} موظف، إجمالي ${money(confidence.totals.gross)}، صافي ${money(confidence.totals.net)}، وثقة التشغيل ${confidence.score}/100 (${confidence.status}).` : `Payroll: ${db.employees.length} employees, gross ${money(confidence.totals.gross)}, net ${money(confidence.totals.net)}, confidence ${confidence.score}/100 (${confidence.status}).`)
          : (ar ? "ملخص رواتب الشركة متاح لأدوار Admin وHR فقط." : "Company payroll summary is restricted to Admin/HR roles.");
        actionView = "command"; break;
      case "headcount":
        text = ar ? `عدد الموظفين ${db.employees.length} في ${db.departments.length} أقسام. أكبر قسم: ${[...deptCounts].sort((a, b) => b.n - a.n)[0]?.name || "—"}.`
          : `Headcount is ${db.employees.length} across ${db.departments.length} departments.`;
        actionView = "people"; break;
      case "morning_brief":
        text = brief.slice(0, 3).map((x: any, i: number) => `${i + 1}. ${x.title}`).join(" · ") || "No urgent actions.";
        actionView = "dashboard"; break;
      case "payroll_simulation": {
        if (!canPayroll) text = ar ? "محاكاة الرواتب متاحة لأدوار Admin وHR فقط." : "Payroll simulation is restricted to Admin/HR.";
        else { const sim = simulatePayroll(employee, settings, { salaryDelta: 500 }); text = ar ? `لو زودنا مرتب ${employee.name} 500: الصافي يزيد ${money(sim.delta.net)} وتكلفة الشركة تزيد ${money(sim.delta.employerCost)} شهريًا، من غير تغيير الرواتب الحية.` : `A +500 raise for ${employee.name} adds ${money(sim.delta.net)} net and ${money(sim.delta.employerCost)} employer cost monthly, without changing live payroll.`; }
        actionView = "payroll"; break;
      }
      case "compliance": {
        const items = complianceCalendar(db.complianceItems || []).slice(0, 3);
        text = ar ? `أقرب مواعيد الامتثال: ${items.map((x: any) => `${x.title} (${x.due})`).join("؛ ")}.` : `Nearest compliance deadlines: ${items.map((x: any) => `${x.title} (${x.due})`).join("; ")}.`;
        actionView = "compliance"; break;
      }
      case "shift_swap": {
        const swap = (db.shiftSwaps || []).find((x: Row) => x.status === "Open") || (db.shiftSwaps || [])[0];
        const matches = swap ? shiftSwapMatches(swap, db.employees, db.attendance) : [];
        text = swap ? (ar ? `أفضل بديل لشيفت ${swap.employee}: ${matches[0]?.employee || "لا يوجد"} (${matches[0]?.score || 0}/100).` : `Best swap match for ${swap.employee}: ${matches[0]?.employee || "none"} (${matches[0]?.score || 0}/100).`) : "No open shift swap.";
        actionView = "attendance"; break;
      }
      case "onboarding": {
        const journey = (db.onboardingJourneys || [])[0];
        const progress = journey ? onboardingProgress(journey) : { percent: 0, nextTask: null };
        text = journey ? (ar ? `رحلة ${journey.employee}: ${progress.percent}% مكتملة، والخطوة الجاية ${progress.nextTask?.label || "خلصت"}.` : `${journey.employee}'s onboarding is ${progress.percent}% complete; next is ${progress.nextTask?.label || "complete"}.`) : "No onboarding journey.";
        actionView = "lifecycle"; break;
      }
      case "pulse": {
        const summary = pulseSummary(db.pulseResponses || []);
        text = ar ? `نبض الموظفين: ${summary.responses} رد مجهول، الانتماء ${summary.belonging}/5، الطاقة ${summary.energy}/5، ضغط الشغل ${summary.workload}/5.` : `Pulse: ${summary.responses} anonymous responses, belonging ${summary.belonging}/5, energy ${summary.energy}/5, workload ${summary.workload}/5.`;
        actionView = "pulse"; break;
      }
      case "document_vault":
        text = ar ? "فتحت خزنة المستندات: ابحث بالعربي أو English عن عقد، iqama، أو شهادة مرتب." : "Open Document Vault and search in Arabic or English for contract, iqama or salary certificate.";
        actionView = "vault"; break;
      case "mobile_attendance":
        text = ar ? "افتح موبايل الموظف: دخول بالبصمة/Passkey، حضور QR/GPS، ولو النت قطع الطلب بيتحفظ Offline ويتزامن بعدين." : "Open Employee Mobile: passkey unlock, QR/GPS attendance, and offline queue with later sync.";
        actionView = "mobile"; break;
      default:
        text = ar ? "مش متأكد من الطلب. جرّب: رصيد إجازتي كام؟ / اشرح مرتبي / مين اتأخر؟ / إيه مستني موافقة؟"
          : "I could not map that safely. Try: leave balance, explain my payslip, attendance exceptions, or pending approvals.";
    }
    return { parsed, text, actionView, pending };
  };

  const runCopilot = (input = command) => {
    const clean = input.trim(); if (!clean) return;
    const result = answerCommand(clean);
    setCopilot((prev) => [...prev, { from: "user", text: clean }, { from: "assistant", text: result.text, intent: result.parsed.intent, actionView: result.actionView }]);
    setPendingAction(result.pending);
    setCommand("");
  };
  const confirmPending = () => {
    if (!pendingAction) return;
    if (pendingAction.kind === "leave_request") {
      mutate((d) => { d.leave.unshift({ id: slugId("LV"), employee: pendingAction.employee, type: "Annual", start: pendingAction.start, end: pendingAction.end, days: leaveDays(pendingAction.start, pendingAction.end) || pendingAction.days, status: "Pending", reason: "Requested via ClearCrew Copilot" }); return d; }, `Leave requested for ${pendingAction.employee}`);
      setCopilot((prev) => [...prev, { from: "assistant", text: `✓ Submitted for approval: ${pendingAction.employee}, ${pendingAction.start} → ${pendingAction.end}.` }]);
    }
    if (pendingAction.kind === "approve_leave") {
      decideLeave(pendingAction.leave, "Approved");
      setCopilot((prev) => [...prev, { from: "assistant", text: `✓ Approved leave for ${pendingAction.leave.employee}. Balance updated.` }]);
    }
    setPendingAction(null);
  };

  const sendWhatsApp = (input = waInput) => {
    const clean = input.trim(); if (!clean) return;
    const result = answerCommand(clean);
    setWaMessages((prev) => [...prev, { from: waPersona, text: clean }, { from: "bot", text: result.text, pending: result.pending }]);
    if (result.pending) setPendingAction({ ...result.pending, channel: "whatsapp" });
    setWaInput("");
  };
  const confirmWhatsApp = () => {
    confirmPending();
    setWaMessages((prev) => [...prev, { from: "bot", text: "✓ تم التنفيذ في الديمو وتسجيله في Audit Log. في الإنتاج تصل رسالة تأكيد عبر WhatsApp Business API." }]);
  };

  const importValidEmployees = () => {
    const valid = importReport.records.filter((r: any) => r.valid);
    if (!valid.length) return;
    if (!confirm(`Import ${valid.length} valid employee(s) into this demo tenant?`)) return;
    mutate((d) => {
      d.employees = [...valid.map((r: any) => ({ id: slugId("EMP"), name: r.name, email: r.email, dept: r.dept || "People", role: r.role || "Employee", salary: r.salary || 0, allowances: Math.round((r.salary || 0) * .12), overtime: 0, bonus: 0, deductions: 0, manager: r.manager || "—", location: r.location || "Cairo", type: "Full-time", status: "Active", phone: "", iban: r.iban || "", previousSalary: r.salary || 0, joined: new Date().toISOString().slice(0, 10), leaveBalance: 21 })), ...d.employees];
      return d;
    }, `Migration Autopilot imported ${valid.length} employee(s)`);
  };

  const savePolicyWorkflow = () => {
    mutate((d) => {
      d.documents.unshift({ id: slugId("DOC"), title: `Policy workflow — ${new Date().toISOString().slice(0, 10)}`, category: "Workflow", version: "v1.0", updated: new Date().toISOString().slice(0, 10), visibility: "Managers", workflow: effectivePolicy });
      d.notifications.unshift({ id: slugId("NTF"), title: "Policy workflow saved", detail: `${effectivePolicy.approver} → ${effectivePolicy.secondApprover} for requests over ${effectivePolicy.approvalThresholdDays} days`, time: "Just now", read: false });
      return d;
    }, "Policy-to-Workflow saved");
  };


  const MorningBriefCard = ({ compact = false }: { compact?: boolean }) => (
    <div className="card briefcard">
      <div className="sectionhead"><div><h3>{lang === "ar" ? "ملخص المدير الصباحي" : "Manager Morning Brief"}</h3><span className="hint">{lang === "ar" ? "أهم الإجراءات مرتبة بالأولوية" : "Prioritized actions and risks for today"}</span></div><span className="pill gold">{brief.length} actions</span></div>
      {brief.slice(0, compact ? 4 : 8).map((item: any) => (
        <div className="briefrow" key={item.title}>
          <span className={`priority ${item.priority >= 90 ? "hot" : item.priority >= 78 ? "warm" : ""}`}>{item.priority}</span>
          <span><b>{item.title}</b><small>{item.detail}</small></span>
          <button className="btn sm" onClick={() => go(item.view as View)}>{item.action} →</button>
        </div>
      ))}
      {!brief.length && <div className="empty">No urgent actions. Enjoy the calm.</div>}
    </div>
  );

  const CopilotPanel = () => (
    <div className="card copilot">
      <div className="sectionhead"><div><h3>✦ ClearCrew Copilot</h3><span className="hint">Deterministic Arabic/English command parser — safe demo actions, confirmation before writes.</span></div><span className="pill blue">No LLM required</span></div>
      <div className="chatlog">
        {copilot.map((m, i) => <div className={`bubble ${m.from}`} key={i}><span>{m.text}</span>
          {m.intent && <small>Intent: {m.intent}</small>}
          {m.actionView && <button className="btn sm" onClick={() => go(m.actionView)}>Open related module →</button>}
        </div>)}
      </div>
      {pendingAction && <div className="confirmbox"><b>Confirm write action</b><span>{pendingAction.kind === "leave_request" ? `Submit leave for ${pendingAction.employee}` : `Approve leave for ${pendingAction.leave?.employee}`}</span>
        <span><button className="btn sm primary" onClick={confirmPending}>Confirm</button>{" "}<button className="btn sm" onClick={() => setPendingAction(null)}>Cancel</button></span></div>}
      <div className="chips">
        {["رصيد إجازتي كام؟", "عايز إجازة 3 أيام من 2027-01-04", "اشرح مرتبي", "مين اتأخر النهارده؟", "لو زودنا المرتب 500؟", "تقويم الامتثال", "تبديل شيفت", "نبض الموظفين", "حضور من الموبايل"].map((q) => <button key={q} onClick={() => runCopilot(q)}>{q}</button>)}
      </div>
      <form className="commandbar" onSubmit={(e) => { e.preventDefault(); runCopilot(); }}>
        <input value={command} onChange={(e) => setCommand(e.target.value)} placeholder="Ask ClearCrew… اسأل بالعربي أو English" aria-label="ClearCrew command" />
        <button className="btn primary">Run</button>
      </form>
    </div>
  );

  const PayrollConfidence = () => {
    const employee = db.employees.find((e) => e.name === explainEmployee) || selfEmployee;
    const explanation = explainPayslip(employee, settings);
    if (!canPayroll) return <div className="card empty">Payroll Confidence Center is available to Admin and HR Manager roles. Employees can use Copilot to explain their own payslip.</div>;
    return <div className="grid" style={{ gap: 16 }}>
      <div className="grid g3">
        <div className="card confidence"><span className="hint">Payroll confidence</span><div className="score"><span dir="ltr"><Num value={confidence.score} /><small>/100</small></span></div><Pill v={confidence.status} />
          <div className="bar" style={{ marginTop: 14 }}><i style={{ width: confidence.score + "%" }} /></div>
          <p className="hint">Pre-run checks across salary changes, bank details, duplicates, overtime, negative net and attendance gaps.</p></div>
        <div className="card"><h3>Run totals</h3><span className="hint">December 2026 demo period</span>
          <div className="metricrows"><span>Employees <b>{confidence.totals.employees}</b></span><span>Gross <b>{money(confidence.totals.gross)}</b></span><span>Net <b>{money(confidence.totals.net)}</b></span><span>Critical / High / Medium <b>{confidence.totals.critical} / {confidence.totals.high} / {confidence.totals.medium}</b></span></div></div>
        <div className="card"><h3>Explain this payslip</h3><span className="hint">Plain-language breakdown</span>
          <select className="fullselect" value={employee.name} onChange={(e) => setExplainEmployee(e.target.value)}>{db.employees.map((e) => <option key={e.id}>{e.name}</option>)}</select>
          <p style={{ lineHeight: 1.55 }}>{lang === "ar" ? explanation.summaryAr : explanation.summary}</p>
          <div className="metricrows">{explanation.lines.map((line: any) => <span key={line.label}>{lang === "ar" ? line.labelAr : line.label}<b>{money(line.amount)}</b></span>)}<span><b>Net</b><b>{money(explanation.net)}</b></span></div>
        </div>
      </div>
      <div className="card" style={{ padding: 6 }}>
        <div className="sectionhead" style={{ padding: "12px 14px 4px" }}><div><h3>Anomalies to fix before locking payroll</h3><span className="hint">Seeded demo risks are intentional so the checks are visible.</span></div><button className="btn sm" onClick={() => go("payroll")}>Open payroll →</button></div>
        <table><thead><tr><th>Severity</th><th>Employee</th><th>Check</th><th>Evidence</th><th>Recommended fix</th></tr></thead>
          <tbody>{confidence.issues.map((issue: any) => <tr key={issue.id}><td><span className={`pill ${issue.severity === "critical" ? "red" : issue.severity === "high" ? "amber" : "blue"}`}>{issue.severity}</span></td><td><b>{issue.employee || "All"}</b></td><td>{issue.title}</td><td>{issue.detail}</td><td>{issue.fix}</td></tr>)}</tbody></table>
        {!confidence.issues.length && <div className="empty">No anomalies found. Payroll is ready to lock.</div>}
      </div>
    </div>;
  };

  const WhatsAppSimulator = () => (
    <div className="grid g2">
      <div className="phone">
        <div className="phonehead"><span className="avatar">C</span><span><b>ClearCrew</b><small>Simulator · integration-ready</small></span><span className="pill green">Demo</span></div>
        <div className="walog">
          {waMessages.map((m, i) => <div className={`wabubble ${m.from}`} key={i}>{m.text}
            {m.pending && pendingAction?.channel === "whatsapp" && <div className="waactions"><button onClick={confirmWhatsApp}>تأكيد ✓</button><button onClick={() => setPendingAction(null)}>إلغاء</button></div>}
          </div>)}
        </div>
        <div className="chips wa">
          {(waPersona === "employee" ? ["رصيد إجازتي كام؟", "عايز إجازة يومين من 2027-01-04", "اشرح مرتبي"] : ["إيه مستني موافقة؟", "اعتمد إجازة Sara Nabil", "مين اتأخر النهارده؟"]).map((q) => <button key={q} onClick={() => sendWhatsApp(q)}>{q}</button>)}
        </div>
        <form className="commandbar" onSubmit={(e) => { e.preventDefault(); sendWhatsApp(); }}>
          <input value={waInput} onChange={(e) => setWaInput(e.target.value)} placeholder="اكتب رسالة…" aria-label="WhatsApp simulator message" />
          <button className="btn primary">Send</button>
        </form>
      </div>
      <div className="card">
        <h3>WhatsApp-first HR</h3><span className="hint">The channel employees already open every day — simulated honestly until a WhatsApp Business API number is connected.</span>
        <div className="tabs" style={{ margin: "16px 0" }}>
          <button className={waPersona === "employee" ? "on" : ""} onClick={() => setWaPersona("employee")}>Employee flow</button>
          <button className={waPersona === "manager" ? "on" : ""} onClick={() => setWaPersona("manager")}>Manager flow</button>
        </div>
        <div className="metricrows">
          <span>Leave balance & request <b>Working in simulator</b></span>
          <span>Payslip explanation <b>Working in simulator</b></span>
          <span>Manager approval <b>Confirmation required</b></span>
          <span>Live WhatsApp delivery <b>Roadmap: Business API + templates + opt-in</b></span>
          <span>Identity & audit <b>Phone mapping + webhook signature in production</b></span>
        </div>
        <p className="hint" style={{ marginTop: 14 }}>No message leaves this browser in the demo. Production needs a verified sender, approved templates, consent/opt-out, and server-side authorization.</p>
      </div>
    </div>
  );

  const MigrationAutopilot = () => {
    const fields: [string, string][] = [["name", "Full name *"], ["email", "Email *"], ["dept", "Department"], ["role", "Job title"], ["salary", "Salary"], ["manager", "Manager"], ["location", "Location"], ["iban", "IBAN"]];
    return <div className="grid" style={{ gap: 16 }}>
      <div className="card">
        <div className="sectionhead"><div><h3>Migration Autopilot</h3><span className="hint">CSV is parsed locally in your browser — nothing is uploaded to a server.</span></div><span className="pill green">Private by design</span></div>
        <div className="toolbar" style={{ marginTop: 14 }}>
          <label className="btn">Upload CSV<input type="file" accept=".csv,text/csv" hidden onChange={(e) => { const file = e.target.files?.[0]; if (!file) return; file.text().then((text) => { setCsvText(text); setCsvMapping(null); say(`Loaded ${file.name} locally`); }); }} /></label>
          <button className="btn" onClick={() => { setCsvMapping(null); say("Column mapping refreshed"); }}>Auto-map columns</button>
          <span className="sp" /><span className="pill">{importReport.summary.valid}/{importReport.summary.total} valid</span>
          <button className="btn primary" disabled={!importReport.summary.valid} onClick={importValidEmployees}>Import valid rows</button>
        </div>
        <textarea className="codearea" value={csvText} onChange={(e) => { setCsvText(e.target.value); setCsvMapping(null); }} aria-label="CSV data" />
        <h3 style={{ marginTop: 18 }}>Column mapping</h3><span className="hint">Arabic and English headers are auto-detected; adjust before importing.</span>
        <div className="mappinggrid">{fields.map(([field, label]) => <label key={field}><span>{label}</span>
          <select value={effectiveMapping[field] || ""} onChange={(e) => setCsvMapping({ ...effectiveMapping, [field]: e.target.value })}>
            <option value="">— Not mapped —</option>{parsedCsv.headers.map((h: string) => <option key={h} value={h}>{h}</option>)}
          </select></label>)}</div>
      </div>
      <div className="grid g4">
        {[["Rows", importReport.summary.total], ["Valid", importReport.summary.valid], ["Blocked", importReport.summary.invalid], ["Warnings", importReport.summary.warnings]].map(([label, value]) => <div className="card" key={label}><div className="hint">{label}</div><div style={{ fontSize: 28, fontWeight: 850 }}>{value}</div></div>)}
      </div>
      <div className="card" style={{ padding: 6 }}><table><thead><tr><th>Row</th><th>Employee</th><th>Email</th><th>Department</th><th>Salary</th><th>Validation</th></tr></thead>
        <tbody>{importReport.records.map((r: any) => <tr key={r.rowNumber}><td>{r.rowNumber}</td><td><b>{r.name || "—"}</b><br /><span className="hint">{r.role || "No title"}</span></td><td>{r.email || "—"}</td><td>{r.dept || "—"}</td><td>{r.salary ? money(r.salary) : "—"}</td>
          <td>{r.valid ? <span className="pill green">Ready</span> : <span className="pill red">Blocked</span>}<div className="hint">{[...r.errors, ...r.warnings].join(" · ") || "No issues"}</div></td></tr>)}</tbody></table></div>
    </div>;
  };

  const PolicyWorkflow = () => {
    const templates: Record<string, string> = {
      leave: "Annual leave must be requested 5 days in advance. Requests more than 7 days need HR Manager and Finance approval within 12 hours. Escalate unanswered approvals after 48 hours.",
      arabic: "يجب طلب الإجازة قبلها بـ ٤ أيام. الطلبات التي تزيد عن ٥ أيام تحتاج موافقة مدير الموارد البشرية والمالية خلال ٢٤ ساعة. فترة الاختبار ٣ شهور والعمل الإضافي مرة ونصف.",
      hybrid: "Employees may work remote 2 days per week. Probation is 3 months. Overtime requires manager approval and is paid at 1.5x. Respond to requests within 24 hours.",
    };
    const setRule = (key: string, value: any) => setPolicyRules({ ...effectivePolicy, [key]: value });
    return <div className="grid g2">
      <div className="card">
        <div className="sectionhead"><div><h3>Policy-to-Workflow</h3><span className="hint">Paste policy text; ClearCrew extracts editable rules deterministically.</span></div><span className="pill blue">Human review required</span></div>
        <div className="chips" style={{ margin: "14px 0" }}>{Object.keys(templates).map((name) => <button key={name} onClick={() => { setPolicyText(templates[name]); setPolicyRules(null); }}>{name === "arabic" ? "سياسة عربية" : name}</button>)}</div>
        <textarea className="codearea tall" value={policyText} onChange={(e) => { setPolicyText(e.target.value); setPolicyRules(null); }} aria-label="Policy text" />
        <div className="formgrid" style={{ marginTop: 14 }}>
          {[["approver", "First approver", "text"], ["secondApprover", "Second approver", "text"], ["noticeDays", "Notice days", "number"], ["approvalThresholdDays", "Second approval over (days)", "number"], ["slaHours", "Approval SLA (hours)", "number"], ["escalateAfterHours", "Escalate after (hours)", "number"], ["probationMonths", "Probation (months)", "number"], ["remoteDays", "Remote days / week", "number"]].map(([key, label, type]) => (
            <div className="field" key={key}><label>{label}</label><input type={type} value={effectivePolicy[key]} onChange={(e) => setRule(key, type === "number" ? Number(e.target.value) : e.target.value)} /></div>
          ))}
        </div>
      </div>
      <div className="card">
        <h3>Workflow preview</h3><span className="hint">What employees and managers will experience</span>
        <div className="workflow">
          <div><span>1</span><b>Employee submits request</b><small>At least {effectivePolicy.noticeDays} day(s) before leave starts</small></div>
          <div><span>2</span><b>{effectivePolicy.approver} reviews</b><small>SLA {effectivePolicy.slaHours} hours · balance and team coverage checked</small></div>
          <div><span>3</span><b>{effectivePolicy.secondApprover} second approval</b><small>Only when request exceeds {effectivePolicy.approvalThresholdDays} day(s)</small></div>
          <div><span>4</span><b>Escalation + audit</b><small>Escalate after {effectivePolicy.escalateAfterHours} hours; every decision logged</small></div>
          <div><span>5</span><b>Payroll & calendar sync</b><small>Approved leave updates balance, attendance expectations and payroll inputs</small></div>
        </div>
        <div className="metricrows" style={{ margin: "16px 0" }}>
          <span>Overtime multiplier <b>{effectivePolicy.overtimeMultiplier}x</b></span>
          <span>Probation <b>{effectivePolicy.probationMonths} months</b></span>
          <span>Remote allowance <b>{effectivePolicy.remoteDays} day(s)/week</b></span>
        </div>
        <button className="btn primary" onClick={savePolicyWorkflow}>Save workflow to documents</button>
        <p className="hint" style={{ marginTop: 12 }}>Extraction is a draft. HR must review legal wording before activation in production.</p>
      </div>
    </div>;
  };

  const CommandCenter = () => {
    const cur = tab || "copilot";
    return <div>
      <section className="hero commandhero beam"><div><h2>{lang === "ar" ? "مركز قيادة ClearCrew" : "ClearCrew Command Center"}</h2>
        <p>{lang === "ar" ? "اسأل، راجع ثقة الرواتب، جرّب واتساب، انقل بياناتك، وحوّل السياسات إلى workflows — من مكان واحد." : "Ask, verify payroll, simulate WhatsApp HR, migrate data and turn policy into workflow — from one place."}</p></div>
        <div className="stats"><div><b dir="ltr"><Num value={confidence.score} />/100</b><span>Payroll confidence</span></div><div><b><Num value={brief.length} /></b><span>Priority actions</span></div><div><b><Num value={pendingLeave} /></b><span>Leave approvals</span></div></div>
      </section>
      <div className="tabs" style={{ margin: "16px 0" }}>
        {[["copilot", "✦ Copilot"], ["brief", "☀ Morning Brief"], ["confidence", "💳 Payroll Confidence"], ["whatsapp", "💬 WhatsApp Simulator"], ["migration", "⇪ Migration Autopilot"], ["policy", "⚙ Policy-to-Workflow"], ["mobile", "📱 Employee Mobile"], ["compliance", "🧭 Compliance"], ["pulse", "💬 Pulse"], ["vault", "🗄️ Vault"]].map(([id, label]) =>
          <button key={id} className={cur === id ? "on" : ""} onClick={() => setTab(id)}>{label}</button>)}
      </div>
      {cur === "copilot" && <div className="grid g2"><CopilotPanel /><MorningBriefCard compact /></div>}
      {cur === "brief" && <MorningBriefCard />}
      {cur === "confidence" && <PayrollConfidence />}
      {cur === "simulator" && <PayrollSimulator db={db} canPayroll={canPayroll} />}
      {cur === "whatsapp" && <WhatsAppSimulator />}
      {cur === "migration" && <MigrationAutopilot />}
      {cur === "policy" && <PolicyWorkflow />}
      {cur === "mobile" && <MobileApp db={db} lang={lang} role={role} mutate={mutate} go={go} say={say} />}
      {cur === "compliance" && <ComplianceCalendar db={db} role={role} mutate={mutate} />}
      {cur === "pulse" && <Pulse db={db} role={role} mutate={mutate} say={say} />}
      {cur === "vault" && <DocumentVault db={db} role={role} mutate={mutate} />}
    </div>;
  };

  const Dashboard = () => (
    <div className="grid" style={{ gap: 18 }}>
      <section className="hero">
        <div><h2>{lang === "ar" ? `أهلاً بك في ${tenant.name}` : `Good morning, ${role}`}</h2>
          <p>{pendingLeave} leave request(s) awaiting approval · {db.candidates.filter((c) => c.stage === "Interview").length} candidates in interview · {db.tickets.filter((x) => x.status !== "Resolved").length} open helpdesk tickets.</p></div>
        <div className="stats"><div><b><Num value={db.employees.length} /></b><span>Employees</span></div><div><b><Num value={db.departments.length} /></b><span>Departments</span></div><div><b><Num value={payrollTotal} format={USD} /></b><span>Monthly net payroll</span></div></div>
      </section>
      <div className="grid g4">
        {[
          { ic: "👥", l: "Headcount", v: <Num value={db.employees.length} />, d: "+8% this quarter", up: true },
          { ic: "🕘", l: "Present today", v: <><Num value={present} />/<Num value={db.attendance.length} /></>, d: "94% attendance", up: true },
          { ic: "🎯", l: "Open roles", v: <Num value={db.jobs.filter((j) => j.status === "Open").length} />, d: `${db.candidates.length} active candidates`, up: true },
          { ic: "🌴", l: "Pending leave", v: <Num value={pendingLeave} />, d: "Needs approval", up: pendingLeave === 0 },
        ].map(({ ic, l, v, d, up }, i) => (
          <motion.div className="card kpi" key={l}
            initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, delay: i * 0.07, ease: EASE_OUT }}>
            <div><div className="l">{l}</div><div className="v">{v}</div><span className={up ? "up" : "down"}>{d}</span></div><div className="ic">{ic}</div>
          </motion.div>
        ))}
      </div>
      <div className="grid g2">
        <MorningBriefCard compact />
        <div className="card confidencecta beam">
          <div className="sectionhead"><div><h3>✦ Command Center</h3><span className="hint">Copilot · WhatsApp simulator · Migration · Policy workflows</span></div><span className="pill blue">New</span></div>
          <div className="score"><span dir="ltr"><Num value={confidence.score} /><small>/100 payroll confidence</small></span></div>
          <p className="hint">{confidence.issues.length} pre-run issue(s) found before payroll lock. Ask in Arabic or English, or open the full center.</p>
          <div className="chips"><button onClick={() => { go("command"); setTab("copilot"); }}>رصيد إجازتي كام؟</button><button onClick={() => { go("command"); setTab("confidence"); }}>Review payroll risks</button><button onClick={() => { go("command"); setTab("whatsapp"); }}>Try WhatsApp HR</button><button onClick={() => go("mobile")}>📱 Employee Mobile</button><button onClick={() => go("compliance")}>🧭 Compliance</button><button onClick={() => go("pulse")}>💬 Pulse</button></div>
        </div>
      </div>
      <div className="grid g3">
        <div className="card"><h3>Headcount by department</h3><span className="hint">Live from the employee directory</span>
          <div className="bars">{deptCounts.map((d, i) => <div className={`col ${i === 1 ? "hot" : ""}`} key={d.name}><b>{d.n}</b><i style={{ height: `${Math.max(14, d.n * 34)}px` }} /><label>{d.name}</label></div>)}</div></div>
        <div className="card"><h3>Workforce mix</h3><span className="hint">By employment type</span>
          <div className="donut" style={{ background: "conic-gradient(var(--green) 0 72%, var(--desk-2) 72% 90%, var(--seal) 90% 100%)" }}><div><span><b>{db.employees.length}</b><span>people</span></span></div></div>
          <div className="legend"><span><i style={{ background: "var(--green)" }} />Full-time · 72%</span><span><i style={{ background: "var(--desk-2)" }} />Remote · 18%</span><span><i style={{ background: "var(--seal)" }} />Probation · 10%</span></div></div>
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
        extra={<Tabs items={[["directory", "Directory"], ["timeline", "Life Timeline"], ["departments", "Departments"], ["org", "Org chart"]]} />} />
      {cur === "directory" && <Table coll="employees" rows={db.employees} cols={[
        ["name", "Employee", (r) => <Person name={r.name} sub={r.email} />], ["role", "Title"], ["dept", "Department"],
        ["manager", "Manager"], ["location", "Location"], ["type", "Type"], ["status", "Status"],
        ["leaveBalance", "Leave left", (r) => `${r.leaveBalance} days`]]} />}
      {cur === "timeline" && <EmployeeTimeline db={db} canPayroll={canPayroll} />}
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
    /* Single stage-change path for drag & drop (dnd kit) and the ← / → buttons:
       persists via mutate() → localStorage (clearcrew-v2) + audit log. */
    const moveToStage = (c: Row, next: string) => {
      if (next === c.stage) return;
      mutate((d) => { d.candidates = d.candidates.map((x) => x.id === c.id ? { ...x, stage: next } : x); return d; }, `${c.name} moved to ${next}`);
      if (next === "Offer") notify("Candidate reached Offer stage", `${c.name} · ${c.job}`);
    };
    const move = (c: Row, dir: number) =>
      moveToStage(c, stages[Math.min(stages.length - 2, Math.max(0, stages.indexOf(c.stage) + dir))]);
    const reorder = (activeId: string, overId: string) => mutate((d) => {
      const from = d.candidates.findIndex((x) => x.id === activeId);
      const to = d.candidates.findIndex((x) => x.id === overId);
      if (from < 0 || to < 0) return d;
      const [item] = d.candidates.splice(from, 1);
      d.candidates.splice(to, 0, item);
      return d;
    }, "Candidate order updated");
    return <div>
      <Toolbar coll={cur === "jobs" ? "jobs" : "candidates"} label={cur === "jobs" ? "Add job" : "Add candidate"}
        extra={<Tabs items={[["pipeline", "Pipeline"], ["jobs", "Jobs"]]} />} />
      {cur === "pipeline" ? <>
        <p className="hint" style={{ margin: "-6px 0 12px" }}>Drag cards between stages (or focus the ⠿ handle and use Space + arrow keys) — changes save instantly. The ← / → buttons work too.</p>
        <CandidateKanban
          stages={stages}
          candidates={filtered(db.candidates)}
          counts={Object.fromEntries(stages.map((s) => [s, db.candidates.filter((c) => c.stage === s).length]))}
          onMove={moveToStage}
          onReorder={reorder}
          onStep={move}
          onEdit={(c) => setModal({ coll: "candidates", row: c })}
        />
      </>
      : <Table coll="jobs" rows={db.jobs} cols={[["title", "Job"], ["dept", "Department"], ["location", "Location"], ["type", "Type"], ["applicants", "Applicants"], ["status", "Status"]]} />}
    </div>;
  };

  const Lifecycle = () => { const cur = tab || "journey"; return <div>
    <Toolbar coll={cur === "checklists" ? "lifecycle" : undefined} label="New checklist" extra={<Tabs items={[["journey", "30-Day Journey"], ["checklists", "Checklists"]]} />} />
    {cur === "journey" && <OnboardingJourneys db={db} mutate={mutate} />}
    {cur === "checklists" && <>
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
    </div>)}</div></>}
  </div>; };

  const Attendance = () => {
    const cur = tab || "today";
    const clock = () => mutate((d) => {
      const mine = d.attendance.find((a) => a.employee === "Sara Nabil") || d.attendance[0];
      if (mine && !mine.checkOut) { mine.checkOut = new Date().toTimeString().slice(0, 5); mine.status = "Present"; }
      return d;
    }, "Clocked out — timesheet updated");
    return <div>
      <Toolbar extra={<Tabs items={[["today", "Today"], ["smart", "Smart Attendance"], ["swaps", "Shift Swap Marketplace"], ["shifts", "Shifts"], ["timesheets", "Timesheets"]]} />} />
      {cur === "today" && <>
        <div className="grid g4" style={{ marginBottom: 16 }}>
          {([["Present", present], ["Late", db.attendance.filter((a) => a.status === "Late").length], ["Working now", db.attendance.filter((a) => !a.checkOut).length], ["Avg hours", db.attendance.reduce((s, a) => s + attendanceHours(a.checkIn, a.checkOut), 0) / Math.max(1, db.attendance.filter((a) => a.checkOut).length), { minimumFractionDigits: 1, maximumFractionDigits: 1 }]] as any[]).map(([l, v, fmt]: any) => <div className="card" key={l}><div className="hint">{l}</div><div style={{ fontSize: 27, fontWeight: 850 }}><Num value={v} format={fmt} /></div></div>)}
        </div>
        <div className="toolbar"><button className="btn primary" onClick={clock}>🕘 Clock out (demo: Sara Nabil)</button><span className="sp" /><button className="btn" onClick={() => exportCsv("attendance", db.attendance)}>⬇ Export CSV</button></div>
        <Table coll="attendance" rows={db.attendance} cols={[["employee", "Employee", (r) => <Person name={r.employee} />], ["date", "Date"], ["checkIn", "Check-in"], ["checkOut", "Check-out", (r) => r.checkOut || "—"], ["id", "Hours", (r) => attendanceHours(r.checkIn, r.checkOut) || "—"], ["shift", "Shift"], ["status", "Status"]]} />
      </>}
      {cur === "smart" && <SmartAttendance db={db} mutate={mutate} canApprove={canApprove} />}
      {cur === "swaps" && <ShiftSwaps db={db} mutate={mutate} canApprove={canApprove} />}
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
        <div style={{ fontSize: 26, fontWeight: 850, marginTop: 10 }}><Num value={e.leaveBalance} /> <span style={{ fontSize: 13, color: "var(--muted)" }}>days left</span></div>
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
      <Toolbar extra={<Tabs items={[["runs", "Runs"], ["confidence", "Confidence Center"], ["simulator", "Payroll Simulator"], ["payslips", "Payslips"], ["components", "Components"]]} />} />
      {cur === "runs" && <>
        <div className="hero" style={{ marginBottom: 16 }}><div><h2 style={{ fontSize: 20 }}>Next payroll</h2><p>Configurable demo rules: {settings.taxRate}% tax · {settings.socialRate}% social insurance. Country packs are added per deployment — no compliance claim is made by this demo.</p></div>
          <button className="btn primary" style={{ alignSelf: "center" }} onClick={runPayroll}>▶ Run payroll now</button></div>
        <Table coll="payrollRuns" rows={db.payrollRuns} cols={[["period", "Period"], ["employees", "Employees"], ["gross", "Gross", (r) => money(r.gross)], ["net", "Net", (r) => money(r.net)], ["date", "Date"], ["status", "Status"]]}
          actions={(r) => r.status !== "Paid" ? <button className="btn sm primary" onClick={() => mutate((d) => { d.payrollRuns = d.payrollRuns.map((x) => x.id === r.id ? { ...x, status: "Paid" } : x); return d; }, `Payroll ${r.period} marked paid`)}>Mark paid</button> : null} />
      </>}
      {cur === "confidence" && <PayrollConfidence />}
      {cur === "simulator" && <PayrollSimulator db={db} canPayroll={canPayroll} />}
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
    return <div><Toolbar coll={cur} label={cur === "announcements" ? "Publish announcement" : "Add document"} extra={<Tabs items={[["announcements", "Announcements"], ["vault", "Document Vault"], ["documents", "Documents & policies"]]} />} />
      {cur === "vault" ? <DocumentVault db={db} role={role} mutate={mutate} />
      : cur === "announcements" ? <div className="grid g3">{filtered(db.announcements).map((a) => <div className="card" key={a.id}>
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
        <button type="button" className="btn danger" onClick={() => { localStorage.removeItem("clearcrew-v2"); localStorage.removeItem("sijna-v2"); localStorage.removeItem("peopleops-v2"); location.reload(); }}>Reset demo data</button>
      </form>
      <p className="hint" style={{ marginTop: 14 }}>Multi-tenancy: use the company switcher in the sidebar — each tenant keeps isolated demo data. Production uses tenant-scoped database rows and server-side authorization.</p>
    </div>
    <div className="card"><h3>Roles & permissions (RBAC)</h3><span className="hint">Enforced in this demo UI; enforced server-side in production</span>
      <table className="matrix"><thead><tr><th>Capability</th><th>Admin</th><th>HR</th><th>Manager</th><th>Employee</th></tr></thead>
      <tbody>{[["People directory", 1, 1, 1, 1], ["Recruitment", 1, 1, 1, 0], ["Approve leave/expenses", 1, 1, 1, 0], ["Payroll", 1, 1, 0, 0], ["Reports & audit", 1, 1, 1, 0], ["Settings", 1, 1, 0, 0]].map(([cap, ...v]: any) =>
        <tr key={cap}><td>{cap}</td>{v.map((x: number, i: number) => <td key={i}>{x ? "✓" : "—"}</td>)}</tr>)}</tbody></table>
    </div>
  </div>;

  const views: Record<View, () => any> = { dashboard: Dashboard, command: CommandCenter, mobile: () => <MobileApp db={db} lang={lang} role={role} mutate={mutate} go={go} say={say} />, people: People, recruitment: Recruitment, lifecycle: Lifecycle, attendance: Attendance, leave: Leave, payroll: Payroll, performance: Performance, learning: Learning, assets: Assets, expenses: Expenses, helpdesk: Helpdesk, announcements: Announcements, compliance: () => <ComplianceCalendar db={db} role={role} mutate={mutate} />, pulse: () => <Pulse db={db} role={role} mutate={mutate} say={say} />, vault: () => <DocumentVault db={db} role={role} mutate={mutate} />, reports: Reports, audit: Audit, settings: Settings };
  const Current = views[can(view) ? view : "dashboard"];
  const navLabel = NAV.find((n) => n[0] === view)?.[2] || "Dashboard";

  return (
    <MotionConfig reducedMotion="user">
    <div className="shell" dir={lang === "ar" ? "rtl" : "ltr"}>
      <aside className="sidebar">
        <div className="brand" dir="ltr"><div className="logo" aria-hidden="true">C</div><div><b>ClearCrew</b><span>Clear people. Clear pay.</span></div></div>
        <div className="tenant"><label>Company / Tenant</label>
          <select aria-label="Company or tenant" value={tenantId} onChange={(e) => { setTenantId(e.target.value); say(`Switched to ${tenants.find((t) => t.id === e.target.value)?.name}`); }}>
            {tenants.map((t) => <option key={t.id} value={t.id}>{t.name} · {t.plan}</option>)}
          </select></div>
        <nav className="nav">{NAV.filter(([v]) => can(v)).map(([v, ic, label]) => (
          <button key={v} className={view === v ? "on" : ""} aria-current={view === v ? "page" : undefined} onClick={() => go(v)}>
            {view === v && <motion.span layoutId="nav-active" className="navactive" transition={{ duration: 0.32, ease: EASE_IN_OUT }} />}
            <span className="ic">{ic}</span><span>{t(label)}</span>
            {v === "leave" && pendingLeave > 0 && <span className="bdg">{pendingLeave}</span>}
            {v === "audit" && unread > 0 && <span className="bdg">{unread}</span>}
          </button>))}
        </nav>
        <div className="sidefoot">ClearCrew demo · data stays in your browser<br />Built with Next.js + TypeScript</div>
      </aside>
      <div className="main">
        <header className="topbar">
          <div><h1>{t(navLabel)}</h1><div className="sub">{SUB[view]}</div></div>
          <label className="search">🔍<input aria-label="Search this module" placeholder="Search this module…" value={query} onChange={(e) => setQuery(e.target.value)} /></label>
          <button className="btn" onClick={() => setLang(lang === "en" ? "ar" : "en")}>{lang === "en" ? "العربية" : "English"}</button>
          <button className="iconbtn" onClick={() => go("audit")} aria-label="Notifications">🔔{unread > 0 && <span className="dot" />}</button>
          <select className="rolepick" aria-label="Demo role" value={role} onChange={(e) => { setRole(e.target.value as Role); go("dashboard"); }}>
            {roles.map((r) => <option key={r}>{r}</option>)}
          </select>
          <span className="avatar">{initials(role)}</span>
          <button className="btn signout" onClick={() => setRole(null)}>Sign out</button>
        </header>
        <main className="content">
          {/* View transition (Motion). Current() is invoked, not mounted as a
              component: views are plain render functions with no hooks, and
              invoking them lets React reconcile the subtree in place instead
              of remounting it on every state change (which would replay
              entrance animations and drop input focus). */}
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={view} className="viewwrap"
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.28, ease: EASE_OUT }}>
              {Current()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <nav className="mobilenav" aria-label="Primary">{NAV.filter(([v]) => can(v)).map(([v, ic, label]) => (
        <button key={v} className={view === v ? "on" : ""} aria-current={view === v ? "page" : undefined} onClick={() => go(v)}>
          {view === v && <motion.span layoutId="mobilenav-active" className="navactive" transition={{ duration: 0.32, ease: EASE_IN_OUT }} />}
          <span className="ic" aria-hidden="true">{ic}</span><span>{t(label)}</span>
        </button>))}
      </nav>
      <AnimatePresence>
      {modal && <motion.div className="modalwrap" onClick={() => setModal(null)}
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2, ease: EASE_OUT }}>
        <motion.div className="modal" onClick={(e) => e.stopPropagation()}
          initial={{ opacity: 0, y: 16, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10, scale: 0.98 }}
          transition={{ duration: 0.3, ease: EASE_OUT }}>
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
      </motion.div></motion.div>}
      </AnimatePresence>

      <AnimatePresence>
      {payslip && <motion.div className="modalwrap" onClick={() => setPayslip(null)}
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2, ease: EASE_OUT }}>
        <motion.div className="modal" onClick={(e) => e.stopPropagation()}
          initial={{ opacity: 0, y: 16, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10, scale: 0.98 }}
          transition={{ duration: 0.3, ease: EASE_OUT }}>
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
      </motion.div></motion.div>}
      </AnimatePresence>
      <AnimatePresence>
        {toast && <motion.div className="toast" role="status"
          initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
          transition={{ duration: 0.3, ease: EASE_OUT }}>✓ {toast}</motion.div>}
      </AnimatePresence>
    </div>
    </MotionConfig>
  );
}
