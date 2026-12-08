import fs from "node:fs";
import path from "node:path";
import dotenv from "dotenv";
import { defineConfig } from "prisma/config";

// Load .env.local first (Next.js convention), then fallback to .env
const envLocalPath = path.resolve(process.cwd(), ".env.local");
if (fs.existsSync(envLocalPath)) {
  dotenv.config({ path: envLocalPath });
}
dotenv.config();

// Ensure ./data directory exists for local SQLite file
const dataDir = path.resolve(process.cwd(), "data");
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Prisma CLI only accepts file: URLs for provider="sqlite";
// Runtime PrismaClient + @prisma/adapter-libsql uses libsql:// directly.
const rawUrl = process.env.DATABASE_URL ?? "file:./data/invaria.db";
const cliDatasourceUrl =
  rawUrl.startsWith("libsql://") || rawUrl.startsWith("https://")
    ? "file:./data/invaria.db"
    : rawUrl;

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: cliDatasourceUrl,
  },
});
