import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";

const globalForPrisma = global as unknown as { prisma: PrismaClient };

let dbInstance: PrismaClient;

const databaseUrl =
  process.env.DATABASE_URL || "mysql://root:root@localhost:3306/aura_db";

if (process.env.NODE_ENV === "production") {
  const adapter = new PrismaMariaDb(databaseUrl);
  dbInstance = new PrismaClient({ adapter });
} else {
  if (!globalForPrisma.prisma) {
    const adapter = new PrismaMariaDb(databaseUrl);
    globalForPrisma.prisma = new PrismaClient({
      adapter,
      log: ["error", "warn"],
    });
  }
  dbInstance = globalForPrisma.prisma;
}

export const db = dbInstance;
