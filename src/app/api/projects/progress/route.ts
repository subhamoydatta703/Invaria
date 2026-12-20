import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { enforceRateLimit } from "@/lib/rate-limit";

export async function POST(req: Request) {
  try {
    const userId = await getAuthenticatedUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const limited = enforceRateLimit(req, "web", userId);
    if (limited) return limited;

    const body = (await req.json()) as {
      projectSlug?: string;
      checkedIndices?: number[];
      repoUrl?: string | null;
    };

    if (!body.projectSlug) {
      return NextResponse.json(
        { error: "projectSlug is required." },
        { status: 400 }
      );
    }

    const project = await prisma.project.findUnique({
      where: { slug: body.projectSlug },
      select: { id: true, slug: true, checklistJson: true },
    });

    if (!project) {
      return NextResponse.json({ error: "Project not found." }, { status: 404 });
    }

    const totalChecklist = (JSON.parse(project.checklistJson) as string[])
      .length;
    const checked = Array.isArray(body.checkedIndices)
      ? Array.from(
          new Set(
            body.checkedIndices.filter(
              (n) =>
                typeof n === "number" &&
                Number.isInteger(n) &&
                n >= 0 &&
                n < totalChecklist
            )
          )
        ).sort((a, b) => a - b)
      : [];

    const status =
      totalChecklist > 0 && checked.length === totalChecklist
        ? "completed_solo"
        : "in_progress";

    const submission = await prisma.projectSubmission.upsert({
      where: { userId_projectId: { userId, projectId: project.id } },
      update: {
        checklistJson: JSON.stringify(checked),
        repoUrl:
          body.repoUrl !== undefined ? body.repoUrl?.trim() || null : undefined,
        status,
      },
      create: {
        userId,
        projectId: project.id,
        checklistJson: JSON.stringify(checked),
        repoUrl: body.repoUrl?.trim() || null,
        status,
      },
    });

    revalidatePath("/projects");
    revalidatePath(`/projects/${project.slug}`);
    revalidatePath("/design");

    return NextResponse.json({ submission });
  } catch (err) {
    console.error("Project progress API error:", err);
    return NextResponse.json(
      { error: "Failed to save project progress." },
      { status: 500 }
    );
  }
}
