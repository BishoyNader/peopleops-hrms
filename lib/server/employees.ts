import type { CurrentUser } from "./auth";

export function employeeScope(user: CurrentUser): Record<string, any> {
  if (user.role === "ADMIN" || user.role === "HR_MANAGER") return {};
  if (!user.employee) return { id: "__no_employee__" };
  if (user.role === "MANAGER") return { OR: [{ id: user.employee.id }, { managerId: user.employee.id }] };
  return { id: user.employee.id };
}

export function sanitizeEmployee<T extends Record<string, any>>(employee: T, user: CurrentUser): T {
  const canSeeCompensation =
    user.role === "ADMIN" || user.role === "HR_MANAGER" || user.employee?.id === employee.id;
  if (canSeeCompensation) return employee;
  const safe = { ...employee };
  delete safe.salary;
  delete safe.allowances;
  delete safe.leaveBalance;
  return safe;
}
