import test from "node:test";
import assert from "node:assert/strict";
import { payrollLine, leaveDays, attendanceHours, completion, toCsv } from "../lib/logic.mjs";

test("payroll calculates gross, deductions and net", () => {
  const p = payrollLine({ salary: 5000, allowances: 500, overtime: 200, bonus: 300, deductions: 50 }, { taxRate: 10, socialRate: 7 });
  assert.equal(p.gross, 6000); assert.equal(p.tax, 600); assert.equal(p.social, 350); assert.equal(p.net, 5000);
});
test("leave excludes Fri/Sat weekend", () => { assert.equal(leaveDays("2026-12-27", "2027-01-02"), 5); });
test("attendance hours", () => { assert.equal(attendanceHours("09:00", "17:30"), 8.5); });
test("completion and csv", () => {
  assert.equal(completion([{ done: true }, { done: false }]), 50);
  assert.match(toCsv([{ name: 'A "B"', value: 1 }]), /"A ""B""/);
});
