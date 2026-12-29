export const money = (n, currency = "USD") =>
  new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 0 }).format(Number(n) || 0);

export function payrollLine(employee, config = {}) {
  const base = Number(employee.salary) || 0;
  const allowances = Number(employee.allowances) || 0;
  const overtime = Number(employee.overtime) || 0;
  const bonus = Number(employee.bonus) || 0;
  const gross = base + allowances + overtime + bonus;
  const tax = Math.round(gross * ((config.taxRate ?? 10) / 100));
  const social = Math.round(base * ((config.socialRate ?? 7) / 100));
  const other = Number(employee.deductions) || 0;
  const deductions = tax + social + other;
  return { base, allowances, overtime, bonus, gross, tax, social, other, deductions, net: gross - deductions };
}

export function leaveDays(start, end) {
  const a = new Date(start + "T00:00:00Z"), b = new Date(end + "T00:00:00Z");
  if (Number.isNaN(+a) || Number.isNaN(+b) || b < a) return 0;
  let days = 0;
  for (let d = new Date(a); d <= b; d.setUTCDate(d.getUTCDate() + 1)) {
    if (![5, 6].includes(d.getUTCDay())) days++; // Fri/Sat weekend (MENA default, configurable in production)
  }
  return days;
}

export function attendanceHours(checkIn, checkOut) {
  if (!checkIn || !checkOut) return 0;
  const [a, b] = [checkIn, checkOut].map((t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; });
  return Math.max(0, Math.round(((b - a) / 60) * 100) / 100);
}

export const completion = (items) => items.length ? Math.round((items.filter((x) => x.done).length / items.length) * 100) : 0;
export const slugId = (prefix) => `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
export function toCsv(rows) {
  if (!rows.length) return "";
  const keys = [...new Set(rows.flatMap((r) => Object.keys(r)))].filter((k) => typeof rows[0][k] !== "object");
  const esc = (v) => `"${String(v ?? "").replaceAll('"', '""')}"`;
  return [keys.join(","), ...rows.map((r) => keys.map((k) => esc(r[k])).join(","))].join("\n");
}
