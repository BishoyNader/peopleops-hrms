import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCallback);
const KEY_LENGTH = 64;
const SCRYPT_PARAMS = { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

export const ROLES = ["ADMIN", "HR_MANAGER", "MANAGER", "EMPLOYEE"];

/**
 * Server-side permission matrix. API routes must check these permissions;
 * hiding a button in the UI is never treated as authorization.
 */
export const PERMISSIONS = {
  ADMIN: ["*"],
  HR_MANAGER: [
    "employees:read", "employees:write", "departments:read", "departments:write",
    "leave:read", "leave:write", "leave:approve",
    "attendance:read", "attendance:write",
    "payroll:read", "payroll:write",
    "audit:read",
  ],
  MANAGER: [
    "employees:read", "departments:read",
    "leave:read", "leave:write", "leave:approve",
    "attendance:read", "attendance:write",
    "payroll:read",
  ],
  EMPLOYEE: [
    "employees:read", "departments:read",
    "leave:read", "leave:write",
    "attendance:read", "attendance:write",
    "payroll:read",
  ],
};

export function hasPermission(role, permission) {
  const granted = PERMISSIONS[role] ?? [];
  return granted.includes("*") || granted.includes(permission);
}

/** Returns true only when a record belongs to the authenticated tenant. */
export function belongsToTenant(record, tenantId) {
  return Boolean(record && tenantId && record.tenantId === tenantId);
}

/** Prisma where-fragment helper used by every tenant-scoped query. */
export function tenantWhere(tenantId, extra = {}) {
  if (!tenantId) throw new Error("tenantId is required");
  return { ...extra, tenantId };
}

export async function hashPassword(password) {
  if (typeof password !== "string" || password.length < 10) {
    throw new Error("Password must be at least 10 characters");
  }
  const salt = randomBytes(16);
  const derived = await scrypt(password, salt, KEY_LENGTH, SCRYPT_PARAMS);
  return [
    "scrypt",
    SCRYPT_PARAMS.N,
    SCRYPT_PARAMS.r,
    SCRYPT_PARAMS.p,
    salt.toString("base64url"),
    Buffer.from(derived).toString("base64url"),
  ].join("$");
}

export async function verifyPassword(password, storedHash) {
  try {
    const [scheme, n, r, p, saltText, hashText] = String(storedHash).split("$");
    if (scheme !== "scrypt" || !saltText || !hashText) return false;
    const expected = Buffer.from(hashText, "base64url");
    const derived = Buffer.from(await scrypt(String(password), Buffer.from(saltText, "base64url"), expected.length, {
      N: Number(n), r: Number(r), p: Number(p), maxmem: SCRYPT_PARAMS.maxmem,
    }));
    return expected.length === derived.length && timingSafeEqual(expected, derived);
  } catch {
    return false;
  }
}

export function createSessionToken() {
  return randomBytes(32).toString("base64url");
}

export function hashSessionToken(token) {
  return createHash("sha256").update(String(token)).digest("hex");
}
