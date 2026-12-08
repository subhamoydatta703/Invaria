import { NextResponse } from "next/server";
import {
  evaluateUserInputGuardrails,
  sanitizeAssistantOutput,
  sanitizeUserText,
} from "@/lib/ai/guardrails";
import {
  buildTutorSystemPrompt,
  generateAiTutorReply,
} from "@/lib/ai/provider";
import { getAuthenticatedUserId } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { enforceRateLimit } from "@/lib/rate-limit";
import type { AiMode, Language } from "@/types/dsa";

export const maxDuration = 60;

export async function GET(req: Request) {
  const userId = await getAuthenticatedUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const limited = enforceRateLimit(req, "web", userId);
  if (limited) return limited;

  const { searchParams } = new URL(req.url);
  const problemSlug = searchParams.get("problemSlug");

  if (!problemSlug) {
    return NextResponse.json({ error: "Missing problemSlug" }, { status: 400 });
  }

  const problem = await prisma.problem.findUnique({
    where: { slug: problemSlug },
    select: { id: true },
  });

  if (!problem) {
    return NextResponse.json({ error: "Problem not found" }, { status: 404 });
  }

  const messages = await prisma.aiMessage.findMany({
    where: { userId, problemId: problem.id },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json({ messages });
}

export async function POST(req: Request) {
  try {
    const userId = await getAuthenticatedUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const limited = enforceRateLimit(req, "ai_chat", userId);
    if (limited) return limited;

    const body = (await req.json()) as {
      problemSlug?: string;
      message?: string;
      mode?: AiMode;
      language?: Language;
      userCode?: string;
      hintsUnlocked?: number;
      lastErrorOrFailure?: string;
    };

    const {
      problemSlug,
      message,
      mode = "free",
      language = "java",
      userCode = "",
      hintsUnlocked = 0,
      lastErrorOrFailure,
    } = body;

    if (!problemSlug || !message?.trim()) {
      return NextResponse.json(
        { error: "problemSlug and message are required." },
        { status: 400 }
      );
    }

    const cleanMessage = sanitizeUserText(message);

    // Layer 1: Pre-LLM zero-token security & domain guardrail
    const guard = evaluateUserInputGuardrails(cleanMessage, userCode);
    if (!guard.allowed) {
      return NextResponse.json({
        userMessage: {
          id: `blocked-u-${Date.now()}`,
          role: "user",
          content: cleanMessage,
          mode,
          createdAt: new Date().toISOString(),
        },
        assistantMessage: {
          id: `blocked-a-${Date.now()}`,
          role: "assistant",
          content:
            guard.refusalMessage ||
            "I can only help with this DSA problem and its underlying pattern.",
          mode,
          createdAt: new Date().toISOString(),
        },
        blockedByGuardrail: guard.reason,
      });
    }

    const problem = await prisma.problem.findUnique({
      where: { slug: problemSlug },
      include: {
        pattern: true,
        progress: { where: { userId }, take: 1 },
      },
    });

    if (!problem) {
      return NextResponse.json({ error: "Problem not found." }, { status: 404 });
    }

    const prog = problem.progress[0];

    const history = await prisma.aiMessage.findMany({
      where: { userId, problemId: problem.id },
      orderBy: { createdAt: "asc" },
      take: 24,
    });

    const systemPrompt = buildTutorSystemPrompt({
      problemTitle: problem.title,
      difficulty: problem.difficulty,
      patternName: problem.pattern.name,
      patternMentalModel: problem.pattern.mentalModel,
      statementMd: problem.statementMd,
      timeComplexity: problem.timeComplexity,
      spaceComplexity: problem.spaceComplexity,
      approachSummary: problem.approachSummary,
      language,
      userCode,
      hintsUnlocked,
      lastErrorOrFailure,
      mode,
    });

    const completion = await generateAiTutorReply([
      { role: "system", content: systemPrompt },
      ...history.map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })),
      { role: "user", content: cleanMessage },
    ]);

    // Layer 3: Post-LLM output secret scrubbing
    const safeReply = sanitizeAssistantOutput(completion.content);

    const [savedUser, savedAssistant] = await prisma.$transaction([
      prisma.aiMessage.create({
        data: {
          userId,
          problemId: problem.id,
          role: "user",
          content: cleanMessage,
          mode,
        },
      }),
      prisma.aiMessage.create({
        data: {
          userId,
          problemId: problem.id,
          role: "assistant",
          content: safeReply,
          provider: completion.provider,
          model: completion.model,
          mode,
        },
      }),
    ]);

    const totalUserAiMsgs = await prisma.aiMessage.count({
      where: { userId, problemId: problem.id, role: "user" },
    });

    await prisma.problemProgress.upsert({
      where: { userId_problemId: { userId, problemId: problem.id } },
      update: {
        aiMessagesCount: totalUserAiMsgs,
        lastAttemptedAt: new Date(),
        status:
          !prog || prog.status === "not_started" ? "in_progress" : prog.status,
      },
      create: {
        userId,
        problemId: problem.id,
        status: "in_progress",
        aiMessagesCount: totalUserAiMsgs,
        lastAttemptedAt: new Date(),
      },
    });

    return NextResponse.json({
      userMessage: savedUser,
      assistantMessage: savedAssistant,
    });
  } catch (err) {
    console.error("AI chat API error:", err);
    return NextResponse.json(
      { error: "AI tutor is temporarily unavailable. Please try again shortly." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  const userId = await getAuthenticatedUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const problemSlug = searchParams.get("problemSlug");

  if (!problemSlug) {
    return NextResponse.json({ error: "Missing problemSlug" }, { status: 400 });
  }

  const problem = await prisma.problem.findUnique({
    where: { slug: problemSlug },
    select: { id: true },
  });

  if (!problem) {
    return NextResponse.json({ error: "Problem not found" }, { status: 404 });
  }

  await prisma.aiMessage.deleteMany({
    where: { userId, problemId: problem.id },
  });
  return NextResponse.json({ cleared: true });
}
