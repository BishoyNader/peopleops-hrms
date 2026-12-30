import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { peopleOpsPrisma?: PrismaClient };

export const isDatabaseConfigured = Boolean(process.env.DATABASE_URL);

export const prisma =
  globalForPrisma.peopleOpsPrisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.peopleOpsPrisma = prisma;
