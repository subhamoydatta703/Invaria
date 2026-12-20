import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { generateAiTutorReply } from "@/lib/ai/provider";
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

interface ParsedUrlInfo {
  source: "leetcode" | "neetcode";
  slug: string;
  normalizedUrl: string;
}

function parseProblemUrl(rawUrl: string): ParsedUrlInfo | null {
  let url: URL;
  try {
    url = new URL(rawUrl.trim());
  } catch {
    return null;
  }

  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  const segments = url.pathname.split("/").filter(Boolean);

  if (host === "leetcode.com" || host === "leetcode.cn") {
    const idx = segments.indexOf("problems");
    const slug = idx >= 0 ? segments[idx + 1] : null;
    if (!slug) return null;
    const cleanSlug = slug.toLowerCase().replace(/[^a-z0-9-]/g, "");
    if (!/^[a-z0-9-]{2,100}$/.test(cleanSlug)) return null;
    return {
      source: "leetcode",
      slug: cleanSlug,
      normalizedUrl: `https://leetcode.com/problems/${cleanSlug}/`,
    };
  }

  if (host === "neetcode.io") {
    const idx = segments.indexOf("problems");
    const slug = idx >= 0 ? segments[idx + 1] : null;
    if (!slug) return null;
    const cleanSlug = slug.toLowerCase().replace(/[^a-z0-9-]/g, "");
    if (!/^[a-z0-9-]{2,100}$/.test(cleanSlug)) return null;
    return {
      source: "neetcode",
      slug: cleanSlug,
      normalizedUrl: `https://neetcode.io/problems/${cleanSlug}`,
    };
  }

  return null;
}

function extractJsonObject(raw: string): Record<string, unknown> {
  const cleaned = raw
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();

  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    throw new Error("Could not extract structured problem JSON from AI output.");
  }

  return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1)) as Record<
    string,
    unknown
  >;
}

interface GeneratedProblemPayload {
  title: string;
  difficulty: Difficulty;
  leetcodeNumber?: number | null;
  patternSlug: string;
  statementMd: string;
  constraints: string[];
  examples: ExampleItem[];
  hints: HintItem[];
  starterCode: StarterCodeMap;
  driverMeta: DriverMeta;
  testCases: TestCase[];
  timeComplexity: string;
  spaceComplexity: string;
  approachSummary: string;
}

