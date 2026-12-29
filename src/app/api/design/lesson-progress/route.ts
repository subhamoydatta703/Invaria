import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { enforceRateLimit } from "@/lib/rate-limit";
import { buildYouTubeWatchUrl, extractYouTubeVideoId } from "@/lib/youtube";

export async function POST(req: Request) {
  try {
    const userId = await getAuthenticatedUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const limited = enforceRateLimit(req, "web", userId);
    if (limited) return limited;

    const body = (await req.json()) as {
      lessonSlug?: string;
      completed?: boolean;
      customVideoUrl?: string | null;
    };

    if (!body.lessonSlug) {
      return NextResponse.json(
        { error: "lessonSlug is required." },
        { status: 400 }
      );
    }

    const lesson = await prisma.designLesson.findUnique({
      where: { slug: body.lessonSlug },
      include: {
        module: { select: { slug: true } },
        progress: { where: { userId }, take: 1 },
      },
    });

    if (!lesson) {
      return NextResponse.json({ error: "Lesson not found." }, { status: 404 });
    }

    const existing = lesson.progress[0];
    let nextCustomVideoUrl: string | null = existing?.customVideoUrl ?? null;

    if (body.customVideoUrl !== undefined) {
      if (body.customVideoUrl === null || body.customVideoUrl.trim() === "") {
        nextCustomVideoUrl = null;
      } else {
        const videoId = extractYouTubeVideoId(body.customVideoUrl);
        if (!videoId) {
          return NextResponse.json(
            { error: "Please enter a valid YouTube video URL." },
            { status: 400 }
          );
        }
        nextCustomVideoUrl = buildYouTubeWatchUrl(videoId);
      }
    }

    const nextCompleted =
      typeof body.completed === "boolean"
        ? body.completed
        : existing?.completed ?? false;

    const progress = await prisma.designLessonProgress.upsert({
      where: { userId_lessonId: { userId, lessonId: lesson.id } },
      update: {
        completed: nextCompleted,
        customVideoUrl: nextCustomVideoUrl,
      },
      create: {
        userId,
        lessonId: lesson.id,
        completed: nextCompleted,
        customVideoUrl: nextCustomVideoUrl,
      },
    });

    revalidatePath("/");
    revalidatePath("/profile");
    revalidatePath("/design");
    revalidatePath(`/design/${lesson.module.slug}`);
    revalidatePath(`/design/lessons/${lesson.slug}`);

    return NextResponse.json({ progress });
  } catch (err) {
    console.error("Design lesson progress error:", err);
    return NextResponse.json(
      { error: "Failed to save lesson progress." },
      { status: 500 }
    );
  }
}
