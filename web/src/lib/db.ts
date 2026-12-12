import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

/** True when DATABASE_URL is set. Without it the site runs on the built-in prices and links. */
export const hasDb = Boolean(process.env.DATABASE_URL);

const g = globalThis as unknown as { prisma?: PrismaClient };

/** One shared database client (reused across hot reloads in development). */
export function db(): PrismaClient {
  if (!hasDb) throw new Error("DATABASE_URL is not set");
  g.prisma ??= new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
  return g.prisma;
}