export async function POST(req: Request) {
  try {
    const userId = await getAuthenticatedUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const limited = enforceRateLimit(req, "ai_import", userId);
    if (limited) return limited;

    const body = (await req.json()) as {
      url?: string;
      patternSlug?: string; // "auto" or a specific pattern slug
    };

    if (!body.url?.trim()) {
      return NextResponse.json(
        { error: "Please paste a LeetCode or NeetCode problem URL." },
        { status: 400 }
      );
    }

    const parsed = parseProblemUrl(body.url);
    if (!parsed) {
      return NextResponse.json(
        {
          error:
            "Unsupported URL. Please paste a valid LeetCode (leetcode.com/problems/...) or NeetCode (neetcode.io/problems/...) link.",
        },
        { status: 400 }
      );
    }

    // Check if already in library (by exact slug or matching LeetCode URL)
    const existing = await prisma.problem.findFirst({
      where: {
        OR: [{ slug: parsed.slug }, { leetcodeUrl: parsed.normalizedUrl }],
      },
      select: { slug: true, title: true },
    });

    if (existing) {
      return NextResponse.json({
        alreadyExists: true,
        problem: existing,
      });
    }

    const patterns = await prisma.pattern.findMany({
      where: { track: "dsa" },
      orderBy: { orderIndex: "asc" },
      select: { id: true, slug: true, name: true },
    });

    const patternListText = patterns
      .map((p) => `- "${p.slug}" (${p.name})`)
      .join("\n");

    const requestedPattern =
      body.patternSlug && body.patternSlug !== "auto"
        ? patterns.find((p) => p.slug === body.patternSlug)
        : null;

    const systemPrompt = `You are a DSA curriculum generator for Invaria.
Given a ${parsed.source === "leetcode" ? "LeetCode" : "NeetCode"} problem URL slug "${parsed.slug}" (${parsed.normalizedUrl}), produce a single valid JSON object (no markdown fences, no commentary) for practicing this classic algorithmic problem.

CRITICAL RULES:
1. Write a 100% ORIGINAL, concise problem statement in your own words (do NOT copy copyrighted text verbatim).
2. Supported driverMeta param & return types are strictly:
   "int", "boolean", "string", "int[]", "string[]", "char[]", "int[][]", "char[][]", "string[][]", "ListNode", "ListNodeCycle", "TreeNode".
   (Avoid void/in-place-only return signatures; return the result value cleanly.)
3. Provide matching starter code for:
   - java: inside \`class Solution { public <RetType> <functionName>(...) { ... } }\`
   - typescript: \`export function <functionName>(...): <RetType> { ... }\`
   - python: \`def <pythonFunctionName>(...) -> <RetType>:\`
4. Provide 5-6 accurate, verified test cases (3 visible with isHidden: false, 2-3 edge cases with isHidden: true). Double-check every single expected output!
5. Provide 3 progressive hints: tier 1 (Pattern Nudge), tier 2 (Key Invariant), tier 3 (Step-by-Step Approach).
6. Choose patternSlug from this exact list${requestedPattern ? ` (MUST use "${requestedPattern.slug}")` : ""}:
${patternListText}

Return ONLY this exact JSON schema:
{
  "title": "string",
  "difficulty": "Easy" | "Medium" | "Hard",
  "leetcodeNumber": number | null,
  "patternSlug": "one-of-the-listed-slugs",
  "statementMd": "original concise markdown statement",
  "constraints": ["string"],
  "examples": [{"input": "string", "output": "string", "explanation": "string"}],
  "hints": [
    {"tier": 1, "title": "Pattern Nudge", "content": "string"},
    {"tier": 2, "title": "Key Invariant", "content": "string"},
    {"tier": 3, "title": "Step-by-Step Approach", "content": "string"}
  ],
  "starterCode": {
    "java": "string",
    "typescript": "string",
    "python": "string"
  },
  "driverMeta": {
    "functionName": "camelCaseName",
    "pythonFunctionName": "snake_case_name",
    "params": [{"name": "paramName", "type": "int[]"}],
    "returnType": "int",
    "compareMode": "exact"
  },
  "testCases": [
    {"id": "t1", "label": "Example 1", "args": [[1,2]], "expected": 3, "isHidden": false}
  ],
  "timeComplexity": "O(n)",
  "spaceComplexity": "O(n)",
  "approachSummary": "One-sentence summary of the optimal pattern."
}`;

    const completion = await generateAiTutorReply([
      { role: "system", content: systemPrompt },
      {
        role: "user",
        content: `Generate the complete runnable problem package for ${parsed.normalizedUrl} (slug: ${parsed.slug}).`,
      },
    ]);

    const generated = extractJsonObject(
      completion.content
    ) as unknown as GeneratedProblemPayload;

    if (
      !generated.title ||
      !generated.statementMd ||
      !generated.starterCode?.java ||
      !generated.starterCode?.typescript ||
      !generated.starterCode?.python ||
      !generated.driverMeta?.functionName ||
      !Array.isArray(generated.testCases) ||
      generated.testCases.length === 0
    ) {
      return NextResponse.json(
        {
          error:
            "Generated problem data was incomplete. Please try importing again.",
        },
        { status: 502 }
      );
    }

    const matchedPattern =
      requestedPattern ||
      patterns.find((p) => p.slug === generated.patternSlug) ||
      patterns[0];

    const siblingProblems = await prisma.problem.findMany({
      where: { patternId: matchedPattern.id },
      orderBy: { orderInPattern: "asc" },
      select: { slug: true, orderInPattern: true },
    });

    const maxOrder = siblingProblems.reduce(
      (m, p) => Math.max(m, p.orderInPattern),
      0
    );

    const created = await prisma.problem.create({
      data: {
        slug: parsed.slug,
        title: generated.title.trim(),
        difficulty: ["Easy", "Medium", "Hard"].includes(generated.difficulty)
          ? generated.difficulty
          : "Medium",
        leetcodeNumber:
          typeof generated.leetcodeNumber === "number"
            ? generated.leetcodeNumber
            : null,
        leetcodeUrl: parsed.normalizedUrl,
        patternId: matchedPattern.id,
        orderInPattern: maxOrder + 1,
        twinProblemSlug: siblingProblems[0]?.slug ?? null,
        statementMd: generated.statementMd.trim(),
        constraintsJson: JSON.stringify(generated.constraints ?? []),
        examplesJson: JSON.stringify(generated.examples ?? []),
        hintsJson: JSON.stringify(generated.hints ?? []),
        starterCodeJson: JSON.stringify(generated.starterCode),
        testCasesJson: JSON.stringify(generated.testCases),
        driverMetaJson: JSON.stringify(generated.driverMeta),
        timeComplexity: generated.timeComplexity || "O(n)",
        spaceComplexity: generated.spaceComplexity || "O(n)",
        approachSummary: generated.approachSummary || "Imported pattern problem.",
        isCustom: true,
        createdByUserId: userId,
      },
    });

    revalidateTag(CURRICULUM_CACHE_TAG);

    return NextResponse.json(
      {
        alreadyExists: false,
        problem: {
          slug: created.slug,
          title: created.title,
          patternName: matchedPattern.name,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Import URL error:", err);
    const rawMsg = err instanceof Error ? err.message : "";
    const friendly = rawMsg.includes("No AI provider keys configured")
      ? "Automatic URL import is currently unavailable because the AI service is not active yet."
      : "Could not import that problem automatically right now. Please verify the URL and try again.";
    return NextResponse.json({ error: friendly }, { status: 500 });
  }
}
