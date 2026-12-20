import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { enforceRateLimit } from "@/lib/rate-limit";
import type { DesignExercisePayload } from "@/types/design";

function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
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
      exerciseSlug?: string;
      selectedOptionId?: string;
      numericEstimate?: number;
      justification?: string;
      durationSeconds?: number;
    };

    if (!body.exerciseSlug) {
      return NextResponse.json(
        { error: "exerciseSlug is required." },
        { status: 400 }
      );
    }

    const exercise = await prisma.designExercise.findUnique({
      where: { slug: body.exerciseSlug },
      include: { module: { select: { slug: true } } },
    });

    if (!exercise) {
      return NextResponse.json(
        { error: "Exercise not found." },
        { status: 404 }
      );
    }

    const payload = JSON.parse(exercise.payloadJson) as DesignExercisePayload;
    let passed = false;
    let score = 0;
    let feedback = "";

    if (payload.kind === "concept") {
      if (!body.selectedOptionId) {
        return NextResponse.json(
          { error: "Please select an answer." },
          { status: 400 }
        );
      }
      passed = body.selectedOptionId === payload.correctOptionId;
      score = passed ? 100 : 0;
      feedback = payload.explanation;
    } else if (payload.kind === "estimate") {
      const val = Number(body.numericEstimate);
      if (!Number.isFinite(val) || val < 0) {
        return NextResponse.json(
          { error: "Please enter a valid non-negative number." },
          { status: 400 }
        );
      }
      passed = val >= payload.minAcceptable && val <= payload.maxAcceptable;
      score = passed ? 100 : 0;
      feedback = passed
        ? `Great estimate! ${val} ${payload.unit} is within the acceptable range (${payload.minAcceptable}–${payload.maxAcceptable} ${payload.unit}; reference: ${payload.expectedValue} ${payload.unit}).`
        : `Your estimate (${val} ${payload.unit}) is outside the expected order-of-magnitude range (${payload.minAcceptable}–${payload.maxAcceptable} ${payload.unit}). Hint: ${payload.hintFormula}`;
    } else if (payload.kind === "scenario") {
      if (!body.selectedOptionId) {
        return NextResponse.json(
          { error: "Please select an architecture option." },
          { status: 400 }
        );
      }
      const justification = (body.justification ?? "").trim();
      const minChars = payload.minJustificationChars ?? 15;
      if (justification.length < minChars) {
        return NextResponse.json(
          {
            error: `Write a brief trade-off justification (at least ${minChars} characters) before unlocking the reference.`,
          },
          { status: 400 }
        );
      }
      const chosen = payload.options.find(
        (o) => o.id === body.selectedOptionId
      );
      passed = body.selectedOptionId === payload.recommendedOptionId;
      score = passed ? 100 : 50;
      feedback = chosen
        ? chosen.rationale
        : "Review the reference breakdown below.";
    }

    const status = passed ? "reviewed_solo" : "submitted";

    const submission = await prisma.designSubmission.create({
      data: {
        userId,
        exerciseId: exercise.id,
        answerJson: JSON.stringify({
          selectedOptionId: body.selectedOptionId ?? null,
          numericEstimate: body.numericEstimate ?? null,
          justification: body.justification ?? null,
        }),
        durationSeconds: Math.max(0, Math.round(body.durationSeconds ?? 0)),
        score,
        feedbackJson: JSON.stringify({ passed, feedback }),
        status,
      },
    });

    const today = getLocalDateKey();
    await prisma.dailyActivity.upsert({
      where: { userId_date: { userId, date: today } },
      update: {
        submissionsCount: { increment: 1 },
      },
      create: {
        userId,
        date: today,
        submissionsCount: 1,
      },
    });

    revalidatePath("/design");
    revalidatePath(`/design/${exercise.module.slug}`);
    revalidatePath(`/design/practice/${exercise.slug}`);

    return NextResponse.json({
      submission,
      passed,
      score,
      feedback,
      referenceMd: exercise.referenceMd,
    });
  } catch (err) {
    console.error("Design submit API error:", err);
    return NextResponse.json(
      { error: "Failed to submit exercise." },
      { status: 500 }
    );
  }
}
