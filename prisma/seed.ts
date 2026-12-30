import fs from "node:fs";
import path from "node:path";
import dotenv from "dotenv";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaClient } from "../src/generated/prisma/client";
import { generateCppStarterCode } from "../src/lib/cpp-starter";
import { CATALOG_PART_1 } from "./seed-catalog-1";
import { CATALOG_PART_2 } from "./seed-catalog-2";
import { CATALOG_PART_3 } from "./seed-catalog-3";
import { CATALOG_PART_4 } from "./seed-catalog-4";
import { CATALOG_PART_5 } from "./seed-catalog-5";
import { CATALOG_PART_6 } from "./seed-catalog-6";
import { FUNDAMENTALS_MODULES } from "./seed-design";
import { HLD_CASE_STUDIES } from "./seed-hld";
import { HLD_CASE_STUDIES_EXPANDED } from "./seed-hld-expanded";
import { LLD_PATTERNS, LLD_PROBLEMS } from "./seed-lld";
import { LLD_FOUNDATION_MODULES } from "./seed-lld-foundations";
import { PATTERNS } from "./seed-patterns";
import {
  MINI_BUILD_PROBLEMS,
  PROJECT_PATTERN,
  PROJECTS_SEED,
} from "./seed-projects";

const envLocalPath = path.resolve(process.cwd(), ".env.local");
if (fs.existsSync(envLocalPath)) {
  dotenv.config({ path: envLocalPath });
}
dotenv.config();

