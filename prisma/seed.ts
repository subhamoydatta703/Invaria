import fs from "node:fs";
import path from "node:path";
import dotenv from "dotenv";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaClient } from "../src/generated/prisma/client";
import { PATTERNS } from "./seed-patterns";
import { PROBLEMS_PART_1 } from "./seed-problems-part1";
import { PROBLEMS_PART_2 } from "./seed-problems-part2";

const envLocalPath = path.resolve(process.cwd(), ".env.local");
if (fs.existsSync(envLocalPath)) {
  dotenv.config({ path: envLocalPath });
}
dotenv.config();

const rawUrl = process.env.DATABASE_URL ?? "file:./data/invaria.db";
const filePath = rawUrl.replace(/^file:/, "");
const resolvedPath = path.isAbsolute(filePath)
  ? filePath
  : path.resolve(process.cwd(), filePath);

const dir = path.dirname(resolvedPath);
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

const adapter = new PrismaLibSql({
  url: `file:${resolvedPath}`,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding Invaria DSA patterns and problems...");

  const patternIdBySlug = new Map<string, string>();

  for (const p of PATTERNS) {
    const record = await prisma.pattern.upsert({
      where: { slug: p.slug },
      update: {
        name: p.name,
        category: p.category,
        description: p.description,
        mentalModel: p.mentalModel,
        whenToUse: p.whenToUse,
        templateJava: p.templateJava,
        templateTs: p.templateTs,
        templatePython: p.templatePython,
        orderIndex: p.orderIndex,
      },
      create: {
        slug: p.slug,
        name: p.name,
        category: p.category,
        description: p.description,
        mentalModel: p.mentalModel,
        whenToUse: p.whenToUse,
        templateJava: p.templateJava,
        templateTs: p.templateTs,
        templatePython: p.templatePython,
        orderIndex: p.orderIndex,
      },
    });
    patternIdBySlug.set(p.slug, record.id);
  }

  const allProblems = [...PROBLEMS_PART_1, ...PROBLEMS_PART_2];

  for (const prob of allProblems) {
    const patternId = patternIdBySlug.get(prob.patternSlug);
    if (!patternId) {
      throw new Error(`Pattern not found for slug: ${prob.patternSlug}`);
    }

    await prisma.problem.upsert({
      where: { slug: prob.slug },
      update: {
        leetcodeNumber: prob.leetcodeNumber,
        leetcodeUrl: prob.leetcodeUrl,
        title: prob.title,
        difficulty: prob.difficulty,
        orderInPattern: prob.orderInPattern,
        twinProblemSlug: prob.twinProblemSlug,
        statementMd: prob.statementMd,
        constraintsJson: JSON.stringify(prob.constraints),
        examplesJson: JSON.stringify(prob.examples),
        hintsJson: JSON.stringify(prob.hints),
        starterCodeJson: JSON.stringify(prob.starterCode),
        testCasesJson: JSON.stringify(prob.testCases),
        driverMetaJson: JSON.stringify(prob.driverMeta),
        timeComplexity: prob.timeComplexity,
        spaceComplexity: prob.spaceComplexity,
        approachSummary: prob.approachSummary,
        patternId,
      },
      create: {
        slug: prob.slug,
        leetcodeNumber: prob.leetcodeNumber,
        leetcodeUrl: prob.leetcodeUrl,
        title: prob.title,
        difficulty: prob.difficulty,
        orderInPattern: prob.orderInPattern,
        twinProblemSlug: prob.twinProblemSlug,
        statementMd: prob.statementMd,
        constraintsJson: JSON.stringify(prob.constraints),
        examplesJson: JSON.stringify(prob.examples),
        hintsJson: JSON.stringify(prob.hints),
        starterCodeJson: JSON.stringify(prob.starterCode),
        testCasesJson: JSON.stringify(prob.testCases),
        driverMetaJson: JSON.stringify(prob.driverMeta),
        timeComplexity: prob.timeComplexity,
        spaceComplexity: prob.spaceComplexity,
        approachSummary: prob.approachSummary,
        patternId,
      },
    });
  }

  const patternCount = await prisma.pattern.count();
  const problemCount = await prisma.problem.count();
  console.log(`Seed complete: ${patternCount} patterns, ${problemCount} problems.`);
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
