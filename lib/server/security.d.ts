export const ROLES: readonly ["ADMIN", "HR_MANAGER", "MANAGER", "EMPLOYEE"];
export const PERMISSIONS: Record<string, string[]>;
export function hasPermission(role: string, permission: string): boolean;
export function belongsToTenant(record: { tenantId?: string } | null | undefined, tenantId: string): boolean;
export function tenantWhere<T extends Record<string, unknown>>(tenantId: string, extra?: T): T & { tenantId: string };
export function hashPassword(password: string): Promise<string>;
export function verifyPassword(password: string, storedHash: string): Promise<boolean>;
export function createSessionToken(): string;
export function hashSessionToken(token: string): string;