const rawUrl = process.env.DATABASE_URL ?? "file:./data/invaria.db";
let adapterUrl = rawUrl;
if (!rawUrl.startsWith("libsql://") && !rawUrl.startsWith("https://")) {
  const filePath = rawUrl.replace(/^file:/, "");
  const resolvedPath = path.isAbsolute(filePath)
    ? filePath
    : path.resolve(process.cwd(), filePath);

  const dir = path.dirname(resolvedPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  adapterUrl = `file:${resolvedPath}`;
}

const adapter = new PrismaLibSql({
  url: adapterUrl,
  authToken: process.env.TURSO_AUTH_TOKEN || undefined,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding Invaria DSA patterns and progressive curriculum...");

  const patternIdBySlug = new Map<string, string>();

  const allPatterns = [
    ...PATTERNS.map((p) => ({ ...p, track: "dsa" as const })),
    ...LLD_PATTERNS,
    PROJECT_PATTERN,
  ];

  for (const p of allPatterns) {
    const record = await prisma.pattern.upsert({
      where: { slug: p.slug },
      update: {
        track: p.track,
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
        track: p.track,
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

  const allProblems = [
    ...CATALOG_PART_1,
    ...CATALOG_PART_2,
    ...CATALOG_PART_3,
    ...CATALOG_PART_4,
    ...CATALOG_PART_5,
    ...CATALOG_PART_6,
    ...LLD_PROBLEMS,
    ...MINI_BUILD_PROBLEMS,
  ];

  for (const prob of allProblems) {
    const patternId = patternIdBySlug.get(prob.patternSlug);
    if (!patternId) {
      throw new Error(`Pattern not found for slug: ${prob.patternSlug}`);
    }

    const fullStarterCode = {
      ...prob.starterCode,
      cpp: prob.starterCode.cpp ?? generateCppStarterCode(prob.driverMeta),
    };

    await prisma.problem.upsert({
      where: { slug: prob.slug },
      update: {
        leetcodeNumber: prob.leetcodeNumber,
        leetcodeUrl: prob.leetcodeUrl,
        title: prob.title,
        difficulty: prob.difficulty,
        subPattern: prob.subPattern,
        orderInPattern: prob.orderInPattern,
        twinProblemSlug: prob.twinProblemSlug,
        statementMd: prob.statementMd,
        constraintsJson: JSON.stringify(prob.constraints),
        examplesJson: JSON.stringify(prob.examples),
        hintsJson: JSON.stringify(prob.hints),
        starterCodeJson: JSON.stringify(fullStarterCode),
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
        subPattern: prob.subPattern,
        orderInPattern: prob.orderInPattern,
        twinProblemSlug: prob.twinProblemSlug,
        statementMd: prob.statementMd,
        constraintsJson: JSON.stringify(prob.constraints),
        examplesJson: JSON.stringify(prob.examples),
        hintsJson: JSON.stringify(prob.hints),
        starterCodeJson: JSON.stringify(fullStarterCode),
        testCasesJson: JSON.stringify(prob.testCases),
        driverMetaJson: JSON.stringify(prob.driverMeta),
        timeComplexity: prob.timeComplexity,
        spaceComplexity: prob.spaceComplexity,
        approachSummary: prob.approachSummary,
        patternId,
      },
    });
  }

  // Seed System Design Fundamentals (A1-A12) + LLD Foundations (B1-B5, B7)
  for (const mod of [...FUNDAMENTALS_MODULES, ...LLD_FOUNDATION_MODULES]) {
    const modRecord = await prisma.designModule.upsert({
      where: { slug: mod.slug },
      update: {
        track: mod.track,
        code: mod.code,
        name: mod.name,
        description: mod.description,
        coreTradeoff: mod.coreTradeoff,
        invariaNote: mod.invariaNote,
        linkedLldSlug: mod.linkedLldSlug ?? null,
        orderIndex: mod.orderIndex,
      },
      create: {
        slug: mod.slug,
        track: mod.track,
        code: mod.code,
        name: mod.name,
        description: mod.description,
        coreTradeoff: mod.coreTradeoff,
        invariaNote: mod.invariaNote,
        linkedLldSlug: mod.linkedLldSlug ?? null,
        orderIndex: mod.orderIndex,
      },
    });

    await prisma.designLesson.upsert({
      where: { slug: mod.lesson.slug },
      update: {
        moduleId: modRecord.id,
        title: mod.lesson.title,
        contentMd: mod.lesson.contentMd,
        diagramMermaid: mod.lesson.diagramMermaid,
        orderIndex: 1,
      },
      create: {
        slug: mod.lesson.slug,
        moduleId: modRecord.id,
        title: mod.lesson.title,
        contentMd: mod.lesson.contentMd,
        diagramMermaid: mod.lesson.diagramMermaid,
        orderIndex: 1,
      },
    });

    await prisma.designExercise.upsert({
      where: { slug: mod.exercise.slug },
      update: {
        moduleId: modRecord.id,
        title: mod.exercise.title,
        kind: mod.exercise.kind,
        promptMd: mod.exercise.promptMd,
        payloadJson: JSON.stringify(mod.exercise.payload),
        referenceMd: mod.exercise.referenceMd,
        orderIndex: 1,
      },
      create: {
        slug: mod.exercise.slug,
        moduleId: modRecord.id,
        title: mod.exercise.title,
        kind: mod.exercise.kind,
        promptMd: mod.exercise.promptMd,
        payloadJson: JSON.stringify(mod.exercise.payload),
        referenceMd: mod.exercise.referenceMd,
        orderIndex: 1,
      },
    });
  }

  // Seed High-Level Design Case Studies (C1-C12)
  for (const cs of [...HLD_CASE_STUDIES, ...HLD_CASE_STUDIES_EXPANDED]) {
    const modRecord = await prisma.designModule.upsert({
      where: { slug: cs.slug },
      update: {
        track: "hld",
        code: cs.code,
        name: cs.name,
        description: cs.description,
        coreTradeoff: cs.coreTradeoff,
        invariaNote: cs.invariaNote,
        linkedLldSlug: null,
        orderIndex: cs.orderIndex,
      },
      create: {
        slug: cs.slug,
        track: "hld",
        code: cs.code,
        name: cs.name,
        description: cs.description,
        coreTradeoff: cs.coreTradeoff,
        invariaNote: cs.invariaNote,
        linkedLldSlug: null,
        orderIndex: cs.orderIndex,
      },
    });

    await prisma.designExercise.upsert({
      where: { slug: cs.exercise.slug },
      update: {
        moduleId: modRecord.id,
        title: cs.exercise.title,
        kind: "hld",
        promptMd: cs.exercise.promptMd,
        payloadJson: JSON.stringify(cs.exercise.payload),
        referenceMd: cs.exercise.referenceMd,
        twinSlug: cs.exercise.twinSlug,
        orderIndex: 1,
      },
      create: {
        slug: cs.exercise.slug,
        moduleId: modRecord.id,
        title: cs.exercise.title,
        kind: "hld",
        promptMd: cs.exercise.promptMd,
        payloadJson: JSON.stringify(cs.exercise.payload),
        referenceMd: cs.exercise.referenceMd,
        twinSlug: cs.exercise.twinSlug,
        orderIndex: 1,
      },
    });
  }

  // Seed Pattern Mini-Builds (Projects)
  for (const proj of PROJECTS_SEED) {
    await prisma.project.upsert({
      where: { slug: proj.slug },
      update: {
        kind: proj.kind,
        track: proj.track,
        linkedPatternSlug: proj.linkedPatternSlug,
        title: proj.title,
        description: proj.description,
        specMd: proj.specMd,
        checklistJson: JSON.stringify(proj.checklist),
        problemSlug: proj.problemSlug,
        referenceMd: proj.referenceMd,
        orderIndex: proj.orderIndex,
      },
      create: {
        slug: proj.slug,
        kind: proj.kind,
        track: proj.track,
        linkedPatternSlug: proj.linkedPatternSlug,
        title: proj.title,
        description: proj.description,
        specMd: proj.specMd,
        checklistJson: JSON.stringify(proj.checklist),
        problemSlug: proj.problemSlug,
        referenceMd: proj.referenceMd,
        orderIndex: proj.orderIndex,
      },
    });
  }

  const patternCount = await prisma.pattern.count();
  const problemCount = await prisma.problem.count();
  const designModCount = await prisma.designModule.count();
  const projectCount = await prisma.project.count();
  const byPattern = await prisma.pattern.findMany({
    orderBy: { orderIndex: "asc" },
    select: { name: true, _count: { select: { problems: true } } },
  });
  console.log(
    `Seed complete: ${patternCount} patterns, ${problemCount} problems, ${designModCount} design modules, ${projectCount} projects.`
  );
  for (const row of byPattern) {
    console.log(`  - ${row.name}: ${row._count.problems} problems`);
  }
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
