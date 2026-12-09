import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/lib/auth";
import { CURRICULUM_CACHE_TAG } from "@/lib/curriculum-cache";
import { prisma } from "@/lib/prisma";
import { enforceRateLimit } from "@/lib/rate-limit";
import type {
  Difficulty,
  DriverMeta,
  ExampleItem,
  HintItem,
  StarterCodeMap,
  TestCase,
} from "@/types/dsa";

export async function GET(req: Request) {
  const userId = await getAuthenticatedUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const limited = enforceRateLimit(req, "web", userId);
  if (limited) return limited;

  const problems = await prisma.problem.findMany({
    orderBy: [{ pattern: { orderIndex: "asc" } }, { orderInPattern: "asc" }],
    include: {
      pattern: { select: { slug: true, name: true } },
      progress: { where: { userId }, take: 1 },
    },
  });
  return NextResponse.json({ problems });
}

export async function POST(req: Request) {
  try {
    const userId = await getAuthenticatedUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const limited = enforceRateLimit(req, "web", userId);
    if (limited) return limited;

    const body = (await req.json()) as {
      title: string;
      patternSlug: string;
      difficulty: Difficulty;
      leetcodeNumber?: number | null;
      leetcodeUrl?: string | null;
      statementMd: string;
      constraints: string[];
      examples: ExampleItem[];
      hints: HintItem[];
      starterCode: StarterCodeMap;
      testCases: TestCase[];
      driverMeta: DriverMeta;
      timeComplexity?: string;
      spaceComplexity?: string;
      approachSummary?: string;
    };

    if (!body.title?.trim() || !body.patternSlug || !body.statementMd?.trim()) {
      return NextResponse.json(
        { error: "Title, pattern, and statement are required." },
        { status: 400 }
      );
    }

    const pattern = await prisma.pattern.findUnique({
      where: { slug: body.patternSlug },
      include: { problems: { select: { orderInPattern: true, slug: true } } },
    });

    if (!pattern) {
      return NextResponse.json({ error: "Pattern not found." }, { status: 404 });
    }

    const baseSlug = body.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const existing = await prisma.problem.findUnique({
      where: { slug: baseSlug },
    });
    const slug = existing
      ? `${baseSlug}-${Date.now().toString().slice(-4)}`
      : baseSlug;

    const maxOrder = pattern.problems.reduce(
      (max, p) => Math.max(max, p.orderInPattern),
      0
    );

    const created = await prisma.problem.create({
      data: {
        slug,
        title: body.title.trim(),
        patternId: pattern.id,
        difficulty: body.difficulty || "Medium",
        leetcodeNumber: body.leetcodeNumber ?? null,
        leetcodeUrl: body.leetcodeUrl?.trim() || null,
        orderInPattern: maxOrder + 1,
        twinProblemSlug: pattern.problems[0]?.slug ?? null,
        statementMd: body.statementMd.trim(),
        constraintsJson: JSON.stringify(body.constraints ?? []),
        examplesJson: JSON.stringify(body.examples ?? []),
        hintsJson: JSON.stringify(body.hints ?? []),
        starterCodeJson: JSON.stringify(body.starterCode),
        testCasesJson: JSON.stringify(body.testCases ?? []),
        driverMetaJson: JSON.stringify(body.driverMeta),
        timeComplexity: body.timeComplexity || "O(n)",
        spaceComplexity: body.spaceComplexity || "O(n)",
        approachSummary: body.approachSummary || "Custom problem.",
        isCustom: true,
        createdByUserId: userId,
      },
    });

    revalidateTag(CURRICULUM_CACHE_TAG);

    return NextResponse.json({ problem: created }, { status: 201 });
  } catch (err) {
    console.error("Create problem error:", err);
    return NextResponse.json(
      { error: "Failed to create problem." },
      { status: 500 }
    );
  }
}
