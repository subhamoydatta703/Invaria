import type { HeatmapActivityRow } from "@/components/ActivityHeatmap";
import {
  getCachedCurriculumSummary,
  getCachedDesignModules,
  getCachedLldCurriculumSummary,
  getCachedProjects,
} from "@/lib/curriculum-cache";
import { isSystemDesignEnabled } from "@/lib/feature-flags";
import { prisma } from "@/lib/prisma";

const USERNAME_RE = /^[a-z0-9][a-z0-9_-]{2,23}$/;
export const MAX_USERNAME_CHANGES = 2;

const RESERVED_USERNAMES = new Set([
  "admin",
  "administrator",
  "api",
  "auth",
  "dashboard",
  "design",
  "help",
  "invaria",
  "login",
  "logout",
  "patterns",
  "problems",
  "profile",
  "projects",
  "root",
  "settings",
  "sign-in",
  "sign-up",
  "signin",
  "signup",
  "support",
  "system",
  "u",
  "user",
  "users",
]);

export function normalizeUsername(raw: string): string {
  return raw.trim().toLowerCase();
}

export function validateUsername(raw: string): {
  ok: boolean;
  username?: string;
  error?: string;
} {
  const username = normalizeUsername(raw);
  if (!username) {
    return { ok: false, error: "Username is required." };
  }
  if (!USERNAME_RE.test(username)) {
    return {
      ok: false,
      error:
        "Username must be 3–24 characters, start with a letter or number, and use only lowercase letters, numbers, hyphens, or underscores.",
    };
  }
  if (RESERVED_USERNAMES.has(username)) {
    return { ok: false, error: "That username is reserved. Try another one." };
  }
  return { ok: true, username };
}

export function sanitizeHttpUrl(
  raw: unknown,
  label: string
): { ok: boolean; value: string; error?: string } {
  if (typeof raw !== "string") return { ok: true, value: "" };
  const trimmed = raw.trim();
  if (!trimmed) return { ok: true, value: "" };
  if (trimmed.length > 200) {
    return {
      ok: false,
      value: "",
      error: `${label} must be 200 characters or fewer.`,
    };
  }
  const withScheme = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  try {
    const parsed = new URL(withScheme);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return {
        ok: false,
        value: "",
        error: `${label} must be a valid http(s) URL.`,
      };
    }
    return { ok: true, value: parsed.toString() };
  } catch {
    return {
      ok: false,
      value: "",
      error: `${label} must be a valid URL.`,
    };
  }
}

const SAFE_DATA_IMAGE_RE = /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/;
const MAX_AVATAR_DATA_CHARS = 120_000;

export function sanitizeAvatarUrl(raw: unknown): {
  ok: boolean;
  value: string;
  error?: string;
} {
  if (typeof raw !== "string") return { ok: true, value: "" };
  const trimmed = raw.trim();
  if (!trimmed) return { ok: true, value: "" };

  if (trimmed.startsWith("data:")) {
    if (trimmed.length > MAX_AVATAR_DATA_CHARS) {
      return {
        ok: false,
        value: "",
        error: "Profile photo is too large. Please pick a smaller image.",
      };
    }
    if (!SAFE_DATA_IMAGE_RE.test(trimmed)) {
      return {
        ok: false,
        value: "",
        error: "Profile photo must be a PNG, JPEG, or WebP image.",
      };
    }
    return { ok: true, value: trimmed };
  }

  if (trimmed.length > 300) {
    return {
      ok: false,
      value: "",
      error: "Avatar URL is too long.",
    };
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") {
      return {
        ok: false,
        value: "",
        error: "Avatar URL must use https://.",
      };
    }
    return { ok: true, value: parsed.toString() };
  } catch {
    return {
      ok: false,
      value: "",
      error: "Invalid profile photo URL.",
    };
  }
}

export interface PublicProfileInfo {
  username: string;
  displayName: string;
  avatarUrl: string;
  bio: string;
  joinedAt: string;
}

export interface PublicProfileStats {
  totalProblems: number;
  totalSolved: number;
  solvedSolo: number;
  solvedAssisted: number;
  soloRate: number;
  currentStreak: number;
  longestStreak: number;
  totalStudyMinutes: number;
  difficultyBreakdown: Array<{
    difficulty: "Basic" | "Easy" | "Medium" | "Hard";
    solved: number;
    solo: number;
    total: number;
  }>;
  languageBreakdown: Array<{
    language: "java" | "cpp" | "typescript" | "python";
    label: string;
    count: number;
  }>;
  patternBreakdown: Array<{
    slug: string;
    name: string;
    category: string;
    solved: number;
    solo: number;
    total: number;
  }>;
  recentSolves: Array<{
    slug: string;
    title: string;
    difficulty: string;
    patternName: string;
    solvedSolo: boolean;
    solvedAt: string | null;
  }>;
  activities: HeatmapActivityRow[];
  systemDesign: {
    playbooksDone: number;
    playbooksTotal: number;
    lldSolo: number;
    lldTotal: number;
    hldReviewed: number;
    hldTotal: number;
    projectsDone: number;
    projectsTotal: number;
  } | null;
}

