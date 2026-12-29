import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@libsql/client";
import dotenv from "dotenv";

const envLocalPath = path.resolve(process.cwd(), ".env.local");
if (fs.existsSync(envLocalPath)) {
  dotenv.config({ path: envLocalPath });
}
dotenv.config();

const url = process.env.DATABASE_URL?.trim();
const authToken = process.env.TURSO_AUTH_TOKEN?.trim();

if (!url || (!url.startsWith("libsql://") && !url.startsWith("https://"))) {
  console.error(
    "DATABASE_URL must be a Turso libsql:// or https:// URL to run db:push:turso."
  );
  process.exit(1);
}

if (!authToken) {
  console.error("TURSO_AUTH_TOKEN is missing in .env.local.");
  process.exit(1);
}

async function main() {
  console.log("Generating SQLite schema DDL from prisma/schema.prisma...");
  const rawSql = execSync(
    "bunx prisma migrate diff --from-empty --to-schema prisma/schema.prisma --script",
    { encoding: "utf8" }
  );

  // Make DDL idempotent so re-running never fails on existing tables/indexes
  const idempotentSql = rawSql
    .replace(/CREATE TABLE "/g, 'CREATE TABLE IF NOT EXISTS "')
    .replace(/CREATE UNIQUE INDEX "/g, 'CREATE UNIQUE INDEX IF NOT EXISTS "')
    .replace(/CREATE INDEX "/g, 'CREATE INDEX IF NOT EXISTS "');

  const client = createClient({ url: url!, authToken });

  // Ensure incremental columns exist on already-created tables BEFORE running index DDL
  const existingTablesRes = await client.execute(
    `SELECT name FROM sqlite_master WHERE type='table';`
  );
  const existingTables = new Set(
    existingTablesRes.rows.map((r) => String(r.name))
  );

  if (existingTables.has("Pattern")) {
    const patternCols = await client.execute(`PRAGMA table_info("Pattern");`);
    const hasTrack = patternCols.rows.some((row) => row.name === "track");
    if (!hasTrack) {
      console.log('Adding missing column "Pattern"."track"...');
      await client.execute(
        `ALTER TABLE "Pattern" ADD COLUMN "track" TEXT NOT NULL DEFAULT 'dsa';`
      );
    }
  }

  if (existingTables.has("ProblemProgress")) {
    const progressCols = await client.execute(
      `PRAGMA table_info("ProblemProgress");`
    );
    const hasCustomVideoUrl = progressCols.rows.some(
      (row) => row.name === "customVideoUrl"
    );
    if (!hasCustomVideoUrl) {
      console.log('Adding missing column "ProblemProgress"."customVideoUrl"...');
      await client.execute(
        `ALTER TABLE "ProblemProgress" ADD COLUMN "customVideoUrl" TEXT;`
      );
    }
  }

  if (existingTables.has("UserProfile")) {
    const profileCols = await client.execute(`PRAGMA table_info("UserProfile");`);
    const hasAvatarUrl = profileCols.rows.some((row) => row.name === "avatarUrl");
    if (!hasAvatarUrl) {
      console.log('Adding missing column "UserProfile"."avatarUrl"...');
      await client.execute(
        `ALTER TABLE "UserProfile" ADD COLUMN "avatarUrl" TEXT NOT NULL DEFAULT '';`
      );
    }
    const hasUsernameChanges = profileCols.rows.some(
      (row) => row.name === "usernameChanges"
    );
    if (!hasUsernameChanges) {
      console.log('Adding missing column "UserProfile"."usernameChanges"...');
      await client.execute(
        `ALTER TABLE "UserProfile" ADD COLUMN "usernameChanges" INTEGER NOT NULL DEFAULT 0;`
      );
    }
  }

  console.log("Applying schema & indexes to Turso...");
  await client.executeMultiple(idempotentSql);

  client.close();
  console.log("Turso schema & indexes are now in sync!");
}

main().catch((err) => {
  console.error("Turso schema push failed:", err);
  process.exit(1);
});
