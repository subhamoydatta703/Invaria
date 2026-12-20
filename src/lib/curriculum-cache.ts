import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";

export const CURRICULUM_CACHE_TAG = "curriculum";

export const getCachedCurriculumSummary = unstable_cache(
  async () => {
    return prisma.pattern.findMany({
      where: { track: "dsa" },
      orderBy: { orderIndex: "asc" },
      select: {
        id: true,
        slug: true,
        track: true,
        name: true,
        category: true,
        description: true,
        orderIndex: true,
        problems: {
          orderBy: { orderInPattern: "asc" },
          select: {
            id: true,
            slug: true,
            title: true,
            difficulty: true,
            subPattern: true,
            leetcodeNumber: true,
            timeComplexity: true,
            spaceComplexity: true,
            orderInPattern: true,
            twinProblemSlug: true,
          },
        },
      },
    });
  },
  ["curriculum-summary-v2"],
  { revalidate: 300, tags: [CURRICULUM_CACHE_TAG] }
);

export const getCachedLldCurriculumSummary = unstable_cache(
  async () => {
    return prisma.pattern.findMany({
      where: { track: "lld" },
      orderBy: { orderIndex: "asc" },
      select: {
        id: true,
        slug: true,
        track: true,
        name: true,
        category: true,
        description: true,
        mentalModel: true,
        orderIndex: true,
        problems: {
          orderBy: { orderInPattern: "asc" },
          select: {
            id: true,
            slug: true,
            title: true,
            difficulty: true,
            subPattern: true,
            leetcodeNumber: true,
            timeComplexity: true,
            spaceComplexity: true,
            orderInPattern: true,
            twinProblemSlug: true,
          },
        },
      },
    });
  },
  ["lld-curriculum-summary-v1"],
  { revalidate: 300, tags: [CURRICULUM_CACHE_TAG] }
);

export const getCachedPatternList = unstable_cache(
  async () => {
    return prisma.pattern.findMany({
      where: { track: "dsa" },
      orderBy: { orderIndex: "asc" },
      select: { slug: true, name: true },
    });
  },
  ["pattern-list-v2"],
  { revalidate: 300, tags: [CURRICULUM_CACHE_TAG] }
);

export const getCachedPatternDetail = unstable_cache(
  async (slug: string) => {
    return prisma.pattern.findUnique({
      where: { slug },
      select: {
        id: true,
        slug: true,
        track: true,
        name: true,
        category: true,
        description: true,
        mentalModel: true,
        whenToUse: true,
        templateJava: true,
        templateTs: true,
        templatePython: true,
        problems: {
          orderBy: { orderInPattern: "asc" },
          select: {
            id: true,
            slug: true,
            title: true,
            difficulty: true,
            subPattern: true,
            leetcodeNumber: true,
            leetcodeUrl: true,
            timeComplexity: true,
            spaceComplexity: true,
            orderInPattern: true,
          },
        },
      },
    });
  },
  ["pattern-detail-v2"],
  { revalidate: 300, tags: [CURRICULUM_CACHE_TAG] }
);

export const DESIGN_CACHE_TAG = "design-curriculum";

async function queryDesignModules(
  track: "fundamentals" | "hld" | "lld_foundations" = "fundamentals"
) {
  return prisma.designModule.findMany({
    where: { track },
    orderBy: { orderIndex: "asc" },
    select: {
      id: true,
      slug: true,
      track: true,
      code: true,
      name: true,
      description: true,
      coreTradeoff: true,
      invariaNote: true,
      linkedLldSlug: true,
      orderIndex: true,
      lessons: {
        orderBy: { orderIndex: "asc" },
        select: {
          id: true,
          slug: true,
          title: true,
          orderIndex: true,
        },
      },
      exercises: {
        orderBy: { orderIndex: "asc" },
        select: {
          id: true,
          slug: true,
          title: true,
          kind: true,
          orderIndex: true,
        },
      },
    },
  });
}

const getCachedDesignModulesProd = unstable_cache(
  queryDesignModules,
  ["design-modules-v2"],
  { revalidate: 300, tags: [DESIGN_CACHE_TAG] }
);

export function getCachedDesignModules(
  track: "fundamentals" | "hld" | "lld_foundations" = "fundamentals"
) {
  if (process.env.NODE_ENV === "development") {
    return queryDesignModules(track);
  }
  return getCachedDesignModulesProd(track);
}

export const getCachedDesignModuleDetail = unstable_cache(
  async (slug: string) => {
    return prisma.designModule.findUnique({
      where: { slug },
      select: {
        id: true,
        slug: true,
        track: true,
        code: true,
        name: true,
        description: true,
        coreTradeoff: true,
        invariaNote: true,
        linkedLldSlug: true,
        orderIndex: true,
        lessons: {
          orderBy: { orderIndex: "asc" },
          select: {
            id: true,
            slug: true,
            title: true,
            contentMd: true,
            diagramMermaid: true,
            orderIndex: true,
          },
        },
        exercises: {
          orderBy: { orderIndex: "asc" },
          select: {
            id: true,
            slug: true,
            title: true,
            kind: true,
            promptMd: true,
            payloadJson: true,
            referenceMd: true,
            orderIndex: true,
          },
        },
      },
    });
  },
  ["design-module-detail-v2"],
  { revalidate: 300, tags: [DESIGN_CACHE_TAG] }
);

async function queryProjects() {
  return prisma.project.findMany({
    orderBy: { orderIndex: "asc" },
    select: {
      id: true,
      slug: true,
      kind: true,
      track: true,
      linkedPatternSlug: true,
      title: true,
      description: true,
      checklistJson: true,
      problemSlug: true,
      orderIndex: true,
    },
  });
}

const getCachedProjectsProd = unstable_cache(
  queryProjects,
  ["projects-list-v2"],
  { revalidate: 300, tags: [DESIGN_CACHE_TAG] }
);

export function getCachedProjects() {
  if (process.env.NODE_ENV === "development") {
    return queryProjects();
  }
  return getCachedProjectsProd();
}
