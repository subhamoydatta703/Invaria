import fs from "node:fs";
import path from "node:path";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaClient } from "@/generated/prisma/client";

function resolveDatabaseUrl() {
  const rawUrl = process.env.DATABASE_URL ?? "file:./data/invaria.db";
  if (rawUrl.startsWith("libsql://") || rawUrl.startsWith("https://")) {
    return rawUrl;
  }

  const filePath = rawUrl.replace(/^file:/, "");
  const resolvedPath = path.isAbsolute(filePath)
    ? filePath
    : path.resolve(process.cwd(), filePath);

  const dir = path.dirname(resolvedPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  return `file:${resolvedPath}`;
}

function createPrismaClient() {
  const adapter = new PrismaLibSql({
    url: resolveDatabaseUrl(),
    authToken: process.env.TURSO_AUTH_TOKEN || undefined,
  });

  return new PrismaClient({ adapter });
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
