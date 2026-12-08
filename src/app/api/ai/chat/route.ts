import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  type AiProviderName,
  buildTutorSystemPrompt,
  generateAiTutorReply,
} from "@/lib/ai/provider";
import type { AiMode, Language } from "@/types/dsa";

export async function GET(req: Request) {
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
    where: { problemId: problem.id },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json({ messages });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      problemSlug?: string;
      message?: string;
      mode?: AiMode;
      language?: Language;
      userCode?: string;
      hintsUnlocked?: number;
      lastErrorOrFailure?: string;
      preferredProvider?: AiProviderName;
    };

    const {
      problemSlug,
      message,
      mode = "free",
      language = "java",
      userCode = "",
      hintsUnlocked = 0,
      lastErrorOrFailure,
      preferredProvider,
    } = body;

    if (!problemSlug || !message?.trim()) {
      return NextResponse.json(
        { error: "problemSlug and message are required." },
        { status: 400 }
      );
    }

    const problem = await prisma.problem.findUnique({
      where: { slug: problemSlug },
      include: { pattern: true, progress: true },
    });

    if (!problem) {
      return NextResponse.json({ error: "Problem not found." }, { status: 404 });
    }

    // Load recent conversation history for deep multi-turn interrogation (Steps 8-9)
    const history = await prisma.aiMessage.findMany({
      where: { problemId: problem.id },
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

    const completion = await generateAiTutorReply(
      [
        { role: "system", content: systemPrompt },
        ...history.map((m) => ({
          role: m.role as "user" | "assistant",
          content: m.content,
        })),
        { role: "user", content: message.trim() },
      ],
      preferredProvider
    );

    const [savedUser, savedAssistant] = await prisma.$transaction([
      prisma.aiMessage.create({
        data: {
          problemId: problem.id,
          role: "user",
          content: message.trim(),
          mode,
        },
      }),
      prisma.aiMessage.create({
        data: {
          problemId: problem.id,
          role: "assistant",
          content: completion.content,
          provider: completion.provider,
          model: completion.model,
          mode,
        },
      }),
    ]);

    const totalUserAiMsgs = await prisma.aiMessage.count({
      where: { problemId: problem.id, role: "user" },
    });

    await prisma.problemProgress.upsert({
      where: { problemId: problem.id },
      update: {
        aiMessagesCount: totalUserAiMsgs,
        lastAttemptedAt: new Date(),
        status:
          problem.progress?.status === "not_started" || !problem.progress
            ? "in_progress"
            : problem.progress.status,
      },
      create: {
        problemId: problem.id,
        status: "in_progress",
        aiMessagesCount: totalUserAiMsgs,
        lastAttemptedAt: new Date(),
      },
    });

    return NextResponse.json({
      userMessage: savedUser,
      assistantMessage: savedAssistant,
      provider: completion.provider,
      model: completion.model,
      fallbackUsed: completion.fallbackUsed,
    });
  } catch (err) {
    console.error("AI chat API error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "AI request failed." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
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

  await prisma.aiMessage.deleteMany({ where: { problemId: problem.id } });
  return NextResponse.json({ cleared: true });
}
