import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { clearCrewPrisma?: PrismaClient };

export const isDatabaseConfigured = Boolean(process.env.DATABASE_URL);

export const prisma =
  globalForPrisma.clearCrewPrisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.clearCrewPrisma = prisma;