function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function computeStreaks(activities: HeatmapActivityRow[]): {
  currentStreak: number;
  longestStreak: number;
} {
  const activeDates = new Set(
    activities
      .filter(
        (a) =>
          a.submissionsCount > 0 ||
          a.studySeconds >= 60 ||
          a.problemsAttempted > 0
      )
      .map((a) => a.date)
  );

  // Current streak
  let currentStreak = 0;
  const cursor = new Date();
  if (!activeDates.has(getLocalDateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (activeDates.has(getLocalDateKey(cursor))) {
    currentStreak++;
    cursor.setDate(cursor.getDate() - 1);
  }

  // Longest streak across sorted active date strings
  const sorted = [...activeDates].sort();
  let longestStreak = 0;
  let run = 0;
  let prevTime: number | null = null;
  for (const dateStr of sorted) {
    const t = new Date(`${dateStr}T00:00:00Z`).getTime();
    if (prevTime !== null && t - prevTime === 86_400_000) {
      run++;
    } else {
      run = 1;
    }
    if (run > longestStreak) longestStreak = run;
    prevTime = t;
  }

  return { currentStreak, longestStreak };
}

/**
 * Loads ONLY public-safe aggregate statistics for a userId.
 * Never queries or returns email, userId, code solutions, scratchpad notes,
 * AI conversations, or private submission answers.
 */
export async function getPublicProfileStats(
  userId: string
): Promise<PublicProfileStats> {
  const [patterns, progressRows, activities] = await Promise.all([
    getCachedCurriculumSummary(),
    prisma.problemProgress.findMany({
      where: { userId },
      select: {
        problemId: true,
        status: true,
        bestLanguage: true,
        solvedAt: true,
      },
    }),
    prisma.dailyActivity.findMany({
      where: { userId },
      orderBy: { date: "asc" },
      select: {
        date: true,
        problemsAttempted: true,
        problemsSolvedSolo: true,
        problemsSolvedAssisted: true,
        studySeconds: true,
        submissionsCount: true,
      },
    }),
  ]);

  const progressByProblemId = new Map(
    progressRows.map((row) => [row.problemId, row])
  );

  let totalProblems = 0;
  let solvedSolo = 0;
  let solvedAssisted = 0;

  const diffMap: Record<
    "Basic" | "Easy" | "Medium" | "Hard",
    { solved: number; solo: number; total: number }
  > = {
    Basic: { solved: 0, solo: 0, total: 0 },
    Easy: { solved: 0, solo: 0, total: 0 },
    Medium: { solved: 0, solo: 0, total: 0 },
    Hard: { solved: 0, solo: 0, total: 0 },
  };

  const langCounts: Record<"java" | "cpp" | "typescript" | "python", number> = {
    java: 0,
    cpp: 0,
    typescript: 0,
    python: 0,
  };

  const recentCandidates: Array<{
    slug: string;
    title: string;
    difficulty: string;
    patternName: string;
    solvedSolo: boolean;
    solvedAt: Date | null;
  }> = [];

  const patternBreakdown = patterns.map((pat) => {
    let patSolved = 0;
    let patSolo = 0;

    for (const prob of pat.problems) {
      totalProblems++;
      const d = (
        prob.difficulty in diffMap ? prob.difficulty : "Medium"
      ) as keyof typeof diffMap;
      diffMap[d].total++;

      const prog = progressByProblemId.get(prob.id);
      const status = prog?.status ?? "not_started";
      const isSolo = status === "solved_solo";
      const isAssisted =
        status === "solved_with_hints" || status === "solved_with_ai";

      if (isSolo || isAssisted) {
        patSolved++;
        diffMap[d].solved++;
        if (isSolo) {
          solvedSolo++;
          patSolo++;
          diffMap[d].solo++;
        } else {
          solvedAssisted++;
        }

        const lang = prog?.bestLanguage;
        if (
          lang === "java" ||
          lang === "cpp" ||
          lang === "typescript" ||
          lang === "python"
        ) {
          langCounts[lang]++;
        }

        recentCandidates.push({
          slug: prob.slug,
          title: prob.title,
          difficulty: prob.difficulty,
          patternName: pat.name,
          solvedSolo: isSolo,
          solvedAt: prog?.solvedAt ?? null,
        });
      }
    }

    return {
      slug: pat.slug,
      name: pat.name,
      category: pat.category,
      solved: patSolved,
      solo: patSolo,
      total: pat.problems.length,
    };
  });

  const recentSolves = recentCandidates
    .sort((a, b) => {
      const ta = a.solvedAt ? a.solvedAt.getTime() : 0;
      const tb = b.solvedAt ? b.solvedAt.getTime() : 0;
      return tb - ta;
    })
    .slice(0, 8)
    .map((item) => ({
      slug: item.slug,
      title: item.title,
      difficulty: item.difficulty,
      patternName: item.patternName,
      solvedSolo: item.solvedSolo,
      solvedAt: item.solvedAt ? item.solvedAt.toISOString() : null,
    }));

  const totalSolved = solvedSolo + solvedAssisted;
  const soloRate =
    totalSolved > 0 ? Math.round((solvedSolo / totalSolved) * 100) : 0;
  const totalStudyMinutes = Math.round(
    activities.reduce((sum, a) => sum + a.studySeconds, 0) / 60
  );
  const { currentStreak, longestStreak } = computeStreaks(activities);

  let systemDesign: PublicProfileStats["systemDesign"] = null;
  if (isSystemDesignEnabled()) {
    const [
      fundMods,
      lldFoundMods,
      hldMods,
      lldPats,
      projList,
      lessonProgs,
      designSubs,
      projSubs,
    ] = await Promise.all([
      getCachedDesignModules("fundamentals"),
      getCachedDesignModules("lld_foundations"),
      getCachedDesignModules("hld"),
      getCachedLldCurriculumSummary(),
      getCachedProjects(),
      prisma.designLessonProgress.findMany({
        where: { userId, completed: true },
        select: { lessonId: true },
      }),
      prisma.designSubmission.findMany({
        where: { userId },
        select: { exerciseId: true, status: true, score: true },
      }),
      prisma.projectSubmission.findMany({
        where: { userId },
        select: { projectId: true, status: true },
      }),
    ]);

    const doneLessonSet = new Set(lessonProgs.map((l) => l.lessonId));
    const passedExerciseSet = new Set(
      designSubs
        .filter((s) => s.status === "reviewed_solo" || (s.score ?? 0) >= 100)
        .map((s) => s.exerciseId)
    );
    const allPlaybooks = [...fundMods, ...lldFoundMods];
    const playbooksDone = allPlaybooks.filter((m) => {
      const lessonDone =
        m.lessons.length > 0 && m.lessons.every((l) => doneLessonSet.has(l.id));
      const exDone =
        m.exercises.length > 0 &&
        m.exercises.every((e) => passedExerciseSet.has(e.id));
      return lessonDone || exDone;
    }).length;

    const lldProbs = lldPats.flatMap((p) => p.problems);
    const lldSolo = lldProbs.filter(
      (p) => progressByProblemId.get(p.id)?.status === "solved_solo"
    ).length;

    const hldExIds = new Set(
      hldMods.flatMap((m) => m.exercises.map((e) => e.id))
    );
    const reviewedHldSet = new Set(
      designSubs
        .filter(
          (s) =>
            hldExIds.has(s.exerciseId) &&
            (s.status === "reviewed_solo" ||
              s.status === "reviewed_assisted" ||
              s.status === "submitted")
        )
        .map((s) => s.exerciseId)
    );

    const doneProjSet = new Set(
      projSubs
        .filter(
          (s) =>
            s.status === "completed_solo" || s.status === "completed_assisted"
        )
        .map((s) => s.projectId)
    );

    systemDesign = {
      playbooksDone,
      playbooksTotal: allPlaybooks.length,
      lldSolo,
      lldTotal: lldProbs.length,
      hldReviewed: reviewedHldSet.size,
      hldTotal: hldMods.length,
      projectsDone: doneProjSet.size,
      projectsTotal: projList.length,
    };
  }

  return {
    totalProblems,
    totalSolved,
    solvedSolo,
    solvedAssisted,
    soloRate,
    currentStreak,
    longestStreak,
    totalStudyMinutes,
    difficultyBreakdown: (["Basic", "Easy", "Medium", "Hard"] as const).map(
      (difficulty) => ({
        difficulty,
        ...diffMap[difficulty],
      })
    ),
    languageBreakdown: [
      { language: "java", label: "Java", count: langCounts.java },
      { language: "cpp", label: "C++", count: langCounts.cpp },
      {
        language: "typescript",
        label: "TypeScript",
        count: langCounts.typescript,
      },
      { language: "python", label: "Python", count: langCounts.python },
    ],
    patternBreakdown,
    recentSolves,
    activities,
    systemDesign,
  };
}
