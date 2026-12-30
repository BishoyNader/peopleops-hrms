import test from "node:test";
import assert from "node:assert/strict";
import {
  belongsToTenant,
  createSessionToken,
  hasPermission,
  hashPassword,
  hashSessionToken,
  tenantWhere,
  verifyPassword,
} from "../lib/server/security.mjs";

test("passwords are salted scrypt hashes and verify safely", async () => {
  const first = await hashPassword("CorrectHorseBatteryStaple");
  const second = await hashPassword("CorrectHorseBatteryStaple");
  assert.match(first, /^scrypt\$/);
  assert.notEqual(first, second);
  assert.equal(await verifyPassword("CorrectHorseBatteryStaple", first), true);
  assert.equal(await verifyPassword("wrong-password", first), false);
  assert.equal(await verifyPassword("CorrectHorseBatteryStaple", "not-a-hash"), false);
});

test("session tokens are random and only their hash is stored", () => {
  const first = createSessionToken();
  const second = createSessionToken();
  assert.notEqual(first, second);
  assert.equal(hashSessionToken(first).length, 64);
  assert.notEqual(hashSessionToken(first), first);
});

test("RBAC matrix separates admin, HR, manager and employee powers", () => {
  assert.equal(hasPermission("ADMIN", "anything"), true);
  assert.equal(hasPermission("HR_MANAGER", "employees:write"), true);
  assert.equal(hasPermission("HR_MANAGER", "payroll:write"), true);
  assert.equal(hasPermission("MANAGER", "leave:approve"), true);
  assert.equal(hasPermission("MANAGER", "employees:write"), false);
  assert.equal(hasPermission("MANAGER", "payroll:write"), false);
  assert.equal(hasPermission("EMPLOYEE", "leave:write"), true);
  assert.equal(hasPermission("EMPLOYEE", "leave:approve"), false);
  assert.equal(hasPermission("EMPLOYEE", "audit:read"), false);
});

test("tenant isolation helpers always scope records to the authenticated tenant", () => {
  assert.equal(belongsToTenant({ tenantId: "tenant-a" }, "tenant-a"), true);
  assert.equal(belongsToTenant({ tenantId: "tenant-b" }, "tenant-a"), false);
  assert.deepEqual(tenantWhere("tenant-a", { id: "employee-1" }), { id: "employee-1", tenantId: "tenant-a" });
  // A caller-supplied tenantId can never override the authenticated tenant.
  assert.deepEqual(tenantWhere("tenant-a", { tenantId: "tenant-b" }), { tenantId: "tenant-a" });
  assert.throws(() => tenantWhere(""), /tenantId is required/);
});
