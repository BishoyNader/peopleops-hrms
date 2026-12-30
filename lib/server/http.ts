import { NextResponse } from "next/server";

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export function json(data: unknown, status = 200) {
  return NextResponse.json(
    JSON.parse(JSON.stringify(data, (_key, value) => {
      if (value && typeof value === "object" && value.constructor?.name === "Decimal") return Number(value);
      if (typeof value === "bigint") return Number(value);
      return value;
    })),
    { status },
  );
}

export function apiError(error: unknown) {
  if (error instanceof ApiError) return json({ error: error.message }, error.status);
  const code = (error as { code?: string })?.code;
  if (code === "P2002") return json({ error: "A record with the same unique value already exists" }, 409);
  if (code === "P2025") return json({ error: "Record not found" }, 404);
  console.error(error);
  return json({ error: "Internal server error" }, 500);
}

export async function readJson(request: Request): Promise<Record<string, any>> {
  try {
    const body = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error("invalid");
    return body;
  } catch {
    throw new ApiError(400, "Request body must be a JSON object");
  }
}

export function requiredString(body: Record<string, any>, field: string, maxLength = 200) {
  const value = typeof body[field] === "string" ? body[field].trim() : "";
  if (!value) throw new ApiError(400, `${field} is required`);
  if (value.length > maxLength) throw new ApiError(400, `${field} is too long`);
  return value;
}

export function optionalString(body: Record<string, any>, field: string, maxLength = 500) {
  if (body[field] === undefined || body[field] === null || body[field] === "") return undefined;
  if (typeof body[field] !== "string") throw new ApiError(400, `${field} must be a string`);
  const value = body[field].trim();
  if (value.length > maxLength) throw new ApiError(400, `${field} is too long`);
  return value;
}

export function optionalNumber(body: Record<string, any>, field: string, min = 0) {
  if (body[field] === undefined || body[field] === null || body[field] === "") return undefined;
  const value = Number(body[field]);
  if (!Number.isFinite(value) || value < min) throw new ApiError(400, `${field} must be a number >= ${min}`);
  return value;
}

export function parseDate(value: unknown, field: string) {
  const date = new Date(String(value ?? ""));
  if (Number.isNaN(date.getTime())) throw new ApiError(400, `${field} must be a valid date`);
  return date;
}

export function pagination(request: Request) {
  const url = new URL(request.url);
  const page = Math.max(1, Number(url.searchParams.get("page") ?? 1) || 1);
  const pageSize = Math.min(100, Math.max(1, Number(url.searchParams.get("pageSize") ?? 50) || 50));
  return { page, pageSize, skip: (page - 1) * pageSize, take: pageSize, searchParams: url.searchParams };
}
