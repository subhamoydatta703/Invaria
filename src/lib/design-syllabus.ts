import {
  getCachedDesignModules,
  getCachedLldCurriculumSummary,
  getCachedProjects,
} from "@/lib/curriculum-cache";
import { prisma } from "@/lib/prisma";

export interface SyllabusData {
  fundamentals: Array<{
    id: string;
    slug: string;
    code: string;
    name: string;
    completed: boolean;
    started: boolean;
  }>;
  lldModules: Array<{
    id: string;
    slug: string;
    name: string;
    problems: Array<{
      id: string;
      slug: string;
      title: string;
      solved: boolean;
    }>;
  }>;
  projects: Array<{
    id: string;
    slug: string;
    title: string;
    solved: boolean;
  }>;
  completedFundamentalsCount: number;
  solvedLldCount: number;
  totalLldCount: number;
  firstIncompleteSlug: string | null;
}

export async function getDesignSyllabusData(
  activeUserId: string
): Promise<SyllabusData> {
  const [fundamentalsRaw, lldModulesRaw, projectsRaw] = await Promise.all([
    getCachedDesignModules("fundamentals"),
    getCachedLldCurriculumSummary(),
    getCachedProjects(),
  ]);

  const lldProblemIds = lldModulesRaw.flatMap((m) =>
    m.problems.map((p) => p.id)
  );
  const lessonIds = fundamentalsRaw.flatMap((m) => m.lessons.map((l) => l.id));
  const exerciseIds = fundamentalsRaw.flatMap((m) =>
    m.exercises.map((e) => e.id)
  );
  const projectProblemSlugs = projectsRaw
    .map((p) => p.problemSlug)
    .filter((s): s is string => Boolean(s));

  const [progressRows, lessonProgressRows, designSubmissions, projProbs] =
    await Promise.all([
      lldProblemIds.length > 0
        ? prisma.problemProgress.findMany({
            where: {
              userId: activeUserId,
              problemId: { in: lldProblemIds },
            },
            select: { problemId: true, status: true },
          })
        : [],
      lessonIds.length > 0
        ? prisma.designLessonProgress.findMany({
            where: { userId: activeUserId, lessonId: { in: lessonIds } },
            select: { lessonId: true, completed: true },
          })
        : [],
      exerciseIds.length > 0
        ? prisma.designSubmission.findMany({
            where: { userId: activeUserId, exerciseId: { in: exerciseIds } },
            select: { exerciseId: true, status: true, score: true },
          })
        : [],
      projectProblemSlugs.length > 0
        ? prisma.problem.findMany({
            where: { slug: { in: projectProblemSlugs } },
            select: {
              slug: true,
              progress: {
                where: { userId: activeUserId },
                take: 1,
                select: { status: true },
              },
            },
          })
        : [],
    ]);

  const solvedProblemIds = new Set(
    progressRows
      .filter(
        (r) =>
          r.status === "solved_solo" ||
          r.status === "solved_with_hints" ||
          r.status === "solved_with_ai"
      )
      .map((r) => r.problemId)
  );
  const completedLessonIds = new Set(
    lessonProgressRows.filter((r) => r.completed).map((r) => r.lessonId)
  );
  const passedExerciseIds = new Set(
    designSubmissions
      .filter((s) => s.status === "reviewed_solo" || (s.score ?? 0) >= 100)
      .map((s) => s.exerciseId)
  );
  const solvedProjectSlugs = new Set(
    projProbs
      .filter((p) => {
        const st = p.progress[0]?.status;
        return (
          st === "solved_solo" ||
          st === "solved_with_hints" ||
          st === "solved_with_ai"
        );
      })
      .map((p) => p.slug)
  );

  const fundamentals = fundamentalsRaw.map((m) => {
    const lessonDone =
      m.lessons.length > 0 &&
      m.lessons.every((l) => completedLessonIds.has(l.id));
    const exDone =
      m.exercises.length > 0 &&
      m.exercises.every((e) => passedExerciseIds.has(e.id));
    return {
      id: m.id,
      slug: m.slug,
      code: m.code,
      name: m.name,
      completed: lessonDone && exDone,
      started: lessonDone || exDone,
    };
  });

  let solvedLldCount = 0;
  let totalLldCount = 0;
  const lldModules = lldModulesRaw.map((m) => ({
    id: m.id,
    slug: m.slug,
    name: m.name,
    problems: m.problems.map((p) => {
      totalLldCount++;
      const solved = solvedProblemIds.has(p.id);
      if (solved) solvedLldCount++;
      return {
        id: p.id,
        slug: p.slug,
        title: p.title,
        solved,
      };
    }),
  }));

  const projects = projectsRaw.map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    solved: Boolean(p.problemSlug && solvedProjectSlugs.has(p.problemSlug)),
  }));

  const completedFundamentalsCount = fundamentals.filter(
    (f) => f.completed
  ).length;
  const firstIncompleteSlug =
    fundamentals.find((f) => !f.completed)?.slug ??
    fundamentals[0]?.slug ??
    null;

  return {
    fundamentals,
    lldModules,
    projects,
    completedFundamentalsCount,
    solvedLldCount,
    totalLldCount,
    firstIncompleteSlug,
  };
}
